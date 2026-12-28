import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {describe, expect, it} from 'vitest';
import Markdown from '@/component/markdown/Markdown';
import parseMarkdown from '@/markdown/parseMarkdown';

const types = (source: string) => parseMarkdown(source).filter((token) => token.type !== 'space').map((token) => (token.type === 'directive' ? (token as { name?: string }).name : token.type));
const render = (source: string) => renderToStaticMarkup(createElement(Markdown, {source}));

describe('Markdown', () => {
    it('recognises page breaks and the place of the positions', () => {
        expect(types('Text\n\n\\pagebreak\n\n## Weiter')).toEqual(['paragraph', 'pagebreak', 'heading']);
        expect(types('Text\n\\newpage\nWeiter')).toEqual(['paragraph', 'pagebreak', 'paragraph']);
        expect(types('<!-- pagebreak -->\n\\positions')).toEqual(['pagebreak', 'positions']);
        expect(types('Kein \\pagebreak im Satz')).toEqual(['paragraph']);
    });

    it('formats notes and keeps line breaks', () => {
        expect(render('**Wichtig**\nZeile 2')).toContain('<strong>Wichtig</strong><br/>Zeile 2');
        expect(render('- a\n- b')).toMatch(/<ul.*<li.*a.*<li.*b/s);
        expect(render('| A | B |\n|---|--:|\n| 1 | 2 |')).toContain('<table');
    });

    it('never outputs HTML or unsafe links from the source', () => {
        const html = render('<script>alert(1)</script>\n\nText <img src=x onerror=alert(1)>\n\n[Klick](javascript:alert(1)) & &amp;');
        expect(html).not.toMatch(/<script|<img|href=/);
        expect(html).toContain('Klick &amp; &amp;');
    });
});
