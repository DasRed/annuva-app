import {Polygon, StyleSheet, Svg, Text, View} from '@react-pdf/renderer';
import {Fragment} from 'react';
import type DocumentColors from '@/server/pdf/DocumentColors';
import keepWords from '@/server/pdf/markdown/keepWords';
import printable from '@/server/pdf/markdown/printable';

const styles = StyleSheet.create({
    arrow: {alignItems: 'center', justifyContent: 'center', width: 14},
    box:   {borderRadius: 4, borderWidth: 0.75, flexBasis: 0, flexGrow: 1, paddingHorizontal: 4, paddingVertical: 7},
    row:   {flexDirection: 'row', marginBottom: 8, marginTop: 2},
    text:  {fontSize: 8, lineHeight: 1.35, marginTop: 4, textAlign: 'center'},
    title: {fontFamily: 'Helvetica-Bold', fontSize: 8.5, textAlign: 'center'},
});

/**
 * Process of up to six steps as boxes connected by arrows (code block "steps").
 */
export default function PdfSteps({colors, steps}: { colors: DocumentColors; steps: string[][] }) {
    const rows = Array.from({length: Math.ceil(steps.length / 6)}, (_, index) => steps.slice(index * 6, index * 6 + 6));
    return (
        <>
            {rows.map((row, position) => (
                <View key={position} style={styles.row} wrap={false}>
                    {row.map(([title, ...texts], index) => (
                        <Fragment key={index}>
                            {index > 0 ? <View style={styles.arrow}><Svg width={7} height={7} viewBox="0 0 7 7"><Polygon points="0,0 7,3.5 0,7" fill={colors.accent}/></Svg></View> : null}
                            <View style={[styles.box, {backgroundColor: colors.accentSoft, borderColor: colors.accent}]}>
                                <Text hyphenationCallback={keepWords} style={[styles.title, {color: colors.accent}]}>{printable(title)}</Text>
                                {texts.length > 0 ? <Text hyphenationCallback={keepWords} style={styles.text}>{printable(texts.join('\n'))}</Text> : null}
                            </View>
                        </Fragment>
                    ))}
                </View>
            ))}
        </>
    );
}
