import {Marked, type Token} from 'marked';

const DIRECTIVE = /^ {0,3}(?:\\(pagebreak|newpage|positions)|<!-- *(pagebreak|positions) *-->)[ \t]*(?:\n+|$)/;

/**
 * GitHub-flavoured Markdown; single line breaks are kept. In addition a line with only `\pagebreak`
 * or `\positions` (also as HTML comment) becomes a token of type "directive" with that name.
 */
const parser = new Marked({
    breaks:     true,
    extensions: [{
        level: 'block',
        name:  'directive',
        start: (source: string) => source.match(/^ {0,3}(?:\\(?:pagebreak|newpage|positions)|<!--)/m)?.index,
        tokenizer(source: string) {
            const match = DIRECTIVE.exec(source);
            if (match === null) {
                return undefined;
            }
            const name = match[1] ?? match[2];
            return {name: name === 'newpage' ? 'pagebreak' : name, raw: match[0], type: 'directive'};
        },
    }],
    gfm:        true,
});

/**
 * Splits Markdown into tokens. The UI and the PDF render these tokens themselves, so HTML in the
 * source never reaches the page.
 */
export default function parseMarkdown(source: string): Token[] {
    return parser.lexer(source.replaceAll('\r\n', '\n'));
}
