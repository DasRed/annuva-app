import isOfferLocked from '@/entity/isOfferLocked';
import parseStoredPositions from '@/entity/parseStoredPositions';
import type AuthContext from '@/server/auth/AuthContext';
import type EntityHooks from '@/server/entity/EntityHooks';
import ApiError from '@/server/error/ApiError';
import storeFile from '@/server/file/storeFile';
import buildOfferSnapshot from '@/server/offer/buildOfferSnapshot';
import nextOfferNumber from '@/server/offer/nextOfferNumber';
import offerTotals from '@/server/offer/offerTotals';
import renderOfferPdf from '@/server/pdf/renderOfferPdf';
import TenantService from '@/server/tenant/TenantService';

type Row = Record<string, unknown>;

/**
 * The amount follows the positions; without positions it has to be given.
 */
async function applyAmount(tenantId: string, merged: Row, data: Row): Promise<void> {
    const positions = parseStoredPositions(merged.lines);
    if (positions.length > 0) {
        data.amount = offerTotals(positions, await new TenantService().getRow(tenantId)).gross;
        return;
    }
    if (merged.amount === null || merged.amount === undefined) {
        throw ApiError.badRequest('amount_required', 'Offers without positions need an amount.', [{field: 'amount', message: 'required'}]);
    }
}

/**
 * Keeps the generated PDF, so later changes of template, company or customer do not alter an offer
 * that was sent or decided on. An uploaded PDF is a file already.
 */
async function storePdf(context: AuthContext, row: Row): Promise<string | null> {
    if ((row.fileId ?? null) !== null) {
        return null;
    }
    const pdf = await renderOfferPdf(await buildOfferSnapshot(context, row));
    return (await storeFile(context, pdf, `${String(row.number)}.pdf`, 'application/pdf')).id;
}

const offerHooks: EntityHooks = {
    async beforeCreate(context, data) {
        await applyAmount(data.tenantId as string, data, data);
        data.number ??= await nextOfferNumber(data.tenantId as string, data.date as string);
        if (isOfferLocked(data.status)) {
            data.pdfFileId = await storePdf(context, data);
        }
    },

    beforeDelete(context, existing) {
        if (isOfferLocked(existing.status)) {
            throw ApiError.conflict('offer_locked', 'Sent, accepted and rejected offers cannot be deleted. Set the status to open first.');
        }
        return Promise.resolve();
    },

    async beforeUpdate(context, existing, data) {
        if (isOfferLocked(existing.status)) {
            const changed = Object.keys(data).filter((name) => name !== 'status' && name !== 'updatedAt' && data[name] !== (existing[name] ?? null));
            if (changed.length > 0) {
                throw ApiError.conflict('offer_locked', 'Sent, accepted and rejected offers cannot be changed. Set the status to open first.', {fields: changed});
            }
            if (data.status !== undefined && !isOfferLocked(data.status)) {
                data.pdfFileId = null;
            }
            return;
        }
        const merged: Row = {...existing, ...data};
        await applyAmount(existing.tenantId as string, merged, data);
        if (merged.number === null) {
            data.number = await nextOfferNumber(existing.tenantId as string, merged.date as string);
        }
        if (isOfferLocked(merged.status)) {
            data.pdfFileId = await storePdf(context, {...merged, ...data});
        }
    },
};

export default offerHooks;
