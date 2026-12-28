const entities: Record<string, string> = {amp: '&', gt: '>', lt: '<', nbsp: '\u00a0', quot: '"', shy: '\u00ad'};

/**
 * Resolves the HTML entities that are common in Markdown texts.
 */
export default function decodeEntities(text: string): string {
    return text.replace(/&(amp|gt|lt|nbsp|quot|shy|#\d{1,6});/g, (match, name: string) => {
        if (!name.startsWith('#')) {
            return entities[name];
        }
        const code = Number(name.slice(1));
        return code > 0 && code <= 0x10_ff_ff ? String.fromCodePoint(code) : match;
    });
}
