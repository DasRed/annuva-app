import {StyleSheet, Text, View} from '@react-pdf/renderer';
import type {Tokens} from 'marked';
import contrastColor from '@/document/contrastColor';
import type DocumentColors from '@/server/pdf/DocumentColors';
import columnWidths from '@/server/pdf/markdown/columnWidths';
import keepWords from '@/server/pdf/markdown/keepWords';
import PdfInline from '@/server/pdf/markdown/PdfInline';

const styles = StyleSheet.create({
    cell:  {fontSize: 9, lineHeight: 1.35, paddingHorizontal: 6},
    row:   {borderBottomWidth: 0.75, flexDirection: 'row', paddingVertical: 5},
    table: {marginBottom: 8, marginTop: 2},
});

/**
 * Markdown table. The header is repeated on every page; an empty header row is left out. Inside a
 * box (`plain`) the rows have no lines.
 */
export default function PdfTable({colors, plain, table}: { colors: DocumentColors; plain: boolean; table: Tokens.Table }) {
    const widths = columnWidths(table, plain ? 475 : 495);
    const cell = (index: number, align: Tokens.TableCell['align']) => [styles.cell, {textAlign: align ?? 'left', width: `${widths[index]}%`}] as const;
    const background = colors.tableHeader ?? colors.accent;
    return (
        <View style={plain ? {} : styles.table}>
            {table.header.some((header) => header.text !== '') ? (
                <View style={{backgroundColor: background, color: contrastColor(background), flexDirection: 'row', paddingVertical: 5}} fixed minPresenceAhead={30}>
                    {table.header.map((header, index) => <Text key={index} hyphenationCallback={keepWords} style={[...cell(index, header.align)]}><PdfInline bold colors={colors} tokens={header.tokens}/></Text>)}
                </View>
            ) : null}
            {table.rows.map((row, position) => (
                <View key={position} style={plain ? {flexDirection: 'row', paddingVertical: 3.5} : [styles.row, {borderBottomColor: colors.line}]} wrap={false}>
                    {row.map((entry, index) => <Text key={index} hyphenationCallback={keepWords} style={[...cell(index, entry.align)]}><PdfInline colors={colors} tokens={entry.tokens}/></Text>)}
                </View>
            ))}
        </View>
    );
}
