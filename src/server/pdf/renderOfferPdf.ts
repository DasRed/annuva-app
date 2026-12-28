import {renderToBuffer} from '@react-pdf/renderer';
import {createElement} from 'react';
import getDictionary from '@/i18n/getDictionary';
import translate from '@/i18n/translate';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';
import OfferDocument from '@/server/pdf/OfferDocument';
import type PdfTranslate from '@/server/pdf/PdfTranslate';

export default async function renderOfferPdf(snapshot: OfferSnapshot): Promise<Buffer> {
    const dictionary = getDictionary(snapshot.language);
    const t: PdfTranslate = (key, params) => translate(dictionary, key, params);
    return renderToBuffer(createElement(OfferDocument, {snapshot, t}) as Parameters<typeof renderToBuffer>[0]);
}
