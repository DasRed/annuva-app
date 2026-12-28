import DEFAULT_COLORS from '@/document/DEFAULT_COLORS';
import type AuthContext from '@/server/auth/AuthContext';
import loadTemplateImage from '@/server/invoice/loadTemplateImage';
import type TemplateSnapshot from '@/server/invoice/TemplateSnapshot';

const text = (value: unknown) => (typeof value === 'string' && value.trim() !== '' ? value : null);
const color = (value: unknown) => (typeof value === 'string' && /^#[\da-f]{6}$/i.test(value) ? value : null);

/**
 * The printed part of a template – a stored row or unsaved values from the editor. Missing or
 * incomplete colours fall back to the defaults.
 */
export default async function snapshotTemplate(context: AuthContext, values: Record<string, unknown>): Promise<TemplateSnapshot> {
    return {
        accentColor:      color(values.accentColor) ?? DEFAULT_COLORS.accentColor,
        closingText:      text(values.closingText),
        footerCenter:     text(values.footerCenter),
        footerLeft:       text(values.footerLeft),
        footerRight:      text(values.footerRight),
        introText:        text(values.introText),
        lineColor:        color(values.lineColor) ?? DEFAULT_COLORS.lineColor,
        logo:             await loadTemplateImage(context, text(values.logoFileId)),
        mutedColor:       color(values.mutedColor) ?? DEFAULT_COLORS.mutedColor,
        senderLine:       text(values.senderLine),
        signature:        await loadTemplateImage(context, text(values.signatureFileId)),
        signatureName:    text(values.signatureName),
        tableHeaderColor: color(values.tableHeaderColor),
        textColor:        color(values.textColor) ?? DEFAULT_COLORS.textColor,
    };
}
