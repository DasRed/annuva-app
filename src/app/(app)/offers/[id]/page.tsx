import {notFound} from 'next/navigation';
import OfferEditor from '@/component/offer/OfferEditor';
import EntityService from '@/server/entity/EntityService';
import ApiError from '@/server/error/ApiError';
import MailService from '@/server/mail/MailService';
import pageMetadata from '@/server/page/pageMetadata';
import requireSession from '@/server/page/requireSession';

export const generateMetadata = () => pageMetadata('nav.offers');

export default async function OfferPage({params}: { params: Promise<{ id: string }> }) {
    const session = await requireSession();
    const {id} = await params;
    const offer = await new EntityService('offers').get(session.context, id).catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) {
            notFound();
        }
        throw error;
    });
    return <OfferEditor mailEnabled={MailService.isEnabled()} offer={offer}/>;
}
