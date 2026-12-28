import {Link, Text} from '@react-pdf/renderer';
import type {Token, Tokens} from 'marked';
import safeHref from '@/markdown/safeHref';
import type DocumentColors from '@/server/pdf/DocumentColors';
import printable from '@/server/pdf/markdown/printable';

const SMALL = /^<\/?small>$/i;
const fonts = ['Helvetica', 'Helvetica-Bold', 'Helvetica-Oblique', 'Helvetica-BoldOblique'];

/** Whether the last <small> tag before the token is still open. */
const isSmall = (tokens: readonly Token[], index: number) => tokens.slice(0, index).findLast((token) => token.type === 'html' && SMALL.test(token.raw))?.raw.startsWith('</') === false;

/**
 * Inline Markdown inside a <Text>. `<small>` switches to small, muted print until `</small>`.
 */
export default function PdfInline({bold = false, colors, italic = false, tokens}: {
    bold?: boolean;
    colors: DocumentColors;
    italic?: boolean;
    tokens: readonly Token[] | undefined;
}) {
    const list = tokens ?? [];
    return (
        <>
            {list.map((token, index) => {
                const small = isSmall(list, index);
                const children = (style: { bold?: boolean; italic?: boolean } = {}) => <PdfInline bold={style.bold ?? bold} italic={style.italic ?? italic} colors={colors} tokens={(token as Tokens.Generic).tokens}/>;
                const font = {fontFamily: fonts[(bold ? 1 : 0) + (italic ? 2 : 0)], ...(small ? {color: colors.muted, fontSize: 8.5} : {})};
                switch (token.type) {
                    case 'br':
                        return <Text key={index} style={font}>{'\n'}</Text>;
                    case 'checkbox':
                        return null;
                    case 'codespan':
                        return <Text key={index} style={{fontFamily: bold ? 'Courier-Bold' : 'Courier'}}>{printable(token.text)}</Text>;
                    case 'del':
                        return <Text key={index} style={{...font, textDecoration: 'line-through'}}>{children()}</Text>;
                    case 'em':
                        return <Text key={index} style={font}>{children({italic: true})}</Text>;
                    case 'html':
                        if (SMALL.test(token.raw)) {
                            return null;
                        }
                        return <Text key={index} style={font}>{/^<br\s*\/?>$/i.test(token.raw) ? '\n' : token.raw}</Text>;
                    case 'link': {
                        const href = safeHref(token.href);
                        return href === null || token.raw === token.text
                               ? <Text key={index} style={font}>{children()}</Text>
                               : <Link key={index} src={href} style={{...font, color: colors.accent, textDecoration: 'underline'}}>{children()}</Link>;
                    }
                    case 'strong':
                        return <Text key={index} style={font}>{children({bold: true})}</Text>;
                    default:
                        return (token as Tokens.Text).tokens === undefined
                               ? <Text key={index} style={font}>{printable((token as Tokens.Text).text ?? token.raw)}</Text>
                               : <Text key={index} style={font}>{children()}</Text>;
                }
            })}
        </>
    );
}
