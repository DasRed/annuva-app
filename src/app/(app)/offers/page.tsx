import OffersPageView from '@/component/offer/OffersPageView';
import MailService from '@/server/mail/MailService';
import pageMetadata from '@/server/page/pageMetadata';
import requireSession from '@/server/page/requireSession';

export const generateMetadata = () => pageMetadata('nav.offers');

export default async function OffersPage() {
    await requireSession();
    return <OffersPageView mailEnabled={MailService.isEnabled()}/>;
}
