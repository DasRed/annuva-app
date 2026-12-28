import OfferEditor from '@/component/offer/OfferEditor';
import todayIso from '@/server/invoice/todayIso';
import pageMetadata from '@/server/page/pageMetadata';
import requireSession from '@/server/page/requireSession';

export const generateMetadata = () => pageMetadata('nav.offers');

export default async function NewOfferPage({searchParams}: { searchParams: Promise<Record<string, string | undefined>> }) {
    const session = await requireSession();
    const {customerId} = await searchParams;
    return <OfferEditor defaults={{customerId, date: todayIso(String(session.settings?.timezone ?? 'Europe/Berlin'))}}/>;
}
