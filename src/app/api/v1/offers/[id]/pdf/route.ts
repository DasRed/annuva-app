import apiRoute from '@/server/api/apiRoute';
import pdfResponse from '@/server/api/pdfResponse';
import getRequestContext from '@/server/auth/getRequestContext';
import OfferService from '@/server/offer/OfferService';

export const GET = apiRoute<{ id: string }>(async (request, {id}) => {
    const {content, filename} = await new OfferService().pdf(await getRequestContext(request), id);
    return pdfResponse(content, filename, new URL(request.url).searchParams.get('download') === 'true');
});
