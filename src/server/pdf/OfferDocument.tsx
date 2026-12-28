import {Document, Page, StyleSheet, Text, View} from '@react-pdf/renderer';
import formatDate from '@/format/formatDate';
import formatMoney from '@/format/formatMoney';
import parseMarkdown from '@/markdown/parseMarkdown';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';
import keepWords from '@/server/pdf/markdown/keepWords';
import PdfMarkdown from '@/server/pdf/markdown/PdfMarkdown';
import PdfFooter from '@/server/pdf/PdfFooter';
import PdfHeader from '@/server/pdf/PdfHeader';
import PdfPositions from '@/server/pdf/PdfPositions';
import type PdfTranslate from '@/server/pdf/PdfTranslate';
import resolveColors from '@/server/pdf/resolveColors';

const styles = StyleSheet.create({
    note:       {fontSize: 9, marginTop: 14},
    page:       {fontFamily: 'Helvetica', fontSize: 10, paddingBottom: 110, paddingHorizontal: 50, paddingTop: 45},
    pageNumber: {bottom: 16, fontSize: 7.5, left: 50, position: 'absolute', right: 50, textAlign: 'right'},
    subtitle:   {fontSize: 11, marginTop: 4},
    title:      {fontFamily: 'Helvetica-Bold', fontSize: 18, lineHeight: 1.15},
});

/**
 * PDF layout of an offer: letterhead and footer like an invoice, in between the Markdown content
 * and/or the positions. The positions go to the `\positions` line of the content, otherwise to the
 * end.
 */
export default function OfferDocument({snapshot, t}: { snapshot: OfferSnapshot; t: PdfTranslate }) {
    const base = resolveColors(snapshot.template);
    const colors = {...base, tableHeader: base.tableHeader ?? base.accent};
    const name = `${t('pdf.offer')} ${snapshot.number ?? ''}`.trim();
    const meta = [{label: t('pdf.offerNumber'), value: snapshot.number ?? '–'}, {label: t('pdf.offerDate'), value: formatDate(snapshot.date, snapshot.locale)}];
    if (snapshot.validUntil !== null) {
        meta.push({label: t('pdf.validUntil'), value: formatDate(snapshot.validUntil, snapshot.locale)});
    }
    if (snapshot.tenant.vatId !== null) {
        meta.push({label: t('pdf.vatId'), value: snapshot.tenant.vatId});
    }
    const content = snapshot.content === null ? [] : parseMarkdown(snapshot.content);
    const placed = content.some((token) => token.type === 'directive' && (token as { name?: string }).name === 'positions');
    const tokens = placed || snapshot.lines.length === 0 ? content : [...content, {name: 'positions', raw: '', type: 'directive'}];
    const positions = snapshot.lines.length === 0 ? null : (
        <View style={{marginBottom: 14, marginTop: 4}}>
            <PdfPositions colors={colors} snapshot={snapshot} t={t}/>
            {snapshot.vatMode === 'small_business' ? <Text style={[styles.note, {color: colors.note}]}>{t('pdf.smallBusiness')}</Text> : null}
        </View>
    );

    return (
        <Document title={[name, snapshot.title].filter(Boolean).join(' – ')} author={snapshot.tenant.companyName}>
            <Page size="A4" style={[styles.page, {color: colors.text}]}>
                <PdfHeader colors={colors} meta={meta} snapshot={snapshot}/>

                <View style={{marginBottom: 12, marginTop: 30}}>
                    <Text hyphenationCallback={keepWords} style={[styles.title, {color: colors.accent}]}>{snapshot.title ?? name}</Text>
                    {snapshot.subtitle !== null ? <Text style={[styles.subtitle, {color: colors.muted}]}>{snapshot.subtitle}</Text> : null}
                </View>

                <PdfMarkdown colors={colors} tokens={tokens} positions={positions}/>
                {tokens.length === 0 ? (
                    <Text style={{fontFamily: 'Helvetica-Bold'}}>{t('pdf.total')}: {formatMoney(snapshot.gross, snapshot.locale, snapshot.currency)}</Text>
                ) : null}

                <PdfFooter colors={colors} snapshot={snapshot} t={t}/>
                <Text style={[styles.pageNumber, {color: colors.muted}]} fixed render={({pageNumber, totalPages}) => `${name} · ${t('pdf.page', {page: pageNumber, total: totalPages})}`}/>
            </Page>
        </Document>
    );
}
