import apiRoute from '@/server/api/apiRoute';
import readJson from '@/server/api/readJson';
import getRequestContext from '@/server/auth/getRequestContext';
import OfferService from '@/server/offer/OfferService';

/**
 * Sends one or more offers of a customer in one e-mail.
 */
export const POST = apiRoute(async (request) => {
    const context = await getRequestContext(request);
    return new OfferService().send(context, await readJson(request));
});
