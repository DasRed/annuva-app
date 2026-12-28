import entities from '@/entity/entities';

const PREVIEW_FIELDS = entities.offers.fields.filter((field) => field.readOnly !== true).map((field) => field.name).filter((name) => !['description', 'fileId', 'status'].includes(name));

/**
 * The offer values that influence the PDF – the input for the preview. Fields that are not filled
 * in yet and unfinished positions are left out, so the preview works from the start.
 */
export default function offerPreviewValues(record: Record<string, unknown>): Record<string, unknown> {
    const values = Object.fromEntries(PREVIEW_FIELDS.map((name) => [name, record[name]]).filter(([, value]) => value !== null && value !== undefined && value !== ''));
    if (Array.isArray(values.lines)) {
        values.lines = values.lines.filter((line: { description: string }) => line.description.trim() !== '');
    }
    return values;
}
