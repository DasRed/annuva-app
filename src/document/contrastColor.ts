const channel = (value: number) => (value <= 0.040_45 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);

/**
 * Readable text colour – white or near black – on the given background (WCAG contrast).
 */
export default function contrastColor(background: string): string {
    const [red, green, blue] = [1, 3, 5].map((start) => channel(Number.parseInt(background.slice(start, start + 2), 16) / 255));
    const luminance = 0.2126 * red + 0.7152 * green + 0.0722 * blue;
    return 1.05 / (luminance + 0.05) >= (luminance + 0.05) / 0.061 ? '#ffffff' : '#1c1c1c';
}
