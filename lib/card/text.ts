import { GLYPHS, type GlyphStyle } from "./glyphs";

export type { GlyphStyle };

function glyph(style: GlyphStyle, char: string) {
  return GLYPHS[style][char] ?? GLYPHS[style]["?"];
}

/** Width of a line of text, in the same units as `size`. */
export function measure(text: string, size: number, style: GlyphStyle): number {
  let units = 0;
  for (const char of text) units += glyph(style, char)[0];
  return (units * size) / 1000;
}

/** Shortens text with an ellipsis until it fits `width`. */
export function truncate(
  text: string,
  size: number,
  style: GlyphStyle,
  width: number
): string {
  const ellipsis = measure("…", size, style);
  let used = 0;
  let cut = 0;
  for (const char of text) {
    used += measure(char, size, style);
    if (used > width) return `${text.slice(0, cut)}…`;
    // The longest part that still leaves room for the ellipsis.
    if (used + ellipsis <= width) cut += char.length;
  }
  return text;
}

interface DrawOptions {
  x: number;
  /** Baseline. */
  y: number;
  size: number;
  style: GlyphStyle;
  fill: string;
  align?: "start" | "middle" | "end";
  /** So the same outlines can be used again, for a glow. */
  id?: string;
}

/** Draws a line of text as outlines, so it looks the same everywhere. */
export function drawText(text: string, o: DrawOptions): string {
  const width = measure(text, o.size, o.style);
  const left =
    o.align === "end" ? o.x - width : o.align === "middle" ? o.x - width / 2 : o.x;
  const scale = o.size / 1000;

  let cursor = 0;
  let paths = "";
  for (const char of text) {
    const [advance, outline] = glyph(o.style, char);
    if (outline) {
      paths += `<path${cursor ? ` transform="translate(${cursor})"` : ""} d="${outline}"/>`;
    }
    cursor += advance;
  }
  const id = o.id ? ` id="${o.id}"` : "";
  return `<g${id} fill="${o.fill}" transform="translate(${round(left)} ${round(o.y)}) scale(${scale})">${paths}</g>`;
}

export function round(value: number): number {
  return Math.round(value * 100) / 100;
}
