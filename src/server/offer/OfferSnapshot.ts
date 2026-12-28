import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';

/**
 * Everything printed on an offer.
 */
export default interface OfferSnapshot extends Pick<InvoiceSnapshot, 'currency' | 'gross' | 'language' | 'lines' | 'locale' | 'net' | 'recipient' | 'tax' | 'template' | 'tenant' | 'vatMode'> {
    /** Markdown. */
    content: string | null;
    date: string | null;
    number: string | null;
    subtitle: string | null;
    title: string | null;
    validUntil: string | null;
}
