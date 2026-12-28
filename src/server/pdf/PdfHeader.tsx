import {Image, StyleSheet, Text, View} from '@react-pdf/renderer';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';
import type DocumentColors from '@/server/pdf/DocumentColors';

const styles = StyleSheet.create({
    address:     {fontSize: 10, lineHeight: 1.4, marginTop: 4},
    header:      {flexDirection: 'row', justifyContent: 'space-between', marginBottom: 10},
    headerRight: {alignItems: 'flex-end', width: 210},
    logo:        {maxHeight: 60, maxWidth: 180, objectFit: 'contain'},
    meta:        {fontSize: 9, marginTop: 16, width: 210},
    metaLabel:   {width: 95},
    metaRow:     {flexDirection: 'row', marginBottom: 2},
    metaValue:   {flex: 1, textAlign: 'right'},
    sender:      {fontSize: 7.5, marginBottom: 6, marginTop: 40, textDecoration: 'underline'},
});

/**
 * Top of invoices and offers: sender line and address window on the left, logo and the most
 * important data (number, dates …) on the right.
 */
export default function PdfHeader({colors, meta, snapshot}: {
    colors: DocumentColors;
    meta: readonly { label: string; value: string }[];
    snapshot: Pick<InvoiceSnapshot, 'recipient' | 'template' | 'tenant'>;
}) {
    const {recipient, template, tenant} = snapshot;
    return (
        <View style={styles.header}>
            <View style={{flex: 1, paddingRight: 20}}>
                <Text style={[styles.sender, {color: colors.muted}]}>{template.senderLine ?? [tenant.companyName, tenant.address?.replaceAll('\n', ', ')].filter(Boolean).join(' – ')}</Text>
                <Text style={{fontFamily: 'Helvetica-Bold'}}>{recipient.name}</Text>
                {recipient.address !== null ? <Text style={styles.address}>{recipient.address}</Text> : null}
            </View>
            <View style={styles.headerRight}>
                {template.logo !== null ? <Image src={template.logo} style={styles.logo}/> : <Text style={{color: colors.accent, fontFamily: 'Helvetica-Bold', fontSize: 14}}>{tenant.companyName}</Text>}
                <View style={styles.meta}>
                    {meta.map(({label, value}) => (
                        <View key={label} style={styles.metaRow}>
                            <Text style={[styles.metaLabel, {color: colors.muted}]}>{label}</Text>
                            <Text style={styles.metaValue}>{value}</Text>
                        </View>
                    ))}
                </View>
            </View>
        </View>
    );
}
