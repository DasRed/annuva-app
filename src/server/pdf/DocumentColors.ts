/**
 * Resolved colours of a document.
 */
export default interface DocumentColors {
    accent: string;
    /** Background of highlighted boxes, a tint of the accent colour. */
    accentSoft: string;
    line: string;
    muted: string;
    /** Notes below the totals, slightly lighter than the text. */
    note: string;
    /** Background of table headers; null = no background. */
    tableHeader: string | null;
    text: string;
}
