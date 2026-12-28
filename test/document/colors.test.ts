import {describe, expect, it} from 'vitest';
import contrastColor from '@/document/contrastColor';
import mixColor from '@/document/mixColor';

describe('document colours', () => {
    it('picks a readable text colour', () => {
        expect(contrastColor('#0f6b5c')).toBe('#ffffff');
        expect(contrastColor('#fde68a')).toBe('#1c1c1c');
    });

    it('mixes with white', () => {
        expect(mixColor('#1c1c1c', 0.25)).toBe('#555555');
        expect(mixColor('#123456', 1)).toBe('#ffffff');
    });
});
