import type {Token, Tokens} from 'marked';
import {Fragment} from 'react';
import decodeEntities from '@/markdown/decodeEntities';
import safeHref from '@/markdown/safeHref';

/**
 * Inline Markdown tokens. HTML is shown as text, except for <small> and <br>, which are ignored or
 * rendered as line break.
 */
export default function MarkdownInline({tokens}: { tokens: readonly Token[] | undefined }) {
    return (
        <>
            {(tokens ?? []).map((token, index) => {
                const children = <MarkdownInline tokens={(token as Tokens.Generic).tokens}/>;
                switch (token.type) {
                    case 'br':
                        return <br key={index}/>;
                    case 'checkbox':
                        return null;
                    case 'codespan':
                        return <code key={index} className="rounded bg-surface-2 px-1 py-0.5 text-[0.9em]">{decodeEntities(token.text)}</code>;
                    case 'del':
                        return <del key={index}>{children}</del>;
                    case 'em':
                        return <em key={index}>{children}</em>;
                    case 'html':
                        return /^<br\s*\/?>$/i.test(token.raw) ? <br key={index}/> : (/^<\/?small>$/i.test(token.raw) ? null : <Fragment key={index}>{token.raw}</Fragment>);
                    case 'link': {
                        const href = safeHref(token.href);
                        return href === null ? <Fragment key={index}>{children}</Fragment> : (
                            <a key={index} href={href} target="_blank" rel="noreferrer" className="text-accent underline underline-offset-2 hover:no-underline">{children}</a>
                        );
                    }
                    case 'strong':
                        return <strong key={index}>{children}</strong>;
                    default:
                        return (token as Tokens.Text).tokens === undefined
                               ? <Fragment key={index}>{decodeEntities((token as Tokens.Text).text ?? token.raw)}</Fragment>
                               : <Fragment key={index}>{children}</Fragment>;
                }
            })}
        </>
    );
}
