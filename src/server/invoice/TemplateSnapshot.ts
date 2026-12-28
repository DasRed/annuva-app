/**
 * The template values printed on an invoice or offer, images as data URLs.
 */
export default interface TemplateSnapshot {
    accentColor: string;
    closingText: string | null;
    footerCenter: string | null;
    footerLeft: string | null;
    footerRight: string | null;
    introText: string | null;
    /** Missing – like the other colours below – in snapshots issued before they were configurable. */
    lineColor?: string | null;
    logo: string | null;
    mutedColor?: string | null;
    senderLine: string | null;
    /** Scanned signature as data URL; missing in snapshots issued before signatures existed. */
    signature?: string | null;
    signatureName?: string | null;
    tableHeaderColor?: string | null;
    textColor?: string | null;
}
