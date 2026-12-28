import apiRoute from '@/server/api/apiRoute';
import pdfResponse from '@/server/api/pdfResponse';
import readJson from '@/server/api/readJson';
import assertAdmin from '@/server/auth/assertAdmin';
import getRequestContext from '@/server/auth/getRequestContext';
import buildTemplatePreviewSnapshot from '@/server/invoice/buildTemplatePreviewSnapshot';
import buildOfferPreviewSnapshot from '@/server/offer/buildOfferPreviewSnapshot';
import renderInvoicePdf from '@/server/pdf/renderInvoicePdf';
import renderOfferPdf from '@/server/pdf/renderOfferPdf';

/**
 * PDF preview of an invoice template – also of unsaved values – with sample data; `?document=offer`
 * shows a sample offer instead of the invoice.
 */
export const POST = apiRoute(async (request) => {
    const context = await getRequestContext(request);
    assertAdmin(context);
    const input = await readJson(request);
    const values = input !== null && typeof input === 'object' ? input as Record<string, unknown> : {};
    if (new URL(request.url).searchParams.get('document') === 'offer') {
        return pdfResponse(await renderOfferPdf(await buildOfferPreviewSnapshot(context, values)), 'preview.pdf');
    }
    return pdfResponse(await renderInvoicePdf(await buildTemplatePreviewSnapshot(context, values), false), 'preview.pdf');
});
