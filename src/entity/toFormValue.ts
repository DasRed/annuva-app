import type FieldDefinition from '@/entity/FieldDefinition';

export default function toFormValue(field: FieldDefinition, value: unknown): string {
    if (field.type === 'boolean') {
        return value === true ? 'true' : 'false';
    }
    if (value === null || value === undefined) {
        return '';
    }
    if (field.type === 'lines') {
        return JSON.stringify((value as Record<string, unknown>[]).map((position) => Object.fromEntries(Object.entries(position).map(([name, entry]) => [name, String(entry ?? '')]))));
    }
    return String(value);
}
