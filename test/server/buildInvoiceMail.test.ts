import {describe, expect, it} from 'vitest';
import buildInvoiceMail from '@/server/invoice/buildInvoiceMail';
import type InvoiceSnapshot from '@/server/invoice/InvoiceSnapshot';

const snapshot = (language: 'de' | 'en') => ({
    currency: 'EUR',
    gross:    12_000,
    language,
    locale:   language === 'de' ? 'de-DE' : 'en-GB',
    number:   'RE-2026-007',
    tenant:   {companyName: 'Example GmbH'},
}) as unknown as InvoiceSnapshot;

describe('buildInvoiceMail', () => {
    it('uses the translations of the invoice language', () => {
        expect(buildInvoiceMail(snapshot('de'), 0)).toEqual({
            subject: 'Rechnung RE-2026-007',
            text:    'Guten Tag,\n\nanbei erhalten Sie die Rechnung RE-2026-007 über 120,00 €.\n\nMit freundlichen Grüßen\nExample GmbH',
        });
        const reminder = buildInvoiceMail(snapshot('en'), 2);
        expect(reminder.subject).toBe('Payment reminder: invoice RE-2026-007');
        expect(reminder.text).toContain('invoice RE-2026-007 (€120.00)');
        expect(reminder.text).toMatch(/Example GmbH$/);
    });
});
