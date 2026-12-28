import type {Kysely} from 'kysely';
import recipientAddressLines from '@/address/recipientAddressLines';
import resolveBillingRecipient from '@/address/resolveBillingRecipient';
import parseStoredPositions from '@/entity/parseStoredPositions';
import assertTenant from '@/server/auth/assertTenant';
import type AuthContext from '@/server/auth/AuthContext';
import getDb from '@/server/db/getDb';
import findTemplate from '@/server/invoice/findTemplate';
import snapshotLocale from '@/server/invoice/snapshotLocale';
import snapshotTemplate from '@/server/invoice/snapshotTemplate';
import snapshotTenant from '@/server/invoice/snapshotTenant';
import type OfferSnapshot from '@/server/offer/OfferSnapshot';
import offerTotals from '@/server/offer/offerTotals';
import TenantService from '@/server/tenant/TenantService';

type Row = Record<string, any>;

/**
 * Collects all data printed on an offer: tenant, customer, template, content, positions and totals.
 */
export default async function buildOfferSnapshot(context: AuthContext, offer: Row): Promise<OfferSnapshot> {
    const tenantId = assertTenant(context);
    const db = (await getDb()) as unknown as Kysely<any>;
    const tenant = await new TenantService().getRow(tenantId);
    const customer = offer.customerId === null
                     ? undefined
                     : await db.selectFrom('customers').selectAll().where('tenantId', '=', tenantId).where('id', '=', offer.customerId).executeTakeFirst() as Row | undefined;
    const language = (offer.language ?? customer?.language) === 'en' ? 'en' : 'de';
    const recipient = customer === undefined ? null : resolveBillingRecipient(customer);
    const address = recipient === null ? [] : recipientAddressLines(recipient, {homeCountry: tenant.country, language});
    const totals = offerTotals(parseStoredPositions(offer.lines), tenant);

    return {
        ...totals,
        content:    offer.content,
        currency:   tenant.currency,
        date:       offer.date,
        gross:      totals.lines.length === 0 ? Number(offer.amount ?? 0) : totals.gross,
        language,
        locale:     snapshotLocale(language, tenant.locale),
        number:     offer.number,
        recipient:  {address: address.length === 0 ? null : address.join('\n'), email: recipient?.email ?? null, name: recipient?.name ?? '–'},
        subtitle:   offer.subtitle,
        template:   await snapshotTemplate(context, await findTemplate(tenantId, offer.templateId) ?? {}),
        tenant:     snapshotTenant(tenant, {language, recipientCountry: recipient?.address.country ?? tenant.country}),
        title:      offer.title,
        validUntil: offer.validUntil,
        vatMode:    tenant.vatMode,
    };
}
