import buildSchema from '@/entity/buildSchema';
import entities from '@/entity/entities';
import toDbValue from '@/entity/toDbValue';
import type AuthContext from '@/server/auth/AuthContext';
import EntityService from '@/server/entity/EntityService';
import readStoredFile from '@/server/file/readStoredFile';
import buildOfferSnapshot from '@/server/offer/buildOfferSnapshot';
import renderOfferPdf from '@/server/pdf/renderOfferPdf';
import parseInput from '@/server/validation/parseInput';

type Row = Record<string, any>;

/**
 * PDF of offers. Reading and writing offers is generic (EntityService with `offerHooks`). An uploaded
 * PDF comes first, then the one kept when the offer was accepted or rejected; otherwise the PDF is
 * generated from the current data.
 */
export default class OfferService {
    async pdf(context: AuthContext, id: string): Promise<{ content: Buffer; filename: string }> {
        const offer = await new EntityService('offers').getRow(context, id) as Row;
        const fileId = offer.fileId ?? offer.pdfFileId;
        if (fileId !== null) {
            const {content, file} = await readStoredFile(context, fileId);
            return {content, filename: file.originalName};
        }
        return {content: await renderOfferPdf(await buildOfferSnapshot(context, offer)), filename: `${offer.number}.pdf`};
    }

    /**
     * Renders unsaved values, e.g. while editing.
     */
    async preview(context: AuthContext, input: unknown): Promise<Buffer> {
        const data = parseInput(buildSchema(entities.offers.fields, 'update'), input) as Row;
        const row = Object.fromEntries(entities.offers.fields.map((field) => [field.name, toDbValue(field, data[field.name])]));
        return renderOfferPdf(await buildOfferSnapshot(context, row));
    }
}
