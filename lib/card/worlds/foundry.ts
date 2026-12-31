import { noise } from "../city";
import { mix } from "../palette";
import { box, circle, glow, n, path, polygon, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** Close to the metal. */
export const foundry: World = {
  label: "Foundry",
  about: "Chimneys, gears and a river of hot metal.",
  languages: ["C", "C++", "Zig", "Assembly", "Fortran", "CMake", "Makefile"],
  accent: "#ffb01f",
  view: 22,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#17191d",
          sky: ["#17191d", mix("#30343b", accent, 0.05), mix("#6b6660", accent, 0.24)],
          buildings: ["#0f1114", "#15181c"],
          windows: ["#25292f", mix("#5e5a54", accent, 0.36), mix("#ffc163", accent, 0.45), "#fff1cf"],
          far: "#545a64",
          near: "#30343b",
          ground: "#1d2025",
          trim: "#8a919c",
          spark: mix("#ff8a1f", accent, 0.45),
          tower: "#6d747e",
          sign: accent,
          star: mix("#ffcf8a", accent, 0.35),
        }
      : {
          card: "#ffffff",
          sky: ["#fafbfc", mix("#eff1f4", accent, 0.05), mix("#dcdcda", accent, 0.24)],
          buildings: ["#3b4049", "#474d57"],
          windows: ["#5b626d", mix("#99978f", accent, 0.36), mix("#ffd58c", accent, 0.4), "#fff9e8"],
          far: "#cfd4da",
          near: "#a7adb6",
          ground: "#5a616c",
          trim: "#c3c9d1",
          spark: mix("#ff8a1f", accent, 0.45),
          tower: "#7c848f",
          sign: accent,
          star: null,
        },
  roof({ x, width, windows }, top, i) {
    // A quiet week has nothing burning.
    if (i % 9 === 4 && windows.length) return box(x + width * 0.3, top - 11, 3, 11.2) + box(x + width * 0.22, top - 11, 4.2, 1.4);
    if (i % 3 === 0) return "";
    // Saw-tooth roofs, glass to the north.
    return `M${n(x)} ${n(top + 0.1)}v-3.6l${n(width / 2)} 3.6v-3.6l${n(width / 2)} 3.6z`;
  },
  behind({ look, seed, theme }) {
    const gear = (x: number, y: number, r: number, teeth: number) => {
      let d = "";
      for (let i = 0; i < teeth; i++) {
        const [a, b, c, e] = [0, 0.22, 0.38, 0.62].map((part) => ((i + part) / teeth) * Math.PI * 2);
        const at = (angle: number, radius: number) => `${n(x + Math.cos(angle) * radius)} ${n(y + Math.sin(angle) * radius)}`;
        d += `${i ? "L" : "M"}${at(a, r)}L${at(b, r * 1.17)}L${at(c, r * 1.17)}L${at(e, r)}`;
      }
      // The hole is drawn backwards so it stays open.
      return `${d}z${circle(x, y, r * 0.34)}`;
    };
    let stacks = "";
    let smoke = "";
    for (const [i, x] of [150, 262, 278, 376].entries()) {
      const top = 82 + noise(seed + i) * 14;
      stacks += polygon([x - 4, SCENE.base], [x - 2.6, top], [x + 2.6, top], [x + 4, SCENE.base]) + box(x - 3.6, top - 1.5, 7.2, 2.4);
      for (let p = 0; p < 4; p++) smoke += circle(x + 3 + p * 6, top - 5 - p * 4.4, 3 + p * 1.5);
    }
    return (
      glow("heat", 200, 170, 132, look.spark, theme === "dark" ? 0.5 : 0.4) +
      path(smoke, look.far, ' opacity=".45"') +
      `<g fill-rule="evenodd">${path(gear(92, 116, 27, 14), look.far)}${path(gear(329, 120, 34, 17), look.far)}${path(gear(48, 134, 17, 10), look.near)}</g>` +
      path(stacks, look.near)
    );
  },
  walls({ look, city, seed }) {
    let pipes = "";
    let puffs = "";
    city.forEach(({ x, width, height, windows }, i) => {
      const top = SCENE.base - height;
      if (i % 9 === 4 && windows.length) puffs += circle(x + width * 0.55, top - 14, 1.9) + circle(x + width * 0.9, top - 17.5, 2.6) + circle(x + width * 1.6, top - 21, 3.3);
      if (height > 30 && noise(seed + i) > 0.6) pipes += `M${n(x)} ${SCENE.base}V${n(top + 6)}`;
    });
    return path(puffs, look.trim, ' opacity=".3"') + stroke(pipes, look.trim, 0.9, ' opacity=".55"');
  },
  ground({ look, seed }) {
    // Metal runs through a channel, brightest in the middle.
    let sparks = "";
    for (let i = 0; i < 22; i++) sparks += box(noise(seed + i) * SCENE.width, SCENE.base - 1 + noise(seed + i + 4) * 4, 0.9, 0.9);
    let rivets = "";
    for (let x = 6; x < SCENE.width; x += 14) rivets += box(x, SCENE.base + 9.6, 1, 1);
    return (
      strip(look.ground) +
      `<rect y="${SCENE.base + 3}" width="${SCENE.width}" height="4.4" fill="${look.spark}"/>` +
      `<path stroke="#ffe7ae" stroke-width="1.4" d="M0 ${SCENE.base + 5.2}H${SCENE.width}" stroke-dasharray="38 5 14 7 60 4"/>` +
      path(sparks, "#ffd98a") + path(rivets, look.trim, ' opacity=".6"')
    );
  },
  tower({ look }) {
    // A crane, and the sign is what it's lifting.
    let brace = "";
    for (let y = 40; y < SCENE.base; y += 11) brace += `M${X - 5} ${y}L${X + 5} ${y + 11}M${X + 5} ${y}L${X - 5} ${y + 11}`;
    return (
      stroke(`M${X - 5} 30V${SCENE.base}M${X + 5} 30V${SCENE.base}`, look.tower, 1.8) +
      stroke(brace, look.tower, 0.8) +
      stroke(`M${X - 22} 30H${X + 22}M${X - 22} 30L${X} 15L${X + 22} 30M${X} 15V30`, look.tower, 1.6) +
      path(box(X - 22, 29, 8, 7), look.tower) +
      stroke(`M${X + 17} 31V64M${X - 17} 36V64`, look.tower, 0.8) +
      path(box(X - 5, 31, 10, 7), mix(look.tower, look.spark, 0.5)) +
      `<circle cx="${X}" cy="14" r="1.8" fill="${look.spark}"/>`
    );
  },
};
