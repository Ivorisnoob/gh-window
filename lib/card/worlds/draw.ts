import { noise } from "../city";
import { SCENE } from "./world";

const { width: W, base: BASE } = SCENE;

/** Coordinates to a tenth of a pixel, which keeps the file small. */
export function n(value: number): string {
  return String(Math.round(value * 10) / 10);
}

export function path(d: string, fill: string, more = ""): string {
  return d ? `<path fill="${fill}" d="${d}"${more}/>` : "";
}

export function stroke(d: string, color: string, width: number, more = ""): string {
  return d
    ? `<path fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" d="${d}"${more}/>`
    : "";
}

export function box(x: number, y: number, width: number, height: number): string {
  return `M${n(x)} ${n(y)}h${n(width)}v${n(height)}h${n(-width)}z`;
}

export function circle(x: number, y: number, r: number): string {
  return `M${n(x - r)} ${n(y)}a${n(r)} ${n(r)} 0 1 0 ${n(r * 2)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-r * 2)} 0z`;
}

export function polygon(...points: [number, number][]): string {
  return `M${points.map(([x, y]) => `${n(x)} ${n(y)}`).join("L")}z`;
}

/** Soft hills from edge to edge. `rise` is how far the tops go above `y`. */
export function hills(seed: number, y: number, rise: number, step: number): string {
  let d = `M-2 ${BASE + 1}V${n(y)}`;
  let left = -2;
  for (let i = 0; left < W + 2; i++) {
    const width = step * (0.7 + noise(seed + i) * 0.6);
    const height = rise * (0.35 + noise(seed + i + 50) * 0.65);
    d += `Q${n(left + width / 2)} ${n(y - height * 2)} ${n(left + width)} ${n(y)}`;
    left += width;
  }
  return `${d}V${BASE + 1}z`;
}

/** Straight-sided peaks from edge to edge, with their points for snow and the like. */
export function peaks(seed: number, y: number, rise: number, step: number) {
  const tops: { x: number; y: number }[] = [];
  let d = `M-10 ${BASE + 1}V${n(y)}`;
  let x = -10;
  for (let i = 0; x < W + 10; i++) {
    const width = step * (0.7 + noise(seed + i) * 0.6);
    const top = y - rise * (0.4 + noise(seed + i + 50) * 0.6);
    const lean = 0.4 + noise(seed + i + 90) * 0.2;
    tops.push({ x: x + width * lean, y: top });
    d += `L${n(x + width * lean)} ${n(top)}L${n(x + width)} ${n(y)}`;
    x += width;
  }
  return { d: `${d}V${BASE + 1}z`, tops };
}

/** A fading patch of light. The name keeps gradients apart within one card. */
export function glow(id: string, x: number, y: number, r: number, color: string, opacity: number): string {
  return (
    `<radialGradient id="${id}"><stop stop-color="${color}" stop-opacity="${opacity}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>` +
    `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="url(#${id})"/>`
  );
}

/** The strip of ground from the city's feet to the end of the scene. */
export function strip(color: string): string {
  return `<rect y="${BASE}" width="${W}" height="${SCENE.height - BASE}" fill="${color}"/>`;
}
