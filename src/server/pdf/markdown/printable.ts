import decodeEntities from '@/markdown/decodeEntities';

const replacements: Record<string, string> = {'‐': '-', '‑': '-', '−': '–', '→': '->', '←': '<-', '⇒': '=>', '≥': '>=', '≤': '<=', '≠': '!=', '✓': 'x', '✔': 'x', '\u202f': '\u00a0', '\u2009': '\u00a0'};

/**
 * Text for the standard PDF fonts, which only know the Western European characters: common symbols
 * are written out.
 */
export default function printable(text: string): string {
    return decodeEntities(text).replace(/[‐‑−→←⇒≥≤≠✓✔\u202f\u2009]/g, (character) => replacements[character]);
}
