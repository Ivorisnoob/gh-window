export type Theme = "dark" | "light";

/** The window around the scene: its bar, its words and its rules. */
export interface Palette {
  frame: string;
  bar: string;
  address: string;
  body: string;
  rule: string;
  text: string;
  muted: string;
}

export function paletteFor(theme: Theme): Palette {
  if (theme === "light") {
    return {
      frame: "#cfd6e4",
      bar: "#f1f4f9",
      address: "#ffffff",
      body: "#ffffff",
      rule: "#e3e8f1",
      text: "#161c30",
      muted: "#5a647d",
    };
  }
  return {
    frame: "#2c3553",
    bar: "#1a2138",
    address: "#0f1527",
    body: "#0f1527",
    rule: "#252d47",
    text: "#f2f4fb",
    muted: "#9aa4c0",
  };
}

/** Reads `?accent=`: 3 or 6 hex digits, with or without the #. */
export function parseAccent(value: string | null | undefined): string | null {
  const hex = (value ?? "").replace(/^#/, "").toLowerCase();
  if (/^[0-9a-f]{6}$/.test(hex)) return `#${hex}`;
  if (/^[0-9a-f]{3,4}$/.test(hex)) {
    return `#${[...hex.slice(0, 3)].map((digit) => digit + digit).join("")}`;
  }
  return null;
}

export function mix(from: string, to: string, amount: number): string {
  const a = channels(from);
  const b = channels(to);
  return `#${a
    .map((value, i) =>
      Math.round(value + (b[i] - value) * amount)
        .toString(16)
        .padStart(2, "0")
    )
    .join("")}`;
}

/** Lightens a colour until it glows on a dark sign, however dark it starts. */
export function tint(color: string, least: number, amount = 0.35): string {
  let result = mix(color, "#ffffff", amount);
  while (luminance(result) < least && amount < 1) {
    amount = Math.min(1, amount + 0.05);
    result = mix(color, "#ffffff", amount);
  }
  return result;
}

/** How bright a colour looks, from 0 to 1, the way contrast rules count it. */
export function luminance(color: string): number {
  const [r, g, b] = channels(color).map((value) => {
    const share = value / 255;
    return share <= 0.04045 ? share / 12.92 : ((share + 0.055) / 1.055) ** 2.4;
  });
  return r * 0.2126 + g * 0.7152 + b * 0.0722;
}

function channels(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}
