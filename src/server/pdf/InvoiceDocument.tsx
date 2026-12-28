import {Document, Image, Page, StyleSheet, Text, View} from '@react-pdf/renderer';
import formatDate from '@/format/formatDate';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';
import PdfFooter from '@/server/pdf/PdfFooter';
import PdfHeader from '@/server/pdf/PdfHeader';
import PdfPositions from '@/server/pdf/PdfPositions';
import type PdfTranslate from '@/server/pdf/PdfTranslate';
import resolveColors from '@/server/pdf/resolveColors';

const styles = StyleSheet.create({
    draft:          {color: '#c0392b', fontSize: 60, left: 120, opacity: 0.15, position: 'absolute', top: 340, transform: 'rotate(-30deg)'},
    note:           {fontSize: 9, marginTop: 14},
    page:           {fontFamily: 'Helvetica', fontSize: 10, paddingBottom: 110, paddingHorizontal: 50, paddingTop: 45},
    signature:      {marginTop: 22},
    signatureImage: {marginBottom: 2, maxHeight: 50, maxWidth: 170, objectFit: 'contain'},
    signatureName:  {borderTopWidth: 0.5, paddingTop: 3, width: 170},
    title:          {fontFamily: 'Helvetica-Bold', fontSize: 18, marginBottom: 12, marginTop: 30},
});

/**
 * PDF layout of an invoice (DIN-5008-like: sender line, address window, meta block, positions).
 */
export default function InvoiceDocument({draft, snapshot, t}: {
    draft: boolean;
    snapshot: InvoiceSnapshot;
    t: PdfTranslate;
}) {
    const date = (value: string | null) => formatDate(value, snapshot.locale);
    const colors = resolveColors(snapshot.template);
    const title = snapshot.cancelsNumber === null ? t('pdf.invoice') : t('pdf.cancellation');
    const meta = [{label: t('pdf.number'), value: snapshot.number ?? '–'}, {label: t('pdf.date'), value: date(snapshot.date)}];
    if (snapshot.serviceDateFrom !== null) {
        const single = snapshot.serviceDateTo === null || snapshot.serviceDateTo === snapshot.serviceDateFrom;
        meta.push({label: t('pdf.servicePeriod'), value: single ? date(snapshot.serviceDateFrom) : `${date(snapshot.serviceDateFrom)} – ${date(snapshot.serviceDateTo)}`});
    }
    if (snapshot.dueDate !== null && snapshot.cancelsNumber === null) {
        meta.push({label: t('pdf.dueDate'), value: date(snapshot.dueDate)});
    }
    if (snapshot.tenant.vatId !== null) {
        meta.push({label: t('pdf.vatId'), value: snapshot.tenant.vatId});
    }
    const note = [styles.note, {color: colors.note}];

    return (
        <Document title={`${title} ${snapshot.number ?? ''}`.trim()} author={snapshot.tenant.companyName}>
            <Page size="A4" style={[styles.page, {color: colors.text}]}>
                {draft ? <Text style={styles.draft} fixed>{t('pdf.draft')}</Text> : null}
                <PdfHeader colors={colors} meta={meta} snapshot={snapshot}/>

                <Text style={[styles.title, {color: colors.accent}]}>{title} {snapshot.number ?? ''}</Text>
                {snapshot.cancelsNumber !== null ? <Text style={{marginBottom: 8}}>{t('pdf.cancels', {number: snapshot.cancelsNumber})}</Text> : null}
                <Text style={{fontFamily: 'Helvetica-Bold', marginBottom: 8}}>{snapshot.description}</Text>
                {snapshot.template.introText !== null ? <Text style={{lineHeight: 1.4, marginBottom: 14}}>{snapshot.template.introText}</Text> : null}

                <PdfPositions colors={colors} snapshot={snapshot} t={t}/>

                {snapshot.vatMode === 'small_business' ? <Text style={note}>{t('pdf.smallBusiness')}</Text> : null}
                {snapshot.cancelsNumber === null && snapshot.dueDate !== null ? <Text style={note}>{t('pdf.paymentNote', {date: date(snapshot.dueDate)})}</Text> : null}
                {snapshot.notes !== null ? <Text style={note}>{snapshot.notes}</Text> : null}
                {snapshot.template.closingText !== null ? <Text style={[styles.note, {color: colors.text}]}>{snapshot.template.closingText}</Text> : null}
                {(snapshot.template.signature ?? null) !== null || (snapshot.template.signatureName ?? null) !== null ? (
                    <View style={styles.signature} wrap={false}>
                        {(snapshot.template.signature ?? null) !== null ? <Image src={snapshot.template.signature!} style={styles.signatureImage}/> : <View style={{height: 36}}/>}
                        {(snapshot.template.signatureName ?? null) !== null ? <Text style={[styles.signatureName, {borderTopColor: colors.text}]}>{snapshot.template.signatureName}</Text> : null}
                    </View>
                ) : null}

                <PdfFooter colors={colors} snapshot={snapshot} t={t}/>
            </Page>
        </Document>
    );
}
