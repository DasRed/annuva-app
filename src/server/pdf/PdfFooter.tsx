import {StyleSheet, Text, View} from '@react-pdf/renderer';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';
import type DocumentColors from '@/server/pdf/DocumentColors';
import type PdfTranslate from '@/server/pdf/PdfTranslate';

const styles = StyleSheet.create({
    column: {flex: 1},
    footer: {borderTopWidth: 1, bottom: 30, flexDirection: 'row', fontSize: 7.5, gap: 12, left: 50, lineHeight: 1.4, paddingTop: 8, position: 'absolute', right: 50},
});

/**
 * Footer on every page of invoices and offers: company, contact and bank details, or the texts of
 * the template.
 */
export default function PdfFooter({colors, snapshot, t}: { colors: DocumentColors; snapshot: Pick<InvoiceSnapshot, 'template' | 'tenant'>; t: PdfTranslate }) {
    const {template, tenant} = snapshot;
    return (
        <View style={[styles.footer, {borderTopColor: colors.line}]} fixed>
            <Text style={styles.column}>{template.footerLeft ?? [tenant.companyName, tenant.address].filter(Boolean).join('\n')}</Text>
            <Text style={styles.column}>{template.footerCenter ?? [tenant.email, tenant.phone, tenant.website, tenant.taxNumber === null ? null : `${t('pdf.taxNumber')}: ${tenant.taxNumber}`].filter(Boolean).join('\n')}</Text>
            <Text style={styles.column}>{template.footerRight ?? [tenant.bankName, tenant.iban === null ? null : `IBAN ${tenant.iban}`, tenant.bic === null ? null : `BIC ${tenant.bic}`].filter(Boolean).join('\n')}</Text>
        </View>
    );
}
