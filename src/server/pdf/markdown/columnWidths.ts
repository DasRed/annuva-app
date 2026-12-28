import type {Tokens} from 'marked';

const CHARACTER = 4.7;
const PADDING = 16;

/**
 * Column widths of a table in percent. Short columns get the space of their longest word, the rest
 * is shared according to the length of the texts – similar to the automatic layout of browsers.
 */
export default function columnWidths(table: Tokens.Table, available: number): number[] {
    const columns = table.header.map((header, index) => [header, ...table.rows.map((row) => row[index])].map((cell) => cell.text.replaceAll('**', '')));
    const longest = columns.map((texts) => Math.max(...texts.flatMap((text) => text.split(/\s+/)).map((word) => word.length)) * CHARACTER + PADDING);
    const natural = columns.map((texts) => Math.max(...texts.map((text) => text.length)) * CHARACTER + PADDING);
    const total = natural.reduce((sum, width) => sum + width, 0);
    let widths = natural;
    if (total > available) {
        const reserved = longest.reduce((sum, width) => sum + width, 0);
        const wanted = natural.map((width, index) => Math.sqrt(width - longest[index]));
        const wantedTotal = wanted.reduce((sum, width) => sum + width, 0) || 1;
        widths = longest.map((width, index) => width + Math.max(0, available - reserved) * (wanted[index] / wantedTotal));
    }
    const sum = widths.reduce((result, width) => result + width, 0);
    return widths.map((width) => (width / sum) * 100);
}
