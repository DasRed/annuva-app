import type {ReactNode} from 'react';
import type EntityRecord from '@/entity/EntityRecord';
import type TranslationKey from '@/i18n/TranslationKey';

/**
 * Lets the user tick records in a list and do something with all of them.
 */
export default interface EntitySelection {
    /** Buttons for the ticked records. `done` clears the selection and reloads the list. */
    actions: (records: EntityRecord[], done: () => Promise<void>) => ReactNode;
    /** Why a record cannot be ticked together with the ones selected so far; null when it can. */
    blockedReason: (record: EntityRecord, selected: readonly EntityRecord[]) => TranslationKey | null;
}
