/**
 * Rows of a special code block ("steps", "signature"): one entry per line or – for signatures –
 * all entries in one line, parts separated by "|".
 */
export default function parseColumns(source: string): string[][] {
    return source.split('\n')
                 .filter((line) => line.trim() !== '')
                 .map((line) => line.split('|').map((part) => part.trim()));
}
