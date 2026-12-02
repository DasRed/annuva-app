import {notFound} from 'next/navigation';
import InvoiceView from '@/component/invoice/InvoiceView';
import ApiError from '@/server/error/ApiError';
import InvoiceService from '@/server/invoice/InvoiceService';
import MailService from '@/server/mail/MailService';
import pageMetadata from '@/server/page/pageMetadata';
import requireSession from '@/server/page/requireSession';
import TenantService from '@/server/tenant/TenantService';

export const generateMetadata = () => pageMetadata('nav.invoices');

export default async function InvoicePage({params}: { params: Promise<{ id: string }> }) {
    const session = await requireSession();
    const {id} = await params;
    const invoice = await new InvoiceService().get(session.context, id).catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) {
            notFound();
        }
        throw error;
    });
    const settings = await new TenantService().getSettings(session.context);
    const mailDefaults = MailService.isEnabled() ? await new InvoiceService().mailDefaults(session.context, id) : null;
    return (
        <InvoiceView
            invoice={invoice as Parameters<typeof InvoiceView>[0]['invoice']}
            mailDefaults={mailDefaults}
            mailEnabled={MailService.isEnabled()}
            senderCopy={{address: typeof settings.email === 'string' ? settings.email : null, enabled: settings.invoiceBccSender === true}}
        />
    );
}
