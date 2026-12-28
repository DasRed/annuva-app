/**
 * Mixes a colour with white: 0 = the colour itself, 1 = white.
 */
export default function mixColor(color: string, white: number): string {
    return `#${[1, 3, 5].map((start) => {
        const value = Number.parseInt(color.slice(start, start + 2), 16);
        return Math.round(value + (255 - value) * white).toString(16).padStart(2, '0');
    }).join('')}`;
}
