import type {Token, Tokens} from 'marked';
import MarkdownInline from '@/component/markdown/MarkdownInline';
import parseMarkdown from '@/markdown/parseMarkdown';

const align = {center: 'text-center', left: 'text-left', right: 'text-right'};
const headings = ['text-xl', 'text-lg', 'text-base', 'text-base', 'text-sm', 'text-sm'];

/**
 * Formatted display of Markdown, e.g. the notes of a customer. Rendered from tokens as React
 * elements – HTML in the source stays plain text.
 */
export default function Markdown({source}: { source: string }) {
    return <div className="flex flex-col gap-2.5 break-words">{parseMarkdown(source).map(renderBlock)}</div>;
}

function renderBlock(token: Token, key: number) {
    switch (token.type) {
        case 'blockquote':
            return <blockquote key={key} className="flex flex-col gap-2 border-l-2 border-accent bg-surface-2/60 px-3 py-2">{(token.tokens ?? []).map(renderBlock)}</blockquote>;
        case 'code':
            return <pre key={key} className="overflow-x-auto rounded-lg bg-surface-2 p-3 text-sm"><code>{token.text}</code></pre>;
        case 'def':
        case 'space':
            return null;
        case 'directive':
        case 'hr':
            return <hr key={key} className="border-line"/>;
        case 'heading': {
            // below the page and card titles: "#" becomes h3
            const Tag = `h${Math.min(token.depth + 2, 6)}` as 'h3' | 'h4' | 'h5' | 'h6';
            return <Tag key={key} className={`mt-1 font-semibold first:mt-0 ${headings[token.depth - 1]}`}><MarkdownInline tokens={token.tokens}/></Tag>;
        }
        case 'list': {
            const list = token as Tokens.List;
            const items = list.items.map((item, index) => (
                <li key={index} className={item.task ? 'flex gap-2' : ''}>
                    {item.task ? <input type="checkbox" checked={item.checked === true} readOnly disabled className="mt-1.5 size-3.5 shrink-0"/> : null}
                    <div className="flex min-w-0 flex-col gap-1">{item.tokens.map(renderBlock)}</div>
                </li>
            ));
            return list.ordered
                   ? <ol key={key} start={Number(list.start) || 1} className="flex list-decimal flex-col gap-1 pl-5">{items}</ol>
                   : <ul key={key} className={`flex list-disc flex-col gap-1 ${list.items.every((item) => item.task) ? 'list-none' : 'pl-5'}`}>{items}</ul>;
        }
        case 'table': {
            const table = token as Tokens.Table;
            return (
                <div key={key} className="overflow-x-auto">
                    <table className="w-full text-sm">
                        {table.header.some((cell) => cell.text !== '') ? (
                            <thead>
                                <tr className="border-b border-line">
                                    {table.header.map((cell, index) => <th key={index} className={`py-1.5 pr-3 font-semibold ${align[cell.align ?? 'left']}`}><MarkdownInline tokens={cell.tokens}/></th>)}
                                </tr>
                            </thead>
                        ) : null}
                        <tbody>
                            {table.rows.map((row, position) => (
                                <tr key={position} className="border-b border-line/60">
                                    {row.map((cell, index) => <td key={index} className={`py-1.5 pr-3 align-top ${align[cell.align ?? 'left']}`}><MarkdownInline tokens={cell.tokens}/></td>)}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            );
        }
        case 'checkbox':
            return null;
        case 'text':
            return <span key={key}><MarkdownInline tokens={(token as Tokens.Text).tokens ?? [token]}/></span>;
        case 'html':
            return <p key={key} className="whitespace-pre-line">{token.raw.trim()}</p>;
        default:
            return <p key={key}><MarkdownInline tokens={(token as Tokens.Generic).tokens}/></p>;
    }
}
