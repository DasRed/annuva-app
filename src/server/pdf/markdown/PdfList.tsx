import {StyleSheet, Text, View} from '@react-pdf/renderer';
import type {Tokens} from 'marked';
import type DocumentColors from '@/server/pdf/DocumentColors';
import PdfBlock from '@/server/pdf/markdown/PdfBlock';

const styles = StyleSheet.create({
    box:  {borderWidth: 0.75, height: 7.5, marginTop: 2, width: 7.5},
    item: {flexDirection: 'row', marginBottom: 3},
    list: {marginBottom: 5},
});

/**
 * Bullet, numbered or task list; lists can be nested.
 */
export default function PdfList({colors, list}: { colors: DocumentColors; list: Tokens.List }) {
    const start = Number(list.start) || 1;
    return (
        <View style={styles.list}>
            {list.items.map((item, index) => (
                <View key={index} style={styles.item}>
                    <View style={{width: list.ordered ? 17 : 12}} wrap={false}>
                        {item.task ? <View style={[styles.box, {backgroundColor: item.checked === true ? colors.accent : '#ffffff', borderColor: colors.accent}]}/> : <Text style={{fontSize: 10, lineHeight: 1.4}}>{list.ordered ? `${start + index}.` : '•'}</Text>}
                    </View>
                    <View style={{flex: 1}}>
                        {item.tokens.map((token, position) => <PdfBlock key={position} colors={colors} token={token} tight/>)}
                    </View>
                </View>
            ))}
        </View>
    );
}
