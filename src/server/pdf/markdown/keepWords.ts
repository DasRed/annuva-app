/**
 * Hyphenation callback for <Text>: words stay in one piece; only very long ones such as URLs may
 * break.
 */
export default function keepWords(word: string | null): string[] {
    if (word === null) {
        return [];
    }
    return word.length <= 40 ? [word] : (word.match(/.{1,10}/g) ?? [word]);
}
