import type {Kysely} from 'kysely';
import type {Migration} from 'kysely/migration';

/**
 * Accepted and rejected offers cannot be changed: the PDF of the decision is kept as file.
 */
const offerLock: Migration = {
    async down(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('offers').dropColumn('pdfFileId').execute();
    },

    async up(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('offers').addColumn('pdfFileId', 'varchar(36)').execute();
    },
};

export default offerLock;
