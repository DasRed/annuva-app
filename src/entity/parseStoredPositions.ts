import type StoredPosition from '@/entity/StoredPosition';

/**
 * Positions of a stored "lines" value (JSON text); an empty list when there are none.
 */
export default function parseStoredPositions(value: unknown): StoredPosition[] {
    return typeof value === 'string' && value !== '' ? JSON.parse(value) as StoredPosition[] : [];
}
