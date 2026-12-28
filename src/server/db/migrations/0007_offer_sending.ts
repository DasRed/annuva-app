import type {Kysely} from 'kysely';
import type {Migration} from 'kysely/migration';

/**
 * Offer sending: time and recipient of the last dispatch by e-mail.
 */
const offerSending: Migration = {
    async down(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('offers').dropColumn('sentTo').execute();
        await db.schema.alterTable('offers').dropColumn('sentAt').execute();
    },

    async up(db: Kysely<unknown>): Promise<void> {
        await db.schema.alterTable('offers').addColumn('sentAt', 'varchar(32)').execute();
        await db.schema.alterTable('offers').addColumn('sentTo', 'varchar(255)').execute();
    },
};

export default offerSending;
