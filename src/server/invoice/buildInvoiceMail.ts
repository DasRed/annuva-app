import getDictionary from '@/i18n/getDictionary';
import translate from '@/i18n/translate';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';

/**
 * Default subject and text of the e-mail for an issued invoice in the language of the invoice: the
 * invoice itself (reminder level 0) or a payment reminder (level 1 and up).
 */
export default function buildInvoiceMail(snapshot: InvoiceSnapshot, reminderLevel: number): { subject: string; text: string } {
    const dictionary = getDictionary(snapshot.language);
    const kind = reminderLevel > 0 ? 'reminder' : 'invoice';
    const params = {
        amount:  new Intl.NumberFormat(snapshot.locale, {currency: snapshot.currency, style: 'currency'}).format(snapshot.gross / 100),
        company: snapshot.tenant.companyName,
        number:  snapshot.number ?? '',
    };
    return {
        subject: translate(dictionary, `mail.${kind}.subject`, params),
        text:    translate(dictionary, `mail.${kind}.text`, params),
    };
}
