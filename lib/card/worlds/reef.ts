import { noise } from "../city";
import { mix } from "../palette";
import { box, n, path, polygon, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** A long way down, and nobody minds. */
export const reef: World = {
  label: "Under the sea",
  about: "Glass domes, kelp and a whale going by.",
  languages: ["Go"],
  accent: "#1fc8e0",
  view: 44,
  star: "bubble",
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#04202e",
          sky: ["#04202e", mix("#06425a", accent, 0.1), mix("#0d7389", accent, 0.32)],
          buildings: ["#031825", "#052031"],
          windows: ["#0d3448", mix("#2f6f80", accent, 0.3), mix("#ffe08f", accent, 0.22), "#fdffe8"],
          far: mix("#0b566e", accent, 0.1),
          near: "#083f54",
          ground: "#0f4a52",
          trim: "#ff8f7a",
          spark: "#a9f3ff",
          tower: "#2b8fa3",
          sign: accent,
          star: "#c8f8ff",
        }
      : {
          card: "#ffffff",
          sky: ["#f3fcfe", mix("#ddf6fa", accent, 0.12), mix("#a3e4ee", accent, 0.36)],
          buildings: ["#0f5166", "#165e75"],
          windows: ["#25738a", mix("#6fb0bd", accent, 0.25), mix("#ffecae", accent, 0.15), "#fffff0"],
          far: mix("#aee3ec", accent, 0.14),
          near: mix("#6cc4d3", accent, 0.14),
          ground: "#e9d6a4",
          trim: "#ff7d68",
          spark: "#ffffff",
          tower: "#3a9db1",
          sign: accent,
          star: null,
        },
  roof({ x, width }, top) {
    return box(x + 0.6, top - 0.8, width - 1.2, 1);
  },
  behind({ look, seed, theme }) {
    const shafts = [40, 120, 262, 340]
      .map((x, i) => polygon([x, 0], [x + 20 + i * 4, 0], [x - 26 + i * 4, SCENE.base], [x - 74, SCENE.base]))
      .join("");
    // Kelp leans the same way, because the water does.
    let kelp = "";
    let blades = "";
    for (let i = 0; i < 16; i++) {
      const x = 6 + i * 26 + noise(seed + i) * 14;
      const top = 82 + noise(seed + i + 30) * 44;
      kelp += `M${n(x)} ${SCENE.base}q-5 ${n((top - SCENE.base) / 4)} 0 ${n((top - SCENE.base) / 2)}t2 ${n((top - SCENE.base) / 2)}`;
      for (let y = top + 6; y < SCENE.base - 14; y += 8) {
        const side = Math.round(y / 8) % 2 ? 1 : -1;
        blades += `M${n(x)} ${n(y)}q${side * 6} -1 ${side * 7} -6q${side * -5} 1 ${side * -7} 6z`;
      }
    }
    const whale =
      `M66 90c10 -16 44 -20 62 -6c6 4 10 5 15 1c2 -5 1 -9 -3 -13c7 1 10 4 11 8c3 -4 7 -5 12 -4c-3 6 -8 9 -15 11c-9 10 -24 17 -44 16c-20 -1 -35 -5 -38 -13z`;
    let fish = "";
    for (let i = 0; i < 9; i++) {
      const x = 296 + (i % 3) * 13 + noise(seed + i) * 6;
      const y = 76 + Math.floor(i / 3) * 9 + noise(seed + i + 9) * 4;
      fish += `M${n(x)} ${n(y)}q4 -3.4 8 0l3 -2v4l-3 -2q-4 3.4 -8 0z`;
    }
    return (
      path(shafts, "#ffffff", ` opacity="${theme === "dark" ? 0.045 : 0.35}"`) +
      path(whale, mix(look.far, look.spark, theme === "dark" ? 0.14 : 0.3)) +
      path("M96 95q8 12 20 12q-2 -8 -8 -13z", look.near) +
      `<circle cx="80" cy="88" r="1.2" fill="${look.spark}"/>` +
      path(fish, mix(look.trim, look.far, 0.25)) +
      stroke(kelp, look.near, 1.6) + path(blades, look.near)
    );
  },
  walls({ look, city }) {
    let glass = "";
    let shine = "";
    for (const { x, width, height } of city) {
      const top = SCENE.base - height;
      glass += `M${n(x + 0.5)} ${n(top - 0.6)}a${n(width / 2 - 0.5)} ${n(width / 1.7)} 0 0 1 ${n(width - 1)} 0z`;
      shine += `M${n(x + width * 0.28)} ${n(top - 1.8)}q.4 -1.6 1.7 -2.2`;
    }
    return (
      path(glass, mix(look.sky[2], look.spark, 0.25), ' opacity=".75"') +
      stroke(shine, "#ffffff", 0.6, ' opacity=".8"')
    );
  },
  ground({ look, seed }) {
    const coral = ["", "", ""];
    for (let i = 0; i < 19; i++) {
      const x = 4 + i * 21.5 + noise(seed + i) * 10;
      const y = SCENE.base + 8;
      const h = 5 + noise(seed + i + 5) * 4;
      coral[i % 3] += i % 4 === 1
        ? `M${n(x - 4)} ${y}q0 ${n(-h)} 4 ${n(-h)}t4 ${n(h)}`
        : `M${n(x)} ${y}v${n(-h)}M${n(x)} ${n(y - h * 0.4)}l3 ${n(-h * 0.5)}M${n(x)} ${n(y - h * 0.55)}l-3 ${n(-h * 0.4)}`;
    }
    return (
      strip(look.ground) +
      `<path fill="${mix(look.ground, "#ffffff", 0.12)}" d="M0 ${SCENE.base + 8}q70 -5 140 0t140 0t120 -1V${SCENE.height}H0z"/>` +
      coral.map((d, i) => stroke(d, [look.trim, "#ffc46b", "#d58bff"][i], 1.5)).join("")
    );
  },
  tower({ look }) {
    // A deep-sea station: a glass head on a tall neck.
    const light = mix(look.tower, "#ffffff", 0.35);
    return (
      path(box(X - 5, 48, 10, 34) + polygon([X - 9, 81], [X + 9, 81], [X + 14, SCENE.base], [X - 14, SCENE.base]), look.tower) +
      stroke(`M${X - 9.6} 92H${X + 9.6}M${X - 11} 112H${X + 11}M${X - 12.6} 134H${X + 12.6}`, light, 1.2) +
      `<ellipse cx="${X}" cy="36" rx="16" ry="13" fill="${mix(look.sky[1], look.spark, 0.28)}" stroke="${light}" stroke-width="1.6"/>` +
      path(`M${X - 15} 40a16 13 0 0 0 30 0z`, look.tower) +
      path(box(X - 9, 35, 4, 5) + box(X - 2, 35, 4, 5) + box(X + 5, 35, 4, 5), "#ffe9a6") +
      stroke(`M${X - 10} 30q3 -4.6 8 -5.4`, "#ffffff", 1, ' opacity=".7"') +
      stroke(`M${X} 23V15`, light, 1.2) + `<circle cx="${X}" cy="14" r="1.8" fill="${look.trim}"/>`
    );
  },
};
