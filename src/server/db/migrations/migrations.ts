import type {Migration} from 'kysely/migration';
import initial from '@/server/db/migrations/0001_initial';
import signatureAndTwoFactor from '@/server/db/migrations/0002_signature_and_two_factor';
import structuredAddresses from '@/server/db/migrations/0003_structured_addresses';
import invoiceSending from '@/server/db/migrations/0004_invoice_sending';
import offerDocuments from '@/server/db/migrations/0005_offer_documents';
import offerLock from '@/server/db/migrations/0006_offer_lock';
import offerSending from '@/server/db/migrations/0007_offer_sending';

/**
 * All migrations in order. Migrations are registered statically, so they are part of the
 * standalone bundle and need no file system lookup at runtime. Never change a released migration;
 * add a new one instead.
 */
const migrations: Record<string, Migration> = {
    '0001_initial':                  initial,
    '0002_signature_and_two_factor': signatureAndTwoFactor,
    '0003_structured_addresses':     structuredAddresses,
    '0004_invoice_sending':          invoiceSending,
    '0005_offer_documents':          offerDocuments,
    '0006_offer_lock':               offerLock,
    '0007_offer_sending':            offerSending,
};

export default migrations;
