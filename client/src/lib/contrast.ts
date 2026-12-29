import { DIE_COLOR, GLYPH_COLOR } from '@vct/shared';

/** WCAG contrast between two #rrggbb colors: 1 (the same) to 21 (black on white). */
export function contrast(a: string, b: string): number {
  const lum = (hex: string) => {
    const [r, g, bl] = [1, 3, 5].map((i) => {
      const c = parseInt(hex.slice(i, i + 2), 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl;
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
/** Glyphs need at least this against their die. */
export const GLYPH_CONTRAST = 3;

/** The color of a die's numbers: the one chosen, else black or white, whichever is easier to read on it. */
export const glyphOn = (color = DIE_COLOR, glyph?: string): string =>
  glyph ?? (contrast(color, GLYPH_COLOR) >= contrast(color, '#ffffff') ? GLYPH_COLOR : '#ffffff');
