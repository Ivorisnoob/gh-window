import { noise } from "../city";
import { mix } from "../palette";
import { box, glow, n, path, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

const SIGNS = ["#2ee6ff", "#ff4fa3", "#b7ff4a", "#ffd23f"];

/** A wet, crowded city where every wall is for rent. */
export const neon: World = {
  label: "Neon district",
  about: "Rain, wires and signs on every wall.",
  languages: ["Kotlin"],
  accent: "#c04dff",
  view: 8,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#140d2a",
          sky: ["#140d2a", mix("#2a1556", accent, 0.16), mix("#5a1f7a", accent, 0.55)],
          buildings: ["#0d0820", "#130c2b"],
          windows: ["#1f153f", mix("#4c3d7c", accent, 0.45), mix("#ff9ad2", accent, 0.3), "#fdf0ff"],
          far: mix("#3a1a68", accent, 0.22),
          near: mix("#251048", accent, 0.14),
          ground: "#0f0924",
          trim: "#2ee6ff",
          spark: "#ff4fa3",
          tower: "#7446c4",
          sign: "#ff4fa3",
          star: "#e5d6ff",
        }
      : {
          card: "#ffffff",
          sky: ["#fbf7ff", mix("#f7f0ff", accent, 0.12), mix("#ffe3f3", accent, 0.42)],
          buildings: ["#34265c", "#3e2e6b"],
          windows: ["#4a3a7a", mix("#8a7bb0", accent, 0.4), mix("#ffc4e2", accent, 0.25), "#fff4fb"],
          far: mix("#e2d0fa", accent, 0.16),
          near: mix("#c3a9ea", accent, 0.2),
          ground: "#2b1f4f",
          trim: "#2ee6ff",
          spark: "#ff4fa3",
          tower: "#7a57bd",
          sign: "#ff4fa3",
          star: null,
        },
  roof(building, top, i) {
    const { x, width } = building;
    if (i % 5 === 1) {
      // An aerial, with its bars all on one side.
      const mast = x + width * 0.3;
      return box(mast, top - 6, 0.7, 6.1) + box(mast, top - 6, 3.6, 0.6) + box(mast, top - 4.6, 2.8, 0.6) + box(mast, top - 3.2, 2, 0.6);
    }
    if (i % 5 === 3) return box(x + 1.4, top - 2.6, width - 3.4, 2.7);
    return "";
  },
  behind({ look, seed, theme }) {
    // Low and far off, so nobody takes them for weeks of the year.
    let far = "";
    let near = "";
    for (let i = 0; i < 24; i++) {
      const height = 18 + noise(seed + i) * 26;
      far += box(i * 17 - 3, SCENE.base - height, 17.5, height);
    }
    for (let i = 0; i < 16; i++) {
      const height = 10 + noise(seed + i + 40) * 20;
      near += box(i * 26 - 6, SCENE.base - height, 15, height);
    }
    return glow("haze", 200, SCENE.base, 190, look.spark, theme === "dark" ? 0.28 : 0.12) + path(far, look.far) + path(near, look.near);
  },
  walls({ look, city, seed }) {
    // Signs hang off the taller buildings. The lit windows go on top of them.
    const plates = ["", "", "", ""];
    let writing = "";
    let wires = "";
    let last = -9;
    city.forEach((building, i) => {
      const top = SCENE.base - building.height;
      if (i - last < 5 || building.height < 34 || noise(seed + i) < 0.35) return;
      last = i;
      const height = 13 + noise(seed + i + 7) * 7;
      const x = building.x + building.width * 0.86;
      const y = top - 5;
      plates[Math.floor(noise(seed + i + 3) * 4)] += box(x, y, 4.2, height);
      for (let row = y + 2; row < y + height - 1.5; row += 3) {
        writing += `M${n(x + 1.1)} ${n(row)}h2`;
        if (noise(row + i) > 0.4) writing += `m-1 -.7v1.6`;
      }
    });
    for (let i = 0; i < 4; i++) {
      const from = 20 + i * 96 + noise(seed + i) * 20;
      const y = SCENE.base - 26 - noise(seed + i + 9) * 10;
      wires += `M${n(from)} ${n(y)}q36 11 72 ${n(noise(seed + i + 4) * 6 - 3)}`;
    }
    let rain = "";
    if (look.star) {
      for (let i = 0; i < 46; i++) {
        const y = 62 + noise(seed + i + 200) * 84;
        rain += `M${n(noise(seed + i + 100) * SCENE.width)} ${n(y)}l-1.6 6`;
      }
    }
    return (
      stroke(rain, "#cfe9ff", 0.5, ' opacity=".28"') +
      stroke(wires, mix(look.buildings[0], "#ffffff", 0.22), 0.6) +
      plates.map((d, i) => path(d, SIGNS[i], ' class="on w3"')).join("") +
      stroke(writing, look.buildings[0], 0.9)
    );
  },
  ground({ look, seed }) {
    // The street is wet, so the signs are in it twice.
    let puddles = "";
    for (let i = 0; i < 15; i++) {
      const x = 8 + i * 26 + noise(seed + i) * 14;
      puddles += `<path stroke="${SIGNS[i % 4]}" d="M${n(x)} ${SCENE.base + 3.5}h${n(4 + noise(seed + i + 5) * 9)}m-6 3h${n(3 + noise(seed + i + 6) * 5)}"/>`;
    }
    return (
      strip(look.ground) +
      `<g stroke-width="1" stroke-linecap="round" opacity=".55">${puddles}</g>`
    );
  },
  tower({ look }) {
    const legs = `M${X - 13} ${SCENE.base}L${X - 5} 60L${X} 20L${X + 5} 60L${X + 13} ${SCENE.base}`;
    let braces = "";
    for (let y = 40; y < SCENE.base - 10; y += 12) {
      const half = y < 60 ? ((y - 20) / 40) * 5 : 5 + ((y - 60) / 96) * 8;
      const next = y + 12 < 60 ? ((y - 8) / 40) * 5 : 5 + ((y - 48) / 96) * 8;
      braces += `M${n(X - half)} ${y}L${n(X + next)} ${y + 12}M${n(X + half)} ${y}L${n(X - next)} ${y + 12}`;
    }
    return (
      stroke(`M${X} 21V11`, look.tower, 1.2) +
      stroke(braces, look.tower, 0.9) +
      stroke(legs, look.tower, 2) +
      path(box(X - 8, 54, 16, 4) + box(X - 4, 36, 8, 3), look.tower) +
      `<circle cx="${X}" cy="11" r="1.8" fill="${look.spark}"/>`
    );
  },
};
