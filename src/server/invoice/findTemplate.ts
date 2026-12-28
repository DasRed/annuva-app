import type {Kysely} from 'kysely';
import getDb from '@/server/db/getDb';

type Row = Record<string, any>;

/**
 * The template of an invoice or offer: the chosen one, otherwise the default template (or the
 * oldest one when none is marked as default).
 */
export default async function findTemplate(tenantId: string, templateId: string | null | undefined): Promise<Row | undefined> {
    const db = (await getDb()) as unknown as Kysely<any>;
    const query = db.selectFrom('invoiceTemplates').selectAll().where('tenantId', '=', tenantId);
    return await (templateId !== null && templateId !== undefined
                  ? query.where('id', '=', templateId)
                  : query.orderBy('isDefault', 'desc').orderBy('createdAt')).executeTakeFirst() as Row | undefined;
}
