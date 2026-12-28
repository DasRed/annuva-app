import {StyleSheet, Text, View} from '@react-pdf/renderer';
import contrastColor from '@/document/contrastColor';
import formatMoney from '@/format/formatMoney';
import formatNumber from '@/format/formatNumber';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';
import type DocumentColors from '@/server/pdf/DocumentColors';
import type PdfTranslate from '@/server/pdf/PdfTranslate';

const styles = StyleSheet.create({
    amount:      {textAlign: 'right', width: 80},
    position:    {width: 24},
    quantity:    {textAlign: 'right', width: 50},
    row:         {borderBottomWidth: 0.5, flexDirection: 'row', paddingVertical: 5},
    tableHead:   {borderBottomWidth: 1, flexDirection: 'row', fontFamily: 'Helvetica-Bold', fontSize: 9, paddingBottom: 4},
    text:        {flex: 1, paddingRight: 8},
    totalLabel:  {textAlign: 'right', width: 150},
    totalRow:    {flexDirection: 'row', justifyContent: 'flex-end', paddingVertical: 2},
    totalStrong: {fontFamily: 'Helvetica-Bold'},
    totalValue:  {textAlign: 'right', width: 90},
    unitPrice:   {textAlign: 'right', width: 80},
});

/**
 * Table of the positions with the totals. With a header background the columns are inset, so the
 * texts do not touch the edge.
 */
export default function PdfPositions({colors, snapshot, t}: {
    colors: DocumentColors;
    snapshot: Pick<InvoiceSnapshot, 'currency' | 'gross' | 'lines' | 'locale' | 'net' | 'tax' | 'vatMode'>;
    t: PdfTranslate;
}) {
    const money = (cents: number) => formatMoney(cents, snapshot.locale, snapshot.currency);
    const filled = colors.tableHeader !== null;
    const inset = filled ? {paddingHorizontal: 6} : {};
    const head = colors.tableHeader === null
                 ? {borderBottomColor: colors.text}
                 : {...inset, backgroundColor: colors.tableHeader, borderBottomWidth: 0, color: contrastColor(colors.tableHeader), paddingVertical: 5};

    return (
        <>
            <View style={[styles.tableHead, head]} minPresenceAhead={30}>
                <Text style={styles.position}>{t('pdf.position')}</Text>
                <Text style={styles.text}>{t('pdf.description')}</Text>
                <Text style={styles.quantity}>{t('pdf.quantity')}</Text>
                <Text style={styles.unitPrice}>{t('pdf.unitPrice')}</Text>
                <Text style={styles.amount}>{t('pdf.amount')}</Text>
            </View>
            {snapshot.lines.map((line, index) => (
                <View key={index} style={[styles.row, inset, {borderBottomColor: colors.line}]} wrap={false}>
                    <Text style={styles.position}>{index + 1}</Text>
                    <Text style={styles.text}>{line.description}</Text>
                    <Text style={styles.quantity}>{formatNumber(line.quantity / 100, snapshot.locale)}</Text>
                    <Text style={styles.unitPrice}>{money(line.unitPrice)}</Text>
                    <Text style={styles.amount}>{money(line.net)}</Text>
                </View>
            ))}

            <View style={[{marginTop: 10}, inset]} wrap={false}>
                {snapshot.vatMode === 'regular' ? (
                    <>
                        <View style={styles.totalRow}><Text style={styles.totalLabel}>{t('pdf.net')}</Text><Text style={styles.totalValue}>{money(snapshot.net)}</Text></View>
                        <View style={styles.totalRow}><Text style={styles.totalLabel}>{t('pdf.vat')}</Text><Text style={styles.totalValue}>{money(snapshot.tax)}</Text></View>
                    </>
                ) : null}
                <View style={styles.totalRow}>
                    <Text style={[styles.totalLabel, styles.totalStrong]}>{t('pdf.total')}</Text>
                    <Text style={[styles.totalValue, styles.totalStrong]}>{money(snapshot.gross)}</Text>
                </View>
            </View>
        </>
    );
}
