import assertTenant from '@/server/auth/assertTenant';
import type AuthContext from '@/server/auth/AuthContext';
import addDays from '@/server/invoice/addDays';
import addMonths from '@/server/invoice/addMonths';
import calculateTotals from '@/server/invoice/calculateTotals';
import formatInvoiceNumber from '@/server/invoice/formatInvoiceNumber';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';
import snapshotLocale from '@/server/invoice/snapshotLocale';
import snapshotTemplate from '@/server/invoice/snapshotTemplate';
import snapshotTenant from '@/server/invoice/snapshotTenant';
import todayIso from '@/server/invoice/todayIso';
import TenantService from '@/server/tenant/TenantService';

const samples = {
    de: {
        description: 'Beispielrechnung',
        lines:       [
            {description: 'Webhosting (12 Monate)', quantity: 100, unitPrice: 12_000},
            {description: 'Domain beispiel.de', quantity: 100, unitPrice: 1_500},
            {description: 'Wartung und Updates', quantity: 250, unitPrice: 8_000},
        ],
        recipient:   {address: 'Erika Mustermann\nMusterstraße 1\n12345 Musterstadt', email: null, name: 'Muster GmbH'},
    },
    en: {
        description: 'Sample invoice',
        lines:       [
            {description: 'Web hosting (12 months)', quantity: 100, unitPrice: 12_000},
            {description: 'Domain example.com', quantity: 100, unitPrice: 1_500},
            {description: 'Maintenance and updates', quantity: 250, unitPrice: 8_000},
        ],
        recipient:   {address: 'Jane Doe\n1 Example Street\nLondon EC1A 1AA', email: null, name: 'Example Ltd'},
    },
};

/**
 * A realistic sample invoice with the company data and the given – possibly unsaved – template
 * values, for the live preview of invoice templates.
 */
export default async function buildTemplatePreviewSnapshot(context: AuthContext, values: Record<string, unknown>): Promise<InvoiceSnapshot> {
    const tenant = await new TenantService().getRow(assertTenant(context));
    const language = tenant.locale.startsWith('en') ? 'en' : 'de';
    const sample = samples[language];
    const today = todayIso();
    const taxRate = tenant.vatMode === 'regular' ? tenant.defaultVatRate : 0;
    const lines = sample.lines.map((line) => ({...line, taxRate}));
    const totals = calculateTotals(lines, tenant.vatMode);
    const paymentTermDays = typeof values.paymentTermDays === 'number' && values.paymentTermDays >= 0 ? values.paymentTermDays : 14;

    return {
        cancelsNumber:   null,
        currency:        tenant.currency,
        date:            today,
        description:     sample.description,
        dueDate:         addDays(today, paymentTermDays),
        gross:           totals.gross,
        language,
        lines:           lines.map((line, index) => ({...line, net: totals.lines[index].net})),
        locale:          snapshotLocale(language, tenant.locale),
        net:             totals.net,
        notes:           null,
        number:          formatInvoiceNumber(tenant.invoiceNumberFormat, today, 1),
        recipient:       sample.recipient,
        serviceDateFrom: today,
        serviceDateTo:   addDays(addMonths(today, 12), -1),
        tax:             totals.tax,
        template:        await snapshotTemplate(context, values),
        tenant:          snapshotTenant(tenant, {language, recipientCountry: tenant.country}),
        vatMode:         tenant.vatMode,
    };
}
