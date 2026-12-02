import type {Kysely} from 'kysely';
import type {Migration} from 'kysely/migration';

/**
 * Invoice sending: a tenant setting to send a blind copy of every invoice e-mail to the company
 * address (on by default) and the time and recipient of the last dispatch on the invoice.
 */
const invoiceSending: Migration = {
    async down(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('invoices').dropColumn('sentTo').execute();
        await db.schema.alterTable('invoices').dropColumn('sentAt').execute();
        await db.schema.alterTable('tenants').dropColumn('invoiceBccSender').execute();
    },

    async up(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('tenants').addColumn('invoiceBccSender', 'integer', (column) => column.notNull().defaultTo(1)).execute();
        await db.schema.alterTable('invoices').addColumn('sentAt', 'varchar(32)').execute();
        await db.schema.alterTable('invoices').addColumn('sentTo', 'varchar(255)').execute();
    },
};

export default invoiceSending;
