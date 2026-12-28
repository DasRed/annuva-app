import type AuthContext from '@/server/auth/AuthContext';
import addDays from '@/server/invoice/addDays';
import buildTemplatePreviewSnapshot from '@/server/invoice/buildTemplatePreviewSnapshot';
import formatInvoiceNumber from '@/server/invoice/formatInvoiceNumber';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';
import TenantService from '@/server/tenant/TenantService';

const samples = {
    de: {
        content:  '> | | |\n> |---|---|\n> | **Leistung** | Neue Website inklusive Hosting |\n> | **Start** | nach Auftragserteilung |\n\n## 1. Gegenstand\n\nGerne biete ich Ihnen die folgenden Leistungen an.\n\n- Konzept und Gestaltung\n- Umsetzung und Veröffentlichung\n\n## 2. Kosten\n\n\\positions\n\n```signature\nOrt, Datum | Unterschrift\n```',
        subtitle: 'Konzept, Umsetzung und Betrieb',
        title:    'Beispielangebot',
    },
    en: {
        content:  '> | | |\n> |---|---|\n> | **Service** | New website including hosting |\n> | **Start** | after the order is placed |\n\n## 1. Subject\n\nI am pleased to offer you the following services.\n\n- Concept and design\n- Implementation and launch\n\n## 2. Costs\n\n\\positions\n\n```signature\nPlace, date | Signature\n```',
        subtitle: 'Concept, implementation and operation',
        title:    'Sample offer',
    },
};

/**
 * A sample offer with the company data and the given – possibly unsaved – template values, based on
 * the sample invoice.
 */
export default async function buildOfferPreviewSnapshot(context: AuthContext, values: Record<string, unknown>): Promise<OfferSnapshot> {
    const invoice = await buildTemplatePreviewSnapshot(context, values);
    const {offerNumberFormat} = await new TenantService().getRow(context.tenantId!);
    const date = invoice.date!;
    return {...invoice, ...samples[invoice.language], number: formatInvoiceNumber(offerNumberFormat, date, 1), validUntil: addDays(date, 30)};
}
