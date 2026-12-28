import apiRoute from '@/server/api/apiRoute';
import readJson from '@/server/api/readJson';
import getRequestContext from '@/server/auth/getRequestContext';
import OfferService from '@/server/offer/OfferService';

/**
 * Recipient, subject and standard text for sending the given offers. Changes nothing.
 */
export const POST = apiRoute(async (request) => {
    const context = await getRequestContext(request);
    return new OfferService().mailDefaults(context, await readJson(request));
});
