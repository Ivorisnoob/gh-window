import { noise } from "../city";
import { mix } from "../palette";
import { box, circle, n, path, polygon, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** Domes on red ground, under two moons. */
export const mars: World = {
  label: "Red planet",
  about: "Domes on red dust, under two small moons.",
  languages: ["Rust"],
  accent: "#e8592b",
  view: 232,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#1d0f10",
          sky: ["#1d0f10", mix("#4a1d17", accent, 0.14), mix("#a3452a", accent, 0.45)],
          buildings: ["#170a0b", "#200f0f"],
          windows: ["#331a18", mix("#7a4536", accent, 0.4), mix("#ffc98f", accent, 0.3), "#fff1d8"],
          far: mix("#7d3423", accent, 0.18),
          near: mix("#54211a", accent, 0.12),
          ground: mix("#6b2c1e", accent, 0.12),
          trim: "#d9a184",
          spark: "#ffe2b8",
          tower: "#8d5a4b",
          sign: accent,
          star: "#ffe3d3",
        }
      : {
          card: "#ffffff",
          sky: ["#fff8f3", mix("#ffeee2", accent, 0.1), mix("#fbc9a6", accent, 0.32)],
          buildings: ["#5a2a22", "#67322a"],
          windows: ["#7a443a", mix("#b48876", accent, 0.35), mix("#ffd7a8", accent, 0.25), "#fff6e6"],
          far: mix("#f3c4a6", accent, 0.12),
          near: mix("#dd9270", accent, 0.2),
          ground: mix("#b5563a", accent, 0.2),
          trim: "#f0d3bf",
          spark: "#fff3da",
          tower: "#a4705f",
          sign: accent,
          star: null,
        },
  roof({ x, width }, top) {
    return `M${n(x)} ${n(top + 0.2)}a${n(width / 2)} ${n(width / 2.1)} 0 0 1 ${n(width)} 0z`;
  },
  behind({ look, seed, theme }) {
    // Flat-topped rock, the way wind leaves it.
    const mesa = (from: number, y: number, step: number) => {
      let d = `M-2 ${SCENE.base + 1}V${n(y)}`;
      let x = -2;
      for (let i = 0; x < SCENE.width; i++) {
        const top = y - 9 - noise(seed + from + i) * 30;
        const flat = step * (0.4 + noise(seed + from + i + 20) * 0.8);
        d += `L${n(x + 6)} ${n(y)}l${n((y - top) * 0.35)} ${n(top - y)}h${n(flat)}l${n((y - top) * 0.45)} ${n(y - top)}`;
        x += 6 + (y - top) * 0.8 + flat + 14;
      }
      return `${d}H${SCENE.width + 2}V${SCENE.base + 1}z`;
    };
    const moon = theme === "dark" ? mix(look.far, "#ffffff", 0.45) : mix(look.far, "#ffffff", 0.35);
    return (
      path(circle(338, 80, 10), moon) +
      path(circle(334.5, 77, 2.2) + circle(341, 84, 1.7) + circle(341.5, 77.5, 1), look.far, ' opacity=".7"') +
      path(circle(312, 70, 3.6), moon) +
      path(mesa(0, 134, 34), look.far) +
      path(mesa(60, 150, 22), look.near)
    );
  },
  walls({ look, city }) {
    // A rim where each dome meets its walls, and a shine on the glass.
    let rims = "";
    let shine = "";
    for (const { x, width, height } of city) {
      const top = SCENE.base - height;
      rims += box(x + 0.4, top, width - 0.8, 0.8);
      shine += `M${n(x + width * 0.24)} ${n(top - 1)}q.6 -1.6 2 -2`;
    }
    return path(rims, look.trim, ' opacity=".5"') + stroke(shine, look.trim, 0.6, ' opacity=".8"');
  },
  ground({ look, seed }) {
    const dune = mix(look.ground, "#ffffff", 0.1);
    const dark = mix(look.ground, "#000000", 0.35);
    const rock = Array.from({ length: 16 }, (_, i) => {
      const x = noise(seed + i + 70) * SCENE.width;
      return `M${n(x)} ${SCENE.base + 5 + (i % 3) * 2.4}h${n(3 + noise(seed + i) * 9)}`;
    }).join("");
    // Somebody's rover, parked.
    const rover =
      box(66, SCENE.base + 4.2, 15, 3) + box(69, SCENE.base + 1.6, 1, 3) + box(67, SCENE.base + 1, 5, 1.6) +
      circle(68, SCENE.base + 8.6, 1.9) + circle(73.5, SCENE.base + 8.6, 1.9) + circle(79, SCENE.base + 8.6, 1.9);
    return (
      strip(look.ground) +
      `<path fill="${dune}" d="M0 ${SCENE.base + 7}q60 -8 130 -1t140 -1t130 -1V${SCENE.height}H0z"/>` +
      stroke(rock, dark, 0.9, ' opacity=".6"') +
      path(rover, mix(look.trim, dark, 0.25))
    );
  },
  tower({ look }) {
    // The ship that brought everyone, still on its pad.
    const light = mix(look.tower, "#ffffff", 0.3);
    return (
      path(polygon([X - 10, 81], [X - 14, SCENE.base], [X - 11, SCENE.base], [X - 7, 81]) + polygon([X + 10, 81], [X + 14, SCENE.base], [X + 11, SCENE.base], [X + 7, 81]) + box(X - 4, 80, 8, SCENE.base - 80), look.tower) +
      stroke(`M${X - 10} 96H${X + 10}M${X - 11} 116H${X + 11}M${X - 12} 136H${X + 12}`, look.tower, 1.4) +
      path(`M${X} 14C${X + 9} 24 ${X + 9} 44 ${X + 7} 64H${X - 7}C${X - 9} 44 ${X - 9} 24 ${X} 14z`, light) +
      path(polygon([X - 7, 46], [X - 14, 64], [X - 7, 64]) + polygon([X + 7, 46], [X + 14, 64], [X + 7, 64]), look.tower) +
      path(`M${X} 14C${X + 9} 24 ${X + 9} 44 ${X + 7} 64H${X + 1}C${X + 4} 44 ${X + 4} 24 ${X} 14z`, look.tower, ' opacity=".55"') +
      `<circle cx="${X}" cy="35" r="3" fill="${look.spark}"/>`
    );
  },
};
