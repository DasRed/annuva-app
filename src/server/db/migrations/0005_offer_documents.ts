import type {Kysely} from 'kysely';
import type {Migration} from 'kysely/migration';

const offerColumns: ReadonlyArray<[name: string, type: 'text' | 'varchar(2)' | 'varchar(36)' | 'varchar(255)']> = [
    ['title', 'varchar(255)'],
    ['subtitle', 'varchar(255)'],
    ['content', 'text'],
    ['lines', 'text'],
    ['templateId', 'varchar(36)'],
    ['language', 'varchar(2)'],
];

const colorColumns = ['textColor', 'mutedColor', 'lineColor', 'tableHeaderColor'];

/**
 * Generated offers: headline, Markdown content, positions, template and language of an offer,
 * consecutive offer numbers per tenant and year, and the document colours of the templates (empty =
 * the colours used so far).
 */
const offerDocuments: Migration = {
    async down(db: Kysely<unknown>): Promise<void> {
        await db.schema.dropTable('offerSequences').execute();
        for (const name of colorColumns) {
            await db.schema.alterTable('invoiceTemplates').dropColumn(name).execute();
        }
        for (const [name] of offerColumns) {
            await db.schema.alterTable('offers').dropColumn(name).execute();
        }
        await db.schema.alterTable('tenants').dropColumn('offerNumberFormat').execute();
    },

    async up(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('tenants').addColumn('offerNumberFormat', 'varchar(255)', (column) => column.notNull().defaultTo('AN-{YYYY}-{NNN}')).execute();
        for (const [name, type] of offerColumns) {
            await db.schema.alterTable('offers').addColumn(name, type).execute();
        }
        for (const name of colorColumns) {
            await db.schema.alterTable('invoiceTemplates').addColumn(name, 'varchar(255)').execute();
        }
        await (db as Kysely<any>).updateTable('invoiceTemplates').set({lineColor: '#e4e0d7', mutedColor: '#6f6b63', textColor: '#1c1c1c'}).execute();
        await db.schema.createTable('offerSequences')
                .addColumn('tenantId', 'varchar(36)', (column) => column.notNull())
                .addColumn('year', 'integer', (column) => column.notNull())
                .addColumn('value', 'integer', (column) => column.notNull())
                .addPrimaryKeyConstraint('offer_sequences_pk', ['tenantId', 'year'])
                .execute();
    },
};

export default offerDocuments;
