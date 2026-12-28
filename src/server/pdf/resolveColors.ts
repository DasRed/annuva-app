import DEFAULT_COLORS from '@/document/DEFAULT_COLORS';
import mixColor from '@/document/mixColor';
import type TemplateSnapshot from '@/server/invoice/TemplateSnapshot';
import type DocumentColors from '@/server/pdf/DocumentColors';

/**
 * Colours of a document from the template, with defaults for older snapshots.
 */
export default function resolveColors(template: TemplateSnapshot): DocumentColors {
    const text = template.textColor ?? DEFAULT_COLORS.textColor;
    return {
        accent:      template.accentColor,
        accentSoft:  mixColor(template.accentColor, 0.92),
        line:        template.lineColor ?? DEFAULT_COLORS.lineColor,
        muted:       template.mutedColor ?? DEFAULT_COLORS.mutedColor,
        note:        mixColor(text, 0.25),
        tableHeader: template.tableHeaderColor ?? null,
        text,
    };
}
