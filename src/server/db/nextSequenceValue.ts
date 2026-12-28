import {sql, type Transaction} from 'kysely';

/**
 * Next value of a counter per tenant and year. Runs in a transaction, so no value is used twice.
 */
export default async function nextSequenceValue(trx: Transaction<any>, table: 'invoiceSequences' | 'offerSequences', tenantId: string, year: number): Promise<number> {
    const updated = await trx.updateTable(table)
                             .set({value: sql`value + 1`})
                             .where('tenantId', '=', tenantId)
                             .where('year', '=', year)
                             .executeTakeFirst();
    if (Number(updated.numUpdatedRows) === 0) {
        await trx.insertInto(table).values({tenantId, value: 1, year}).execute();
    }
    const sequence = await trx.selectFrom(table).select('value').where('tenantId', '=', tenantId).where('year', '=', year).executeTakeFirstOrThrow();
    return Number(sequence.value);
}
