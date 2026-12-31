export type Theme = "dark" | "light";

export const DEFAULT_ACCENT = "#f97316";

export interface Palette {
  frame: string;
  bar: string;
  address: string;
  body: string;
  rule: string;
  text: string;
  muted: string;
  skyTop: string;
  skyMiddle: string;
  horizon: string;
  buildings: [string, string];
  /** Unlit, then the three brightnesses. */
  windows: [string, string, string, string];
  star: string | null;
}

/** The accent only colours the sky and the lights, so text stays readable with any of them. */
export function paletteFor(theme: Theme, accent: string): Palette {
  if (theme === "light") {
    return {
      frame: "#cfd6e4",
      bar: "#f1f4f9",
      address: "#ffffff",
      body: "#ffffff",
      rule: "#e3e8f1",
      text: "#161c30",
      muted: "#5a647d",
      skyTop: "#f6f9fe",
      skyMiddle: mix("#f6f9fe", accent, 0.14),
      horizon: mix("#ffffff", accent, 0.55),
      buildings: ["#28314f", "#303a5c"],
      windows: ["#38436a", mix("#7f86a3", accent, 0.45), mix("#ffd9a0", accent, 0.35), "#fff3d6"],
      star: null,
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
    skyTop: "#0f1527",
    skyMiddle: mix("#1a2140", accent, 0.16),
    horizon: mix("#1d2444", accent, 0.72),
    buildings: ["#0a0f1e", "#0d1325"],
    windows: ["#151c33", mix("#4a4660", accent, 0.45), mix("#ffd08a", accent, 0.4), "#fff0cc"],
    star: "#dfe6ff",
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

function channels(hex: string): number[] {
  return [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));
}
