import type {Kysely} from 'kysely';
import getDb from '@/server/db/getDb';
import nextSequenceValue from '@/server/db/nextSequenceValue';
import formatInvoiceNumber from '@/server/invoice/formatInvoiceNumber';
import TenantService from '@/server/tenant/TenantService';

/**
 * Assigns the next consecutive offer number of the year. Numbers that were already entered by hand
 * are skipped.
 */
export default async function nextOfferNumber(tenantId: string, date: string): Promise<string> {
    const {offerNumberFormat} = await new TenantService().getRow(tenantId);
    const db = (await getDb()) as unknown as Kysely<any>;
    return db.transaction().execute(async (trx) => {
        for (; ;) {
            const number = formatInvoiceNumber(offerNumberFormat, date, await nextSequenceValue(trx, 'offerSequences', tenantId, Number(date.slice(0, 4))));
            const taken = await trx.selectFrom('offers').select('id').where('tenantId', '=', tenantId).where('number', '=', number).executeTakeFirst();
            if (taken === undefined) {
                return number;
            }
        }
    });
}
