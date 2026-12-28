import getDictionary from '@/i18n/getDictionary';
import translate from '@/i18n/translate';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';

/**
 * Default subject and text of the e-mail for one or several offers, in the language of the first
 * one. A single offer is named in the sentence, several are listed.
 */
export default function buildOfferMail(snapshots: readonly OfferSnapshot[]): { subject: string; text: string } {
    const [first] = snapshots;
    const dictionary = getDictionary(first.language);
    const kind = snapshots.length === 1 ? 'offer' : 'offers';
    const offers = snapshots.map((snapshot) => translate(dictionary, snapshot.title === null || snapshot.title === '' ? `mail.${kind}.item` : `mail.${kind}.itemWithTitle`, {
        amount: new Intl.NumberFormat(first.locale, {currency: snapshot.currency, style: 'currency'}).format(snapshot.gross / 100),
        number: snapshot.number ?? '',
        title:  snapshot.title ?? '',
    }));
    const numbers = new Intl.ListFormat(first.locale, {type: 'conjunction'}).format(snapshots.map((snapshot) => snapshot.number ?? ''));
    return {
        subject: translate(dictionary, `mail.${kind}.subject`, {numbers}),
        text:    translate(dictionary, `mail.${kind}.text`, {company: first.tenant.companyName, offers: offers.join('\n')}),
    };
}
