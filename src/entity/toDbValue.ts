import type FieldDefinition from '@/entity/FieldDefinition';
import type StoredPosition from '@/entity/StoredPosition';

type Position = { description: string; quantity?: number; taxRate?: number | null; unitPrice: number };

const toHundredths = (value: number) => Math.round(value * 100);

/**
 * Converts an API value into its storage representation: money and percent as integer hundredths,
 * booleans as 0/1, positions as JSON.
 */
export default function toDbValue(field: FieldDefinition, value: unknown): unknown {
    if (value === null || value === undefined) {
        return null;
    }
    switch (field.type) {
        case 'boolean':
            return value === true ? 1 : 0;
        case 'lines': {
            const positions = (value as Position[]).map((position): StoredPosition => ({
                description: position.description,
                quantity:    toHundredths(position.quantity ?? 1),
                taxRate:     position.taxRate === null || position.taxRate === undefined ? null : toHundredths(position.taxRate),
                unitPrice:   toHundredths(position.unitPrice),
            }));
            return positions.length === 0 ? null : JSON.stringify(positions);
        }
        case 'money':
        case 'percent':
            return Math.round(Number(value) * 100);
        case 'markdown':
        case 'string':
        case 'text':
            return typeof value === 'string' && value.trim() === '' && field.required !== true ? null : value;
        default:
            return value;
    }
}
