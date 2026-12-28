import {View} from '@react-pdf/renderer';
import type {Token} from 'marked';
import {Fragment, type ReactNode} from 'react';
import type DocumentColors from '@/server/pdf/DocumentColors';
import PdfBlock from '@/server/pdf/markdown/PdfBlock';

const directive = (token: Token) => (token.type === 'directive' ? (token as unknown as { name: string }).name : null);

/**
 * Markdown content of a document. `\pagebreak` starts a new page – several in a row or one at the
 * very end add no empty pages –, `\positions` is replaced by the given table (once).
 */
export default function PdfMarkdown({colors, positions, tokens}: { colors: DocumentColors; positions: ReactNode; tokens: readonly Token[] }) {
    const visible = tokens.filter((token) => token.type !== 'space' && token.type !== 'def' && !(positions === null && directive(token) === 'positions'));
    const firstPositions = visible.findIndex((token) => directive(token) === 'positions');
    return (
        <>
            {visible.map((token, index) => {
                const name = directive(token);
                if (name === 'pagebreak') {
                    const next = visible[index + 1];
                    return index > 0 && next !== undefined && directive(next) !== 'pagebreak' ? <View key={index} break/> : null;
                }
                if (name === 'positions') {
                    return index === firstPositions ? <Fragment key={index}>{positions}</Fragment> : null;
                }
                return <PdfBlock key={index} colors={colors} token={token}/>;
            })}
        </>
    );
}
