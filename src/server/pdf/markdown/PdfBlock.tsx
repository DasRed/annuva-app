import {StyleSheet, Text, View} from '@react-pdf/renderer';
import type {Token, Tokens} from 'marked';
import parseColumns from '@/markdown/parseColumns';
import type DocumentColors from '@/server/pdf/DocumentColors';
import keepWords from '@/server/pdf/markdown/keepWords';
import PdfInline from '@/server/pdf/markdown/PdfInline';
import PdfList from '@/server/pdf/markdown/PdfList';
import PdfSignatureLines from '@/server/pdf/markdown/PdfSignatureLines';
import PdfSteps from '@/server/pdf/markdown/PdfSteps';
import PdfTable from '@/server/pdf/markdown/PdfTable';
import printable from '@/server/pdf/markdown/printable';

// react-pdf derives the line height from the font size of the same style, so both belong together
const styles = StyleSheet.create({
    code:      {borderRadius: 3, fontFamily: 'Courier', fontSize: 8.5, lineHeight: 1.35, marginBottom: 8, padding: 7},
    paragraph: {fontSize: 10, lineHeight: 1.4, marginBottom: 7},
    quote:     {borderLeftWidth: 2, marginBottom: 8, paddingHorizontal: 4, paddingVertical: 5},
});

const headings = [
    {fontSize: 14, marginBottom: 6, marginTop: 12},
    {fontSize: 12.5, marginBottom: 6, marginTop: 10},
    {fontSize: 10, marginBottom: 5, marginTop: 5},
];

/**
 * One block of Markdown. Headings of the first two levels use the accent colour and stay with the
 * following text; a quote becomes a highlighted box.
 */
export default function PdfBlock({colors, plain = false, tight = false, token}: {
    colors: DocumentColors;
    /** Inside a highlighted box. */
    plain?: boolean;
    /** Inside a list item. */
    tight?: boolean;
    token: Token;
}) {
    const paragraph = tight ? {fontSize: 10, lineHeight: 1.4} : styles.paragraph;
    switch (token.type) {
        case 'blockquote':
            return (
                <View style={[styles.quote, {backgroundColor: colors.accentSoft, borderLeftColor: colors.accent}]}>
                    {(token.tokens ?? []).map((child, index) => <PdfBlock key={index} colors={colors} plain token={child}/>)}
                </View>
            );
        case 'code': {
            const language = (token.lang ?? '').trim().toLowerCase();
            if (language === 'steps') {
                return <PdfSteps colors={colors} steps={parseColumns(token.text)}/>;
            }
            if (language === 'signature') {
                return <PdfSignatureLines colors={colors} rows={parseColumns(token.text)}/>;
            }
            return <Text style={[styles.code, {backgroundColor: colors.accentSoft}]}>{printable(token.text)}</Text>;
        }
        case 'checkbox':
        case 'def':
        case 'directive':
        case 'space':
            return null;
        case 'heading': {
            const heading = headings[Math.min(token.depth, 3) - 1];
            return (
                <Text hyphenationCallback={keepWords} style={[{color: token.depth <= 2 ? colors.accent : colors.text, lineHeight: 1.2}, heading]} minPresenceAhead={45}>
                    <PdfInline bold colors={colors} tokens={token.tokens}/>
                </Text>
            );
        }
        case 'hr':
            return <View style={{borderBottomColor: colors.line, borderBottomWidth: 0.75, marginBottom: 10, marginTop: 3}}/>;
        case 'html':
            return token.raw.trim().startsWith('<!--') ? null : <Text style={paragraph}>{token.raw.trim()}</Text>;
        case 'list':
            return <PdfList colors={colors} list={token as Tokens.List}/>;
        case 'table':
            return <PdfTable colors={colors} plain={plain} table={token as Tokens.Table}/>;
        default:
            return (
                <Text hyphenationCallback={keepWords} style={plain ? {fontSize: 10, lineHeight: 1.4, paddingHorizontal: 6, paddingVertical: 2} : paragraph}>
                    <PdfInline colors={colors} tokens={(token as Tokens.Generic).tokens ?? [token]}/>
                </Text>
            );
    }
}
