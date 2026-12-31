import { noise } from "../city";
import { mix } from "../palette";
import { box, path } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

const PIXEL = 4;
const snap = (value: number) => Math.round(value / PIXEL) * PIXEL;

/** Everything here was drawn with very large pixels. */
export const arcade: World = {
  label: "Arcade",
  about: "Blocky hills, square stars and a floor made of tiles.",
  languages: ["C#", "F#", "Lua", "Luau", "GDScript", "ShaderLab", "HLSL", "GLSL"],
  accent: "#4ee06f",
  view: 226,
  star: "square",
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#12123a",
          sky: ["#12123a", mix("#262a78", accent, 0.04), mix("#3f6fd0", accent, 0.16)],
          buildings: ["#0c0c2b", "#131338"],
          windows: ["#24245c", mix("#54589a", accent, 0.36), mix("#ffe46a", accent, 0.22), "#fffde0"],
          far: mix("#2f57a8", accent, 0.22),
          near: mix("#1f8a5a", accent, 0.28),
          ground: "#4a3a9c",
          trim: accent,
          spark: "#ffe14d",
          tower: "#a9b4e8",
          sign: "#ffe14d",
          star: "#ffffff",
        }
      : {
          card: "#ffffff",
          sky: ["#f6faff", mix("#e6f1ff", accent, 0.05), mix("#b5d6ff", accent, 0.12)],
          buildings: ["#33347a", "#3e408c"],
          windows: ["#5356a6", mix("#9094c6", accent, 0.3), mix("#fff0a0", accent, 0.14), "#fffff0"],
          far: mix("#b9dcf0", accent, 0.22),
          near: mix("#82d69b", accent, 0.3),
          ground: "#7c72d6",
          trim: accent,
          spark: "#ffd92e",
          tower: "#8c97d6",
          sign: "#ffe14d",
          star: null,
        },
  roof({ x, width }, top) {
    // Battlements.
    return box(x, top - 2.2, width * 0.3, 2.3) + box(x + width * 0.68, top - 2.2, width * 0.32, 2.3);
  },
  behind({ look, seed, theme }) {
    // The sky comes in bands, because there weren't enough colours to blend it.
    const [top, middle, horizon] = look.sky;
    let bands = "";
    for (let i = 0; i < 10; i++) {
      const color = i < 5 ? mix(top, middle, i / 5) : mix(middle, horizon, (i - 5) / 4);
      bands += `<rect y="${i * 16}" width="${SCENE.width}" height="17" fill="${color}"/>`;
    }
    const cloud = (x: number, y: number) =>
      box(x + 8, y, 16, 4) + box(x + 4, y + 4, 28, 4) + box(x, y + 8, 40, 4);
    const steps = (from: number, base: number, rise: number) => {
      let d = "";
      for (let x = 0; x < SCENE.width; x += PIXEL * 2) {
        const wave = Math.sin((x + seed) / 26 + from) * 0.5 + 0.5 + noise(seed + from + Math.floor(x / 40)) * 0.5;
        const top = snap(base - wave * rise);
        d += box(x, top, PIXEL * 2, SCENE.base - top + 1);
      }
      return d;
    };
    const cloudColor = theme === "dark" ? mix(horizon, "#ffffff", 0.3) : "#ffffff";
    // A square sun.
    const sun = box(312, 72, 24, 32) + box(308, 76, 32, 24);
    return (
      bands + path(sun, look.spark) +
      path(cloud(44, 72) + cloud(262, 92) + cloud(352, 68), cloudColor, ' opacity=".85"') +
      path(steps(0, 124, 24), look.far) + path(steps(3, 146, 22), look.near)
    );
  },
  walls({ look, city }) {
    let grass = "";
    city.forEach(({ x, width, height }, i) => {
      if (i % 4 === 2) grass += box(x, SCENE.base - height, width, 1.4);
    });
    return path(grass, look.trim);
  },
  ground({ look }) {
    const dark = mix(look.ground, "#000000", 0.35);
    const light = mix(look.ground, "#ffffff", 0.28);
    let gaps = box(0, SCENE.base + 7, SCENE.width, 1);
    let shine = "";
    for (let x = 0; x < SCENE.width; x += 8) {
      gaps += box(x, SCENE.base + 3, 1, 4) + box(x + 4, SCENE.base + 8, 1, 4);
      shine += box(x + 1, SCENE.base + 3, 6, 1);
    }
    return (
      `<rect y="${SCENE.base}" width="${SCENE.width}" height="12" fill="${look.ground}"/>` +
      path(gaps, dark) + path(shine, light) +
      `<rect y="${SCENE.base}" width="${SCENE.width}" height="3" fill="${look.trim}"/>`
    );
  },
  tower({ look }) {
    // The last level.
    const dark = mix(look.tower, "#12123a", 0.45);
    const keep =
      box(X - 9, 44, 18, 40) + box(X - 11, 38, 6, 8) + box(X - 3, 38, 6, 8) + box(X + 5, 38, 6, 8) +
      box(X - 13, 80, 26, SCENE.base - 80);
    let bricks = "";
    for (let y = 88, i = 0; y < SCENE.base; y += 8, i++) bricks += box(X - 13 + (i % 2) * 7, y, 7, 1) + box(X + 1 + (i % 2) * 5, y, 7, 1);
    return (
      path(keep, look.tower) + path(bricks + box(X - 2, 52, 4, 8), dark) +
      path(box(X - 1, 18, 2, 21), dark) + path(box(X + 1, 18, 9, 3) + box(X + 1, 21, 6, 3), look.trim)
    );
  },
};
