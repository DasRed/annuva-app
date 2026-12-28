import apiRoute from '@/server/api/apiRoute';
import pdfResponse from '@/server/api/pdfResponse';
import readJson from '@/server/api/readJson';
import getRequestContext from '@/server/auth/getRequestContext';
import OfferService from '@/server/offer/OfferService';

/**
 * PDF preview of an offer from unsaved values.
 */
export const POST = apiRoute(async (request) => {
    const context = await getRequestContext(request);
    return pdfResponse(await new OfferService().preview(context, await readJson(request)), 'preview.pdf');
});
