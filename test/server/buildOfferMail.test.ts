import {describe, expect, it} from 'vitest';
import buildOfferMail from '@/server/offer/buildOfferMail';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';

const snapshot = (language: 'de' | 'en', number: string, title: string | null) => ({
    currency: 'EUR',
    gross:    12_000,
    language,
    locale:   language === 'de' ? 'de-DE' : 'en-GB',
    number,
    tenant:   {companyName: 'Example GmbH'},
    title,
}) as unknown as OfferSnapshot;

describe('buildOfferMail', () => {
    it('speaks of one offer', () => {
        const mail = buildOfferMail([snapshot('de', 'AN-2026-001', 'Website')]);
        expect(mail.subject).toBe('Angebot AN-2026-001');
        expect(mail.text).toMatch(/^Guten Tag,\n\nanbei erhalten Sie das Angebot AN-2026-001 „Website“ über 120,00\s€\.\n/);
        expect(mail.text).toMatch(/Example GmbH$/);
    });

    it('lists several offers', () => {
        const mail = buildOfferMail([snapshot('de', 'AN-2026-001', 'Website'), snapshot('de', 'AN-2026-002', null)]);
        expect(mail.subject).toBe('Angebote AN-2026-001 und AN-2026-002');
        expect(mail.text).toMatch(/die folgenden Angebote:\n\n- AN-2026-001: Website \(120,00\s€\)\n- AN-2026-002 \(120,00\s€\)\n\n/);
    });

    it('uses the language of the first offer', () => {
        const mail = buildOfferMail([snapshot('en', 'AN-1', null), snapshot('de', 'AN-2', null)]);
        expect(mail.subject).toBe('Offers AN-1 and AN-2');
        expect(mail.text).toContain('the following offers:\n\n- AN-1 (€120.00)\n- AN-2 (€120.00)');
    });
});
