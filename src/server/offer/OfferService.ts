import type {Kysely} from 'kysely';
import {z} from 'zod';
import buildSchema from '@/entity/buildSchema';
import entities from '@/entity/entities';
import type EntityRecord from '@/entity/EntityRecord';
import isOfferLocked from '@/entity/isOfferLocked';
import isOfferSendable from '@/entity/isOfferSendable';
import toDbValue from '@/entity/toDbValue';
import writeAudit from '@/server/audit/writeAudit';
import assertTenant from '@/server/auth/assertTenant';
import assertWrite from '@/server/auth/assertWrite';
import type AuthContext from '@/server/auth/AuthContext';
import getDb from '@/server/db/getDb';
import EntityService from '@/server/entity/EntityService';
import ApiError from '@/server/error/ApiError';
import readStoredFile from '@/server/file/readStoredFile';
import storeFile from '@/server/file/storeFile';
import MailService from '@/server/mail/MailService';
import resolveSenderCopy from '@/server/mail/resolveSenderCopy';
import buildOfferMail from '@/server/offer/buildOfferMail';
import buildOfferSnapshot from '@/server/offer/buildOfferSnapshot';
import offerSendSchema from '@/server/offer/offerSendSchema';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';
import renderOfferPdf from '@/server/pdf/renderOfferPdf';
import TenantService from '@/server/tenant/TenantService';
import nowIso from '@/server/util/nowIso';
import parseInput from '@/server/validation/parseInput';

type Row = Record<string, any>;

const mailDefaultsSchema = z.object({ids: offerSendSchema.shape.ids}).strict();

/**
 * PDF and dispatch of offers. Reading and writing offers is generic (EntityService with
 * `offerHooks`). An uploaded PDF comes first, then the one kept when the offer was sent, accepted or
 * rejected; otherwise the PDF is generated from the current data.
 */
export default class OfferService {
    private readonly entity = new EntityService('offers');

    /**
     * What is used when sending these offers without a recipient or message, and where replies go.
     */
    async mailDefaults(context: AuthContext, input: unknown): Promise<{ recipient: string | null; replyTo: string | null; subject: string; text: string }> {
        const {ids} = parseInput(mailDefaultsSchema, input);
        const snapshots = await this.snapshots(context, await this.sendableRows(context, ids));
        return {
            ...buildOfferMail(snapshots),
            recipient: snapshots[0].recipient.email,
            replyTo:   snapshots[0].tenant.email,
        };
    }

    async pdf(context: AuthContext, id: string): Promise<{ content: Buffer; filename: string }> {
        return this.pdfOf(context, await this.entity.getRow(context, id));
    }

    /**
     * Renders unsaved values, e.g. while editing.
     */
    async preview(context: AuthContext, input: unknown): Promise<Buffer> {
        const data = parseInput(buildSchema(entities.offers.fields, 'update'), input) as Row;
        const row = Object.fromEntries(entities.offers.fields.map((field) => [field.name, toDbValue(field, data[field.name])]));
        return renderOfferPdf(await buildOfferSnapshot(context, row));
    }

    /**
     * Sends one or more offers of a customer in one e-mail with a PDF each. Replies go to the company
     * e-mail from the settings. Afterwards the offers have the status "sent": they are locked and
     * keep exactly the PDF that was sent.
     */
    async send(context: AuthContext, input: unknown): Promise<{ bcc: string | null; offers: EntityRecord[]; to: string }> {
        assertWrite(context);
        const data = parseInput(offerSendSchema, input);
        const offers = await this.sendableRows(context, data.ids);
        const snapshots = await this.snapshots(context, offers);
        const to = data.to ?? snapshots[0].recipient.email;
        if (to === null) {
            throw ApiError.badRequest('recipient_email_missing', 'The recipient has no e-mail address.', [{field: 'to', message: 'required'}]);
        }
        const tenant = await new TenantService().getRow(assertTenant(context));
        if (tenant.email === null) {
            throw ApiError.badRequest('company_email_missing', 'Replies to offers go to the company e-mail. Enter it in the settings first.');
        }
        const bcc = resolveSenderCopy(tenant, to, data.bcc);
        const pdfs: { content: Buffer; filename: string }[] = [];
        for (const offer of offers) {
            pdfs.push(await this.pdfOf(context, offer));
        }
        const {subject, text} = buildOfferMail(snapshots);
        await new MailService().send({
            attachments: pdfs.map(({content, filename}) => ({content, contentType: 'application/pdf', filename})),
            bcc,
            fromName:    snapshots[0].tenant.companyName,
            replyTo:     tenant.email,
            subject,
            text:        data.message ?? text,
            to,
        });

        const now = nowIso();
        const db = (await getDb()) as unknown as Kysely<any>;
        for (const [index, offer] of offers.entries()) {
            const pdfFileId = offer.fileId === null && offer.pdfFileId === null
                              ? (await storeFile(context, pdfs[index].content, pdfs[index].filename, 'application/pdf')).id
                              : offer.pdfFileId;
            await db.updateTable('offers').set({pdfFileId, sentAt: now, sentTo: to, status: 'sent', updatedAt: now})
                    .where('id', '=', offer.id)
                    .where('tenantId', '=', offer.tenantId)
                    .where('status', 'in', ['open', 'sent'])
                    .execute();
            await writeAudit(context, 'send', 'offers', offer.id, {bcc, offerIds: offers.map(({id}) => id), to});
        }
        return {bcc, offers: await Promise.all(offers.map((offer) => this.entity.get(context, offer.id))), to};
    }

    private async pdfOf(context: AuthContext, offer: Row): Promise<{ content: Buffer; filename: string }> {
        const fileId = offer.fileId ?? offer.pdfFileId;
        if (fileId !== null) {
            const {content, file} = await readStoredFile(context, fileId);
            return {content, filename: file.originalName};
        }
        return {content: await renderOfferPdf(await buildOfferSnapshot(context, offer)), filename: `${offer.number}.pdf`};
    }

    /**
     * The offers sorted by number, for subject, text and attachments alike. They must belong to one
     * customer – nobody may receive the offers of someone else – and must not be decided on.
     */
    private async sendableRows(context: AuthContext, ids: readonly string[]): Promise<Row[]> {
        const offers: Row[] = await Promise.all([...new Set(ids)].map((id) => this.entity.getRow(context, id)));
        if (offers.some((offer) => offer.customerId !== offers[0].customerId)) {
            throw ApiError.badRequest('different_customers', 'Only offers of the same customer can be sent together.', [{field: 'ids', message: 'different customers'}]);
        }
        const decided = offers.filter((offer) => !isOfferSendable(offer.status));
        if (decided.length > 0) {
            throw ApiError.conflict('invalid_status', 'Accepted and rejected offers cannot be sent.', {ids: decided.map(({id}) => id)});
        }
        return offers.toSorted((first, second) => String(first.number).localeCompare(String(second.number), 'en', {numeric: true}));
    }

    /**
     * Printed data for the e-mail text. The amount of a locked offer is the one on its kept PDF.
     */
    private async snapshots(context: AuthContext, offers: readonly Row[]): Promise<OfferSnapshot[]> {
        return Promise.all(offers.map(async (offer) => {
            const snapshot = await buildOfferSnapshot(context, offer);
            return isOfferLocked(offer.status) ? {...snapshot, gross: Number(offer.amount)} : snapshot;
        }));
    }
}
