import type FieldDefinition from '@/entity/FieldDefinition';

const toNumber = (value: string | undefined) => Number((value ?? '').replace(',', '.'));

/**
 * Converts a form string into the API value. Empty optional fields become null.
 */
export default function fromFormValue(field: FieldDefinition, value: string): unknown {
    switch (field.type) {
        case 'boolean':
            return value === 'true';
        case 'lines': {
            const positions = value === '' ? [] : JSON.parse(value) as Record<string, string>[];
            const filled = positions.filter((position) => (position.description ?? '').trim() !== '' || (position.unitPrice ?? '').trim() !== '');
            return filled.length === 0 ? null : filled.map((position) => ({
                description: position.description ?? '',
                quantity:    (position.quantity ?? '').trim() === '' ? 1 : toNumber(position.quantity),
                taxRate:     (position.taxRate ?? '').trim() === '' ? null : toNumber(position.taxRate),
                unitPrice:   toNumber(position.unitPrice),
            }));
        }
        case 'integer':
        case 'money':
        case 'month':
        case 'percent':
        case 'year':
            return value.trim() === '' ? null : Number(value.replace(',', '.'));
        default:
            return value.trim() === '' ? null : value;
    }
}
