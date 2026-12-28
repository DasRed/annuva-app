import {Text, View} from '@react-pdf/renderer';
import type DocumentColors from '@/server/pdf/DocumentColors';
import printable from '@/server/pdf/markdown/printable';

/**
 * Lines to sign on with a caption below (code block "signature"); the first one is narrower.
 */
export default function PdfSignatureLines({colors, rows}: { colors: DocumentColors; rows: string[][] }) {
    return (
        <>
            {rows.map((captions, position) => (
                <View key={position} style={{flexDirection: 'row', gap: 28, marginBottom: 8, marginTop: 40}} wrap={false}>
                    {captions.map((caption, index) => (
                        <View key={index} style={{borderTopColor: colors.text, borderTopWidth: 0.75, flexBasis: 0, flexGrow: index === 0 && captions.length > 1 ? 1 : 1.6, paddingTop: 4}}>
                            <Text style={{color: colors.muted, fontSize: 8.5}}>{printable(caption)}</Text>
                        </View>
                    ))}
                </View>
            ))}
        </>
    );
}
