import { noise } from "../city";
import { mix, tint } from "../palette";
import { box, n, path, peaks, polygon, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** Clear, cold and very well lit. */
export const arctic: World = {
  label: "Northern lights",
  about: "Snow on every roof and an aurora over the mountains.",
  languages: ["TypeScript"],
  accent: "#3ddbb4",
  view: 0,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#0a1a33",
          sky: ["#0a1a33", mix("#12305a", accent, 0.06), mix("#2b5f8f", accent, 0.14)],
          buildings: ["#0a1730", "#0f1f3c"],
          windows: ["#1b3054", mix("#4d6488", accent, 0.2), mix("#ffd795", accent, 0.12), "#fff6dc"],
          far: "#2a4c7c",
          near: "#1d3a66",
          ground: "#b9d3ea",
          trim: "#e4f1fb",
          spark: tint(accent, 0.3, 0),
          tower: "#5f86b3",
          sign: accent,
          star: "#ffffff",
        }
      : {
          card: "#ffffff",
          sky: ["#f8fcff", mix("#e9f5fd", accent, 0.06), mix("#c4e2f5", accent, 0.16)],
          buildings: ["#2c4a74", "#365682"],
          windows: ["#48699a", mix("#8ba3c2", accent, 0.2), mix("#ffe1a8", accent, 0.08), "#fffaea"],
          far: "#cfe2f1",
          near: "#a9c8e0",
          ground: "#ffffff",
          trim: "#ffffff",
          spark: tint(accent, 0.3, 0),
          tower: "#6f94bd",
          sign: accent,
          star: null,
        },
  behind({ look, seed, theme }) {
    const far = peaks(seed, 142, 58, 62);
    const near = peaks(seed + 300, 152, 40, 44);
    const caps = (tops: { x: number; y: number }[], size: number) =>
      tops
        .map(({ x, y }) => `M${n(x)} ${n(y)}l${n(size * 0.75)} ${n(size)}l${n(-size * 0.4)} -2l${n(-size * 0.35)} 3l${n(-size * 0.4)} -3l${n(-size * 0.4)} 2z`)
        .join("");
    // Two curtains of light, brightest along the bottom edge.
    const curtain = (id: string, y: number, lift: number, color: string, opacity: number) =>
      `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity="0"/><stop offset=".45" stop-color="${color}" stop-opacity="${opacity * 0.22}"/><stop offset="1" stop-color="${color}" stop-opacity="${opacity}"/></linearGradient>` +
      `<path fill="url(#${id})" d="M-5 ${y}q60 -26 130 -6t140 -10t140 -4V${y - lift}H-5z"/>`;
    let rays = "";
    for (let i = 0; i < 26; i++) {
      const x = 6 + i * 15.5 + noise(seed + i + 500) * 8;
      rays += `M${n(x)} ${n(98 - Math.sin(x / 45 + 0.5) * 7)}v${n(-10 - noise(seed + i + 520) * 22)}`;
    }
    const strength = theme === "dark" ? 1 : 0.7;
    return (
      curtain("aurora", 104, 74, look.spark, 0.72 * strength) +
      stroke(rays, look.spark, 1.2, ` opacity="${0.16 * strength}"`) +
      curtain("aurora2", 88, 40, mix(look.spark, "#7a7dff", 0.65), 0.34 * strength) +
      path(far.d, look.far) +
      path(caps(far.tops, 9), mix(look.trim, look.far, 0.15)) +
      path(near.d, look.near) +
      path(caps(near.tops, 6), mix(look.trim, look.near, 0.2))
    );
  },
  walls({ look, city, seed }) {
    let snow = "";
    let ice = "";
    city.forEach(({ x, width, height }, i) => {
      const top = SCENE.base - height;
      const deep = 1.8 + noise(seed + i) * 1.2;
      snow += `M${n(x - 0.5)} ${n(top + 0.9)}v-1q0 ${n(-deep)} 1.8 ${n(-deep)}h${n(width - 2.6)}q1.8 0 1.8 ${n(deep)}v1z`;
      if (noise(seed + i + 20) > 0.5) ice += `M${n(x + 1.4)} ${n(top + 0.8)}l.6 2.2l.6 -2.2z`;
    });
    return path(snow + ice, look.trim);
  },
  ground({ look, seed, theme }) {
    const pine = theme === "dark" ? "#0c2338" : "#3f6d78";
    let trees = "";
    let caps = "";
    for (let i = 0; i < 11; i++) {
      const x = 6 + i * 37 + noise(seed + i) * 24;
      const h = 7 + noise(seed + i + 6) * 2;
      const y = SCENE.base + 9 + (i % 2);
      trees += polygon([x, y - h], [x + 3.4, y - h * 0.4], [x - 3.4, y - h * 0.4]) + polygon([x, y - h * 0.7], [x + 4.4, y], [x - 4.4, y]);
      caps += `M${n(x)} ${n(y - h)}l1.5 2.6h-3z`;
    }
    return (
      strip(look.ground) +
      `<path fill="${mix(look.ground, look.near, 0.25)}" d="M0 ${SCENE.base + 6}q50 -5 110 0t120 0t170 -1V${SCENE.height}H0z"/>` +
      path(trees, pine) + path(caps, look.trim)
    );
  },
  tower({ look }) {
    // An observatory, open to the sky.
    const dark = mix(look.tower, "#000000", 0.35);
    return (
      path(box(X - 9, 48, 18, 34) + box(X - 11, 81, 22, SCENE.base - 81), look.tower) +
      path(`M${X - 13} 46a13 13 0 0 1 26 0z`, mix(look.tower, "#ffffff", 0.35)) +
      path(polygon([X + 1, 33.5], [X + 6.5, 35.5], [X + 6, 46], [X + 1, 46]), dark) +
      stroke(`M${X + 3} 41L${X + 11} 27`, mix(look.tower, "#ffffff", 0.7), 2.4) +
      path(box(X - 14, 45.5, 28, 3), look.trim) +
      stroke(`M${X - 5} 84V${SCENE.base}M${X} 84V${SCENE.base}M${X + 5} 84V${SCENE.base}`, dark, 0.8, ' opacity=".6"') +
      path(`M${X - 9.5} 37.5q3 -4.6 8 -4.8l-1 2q-4 1 -5.4 4z`, look.trim)
    );
  },
};
