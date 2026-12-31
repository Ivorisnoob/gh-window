import { noise } from "../city";
import { mix } from "../palette";
import { circle, glow, n, path, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** Dark roast, grown on the slopes. */
export const island: World = {
  label: "Volcano island",
  about: "Swept roofs, green terraces and a volcano having its morning coffee.",
  languages: ["Java", "Groovy", "Scala", "Clojure"],
  accent: "#e0a15a",
  view: 232,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#1d1512",
          sky: ["#1d1512", mix("#4b3226", accent, 0.07), mix("#b07a4c", accent, 0.42)],
          buildings: ["#160e0a", "#1e1410"],
          windows: ["#33241c", mix("#76583f", accent, 0.36), mix("#ffd595", accent, 0.3), "#fff5dd"],
          far: mix("#74503a", accent, 0.1),
          near: "#3c261b",
          ground: "#2f4a2c",
          trim: "#a8512f",
          spark: "#ff8b4a",
          tower: "#8a5a3a",
          sign: accent,
          star: "#ffeed6",
        }
      : {
          card: "#ffffff",
          sky: ["#fffbf5", mix("#fbf1e3", accent, 0.07), mix("#f2d8b4", accent, 0.26)],
          buildings: ["#4a3428", "#573e30"],
          windows: ["#6d5142", mix("#ad9079", accent, 0.3), mix("#ffe0ab", accent, 0.2), "#fffaec"],
          far: mix("#dcc2a4", accent, 0.1),
          near: mix("#b79f7a", accent, 0.08),
          ground: "#6f9a52",
          trim: "#c2623b",
          spark: "#ff7a3d",
          tower: "#a06f4a",
          sign: accent,
          star: null,
        },
  behind({ look, theme }) {
    const cone = `M176 157C246 142 276 110 294 78Q299 74 306 77T322 76Q330 73 335 78C353 110 380 136 424 146V157z`;
    const steam = [
      [318, 71, 5], [326, 68, 6.5], [338, 67, 7], [350, 68, 5.5], [360, 69, 4],
    ].map(([x, y, r]) => circle(x, y, r)).join("");
    return (
      glow("crater", 314, 82, 25, look.spark, theme === "dark" ? 0.6 : 0.45) +
      path(steam, mix(look.sky[2], "#ffffff", theme === "dark" ? 0.22 : 0.6), ' opacity=".5"') +
      path(`M-2 157V128Q36 88 74 116T150 138T214 157z`, mix(look.far, look.sky[2], 0.35)) +
      path(cone, look.near) +
      path(`M296.5 77.5Q300 75 306 77T322 76Q329 74 332.5 77.5Q327 79.6 321 79.2T308 79.6T296.5 77.5z`, look.spark) +
      stroke(`M308 79q-5 12 0 20t-6 26M323 79q2 9 8 15`, look.spark, 1.8) +
      // Mist sits in the valley.
      path(`M-2 146q60 -10 120 0t140 -2t150 0v13H-2z`, look.sky[2], ' opacity=".5"')
    );
  },
  walls({ look, city }) {
    // Roofs that turn up at the corners.
    let roofs = "";
    let ridges = "";
    city.forEach(({ x, width, height }, i) => {
      const top = SCENE.base - height + 0.6;
      const mid = x + width / 2;
      const rise = i % 4 === 1 ? 6.4 : 4;
      roofs += `M${n(x - 1.1)} ${n(top - 1.3)}Q${n(mid - 1.6)} ${n(top - 0.8)} ${n(mid - 0.7)} ${n(top - rise)}h1.4Q${n(mid + 1.6)} ${n(top - 0.8)} ${n(x + width + 1.1)} ${n(top - 1.3)}L${n(x + width)} ${n(top + 0.5)}H${n(x)}z`;
      if (i % 4 === 1) ridges += `M${n(mid)} ${n(top - rise)}v-2.4`;
    });
    return stroke(ridges, look.trim, 0.8) + path(roofs, look.trim);
  },
  ground({ look, seed }) {
    // Terraces step down to the front, planted in rows.
    const light = mix(look.ground, "#d8f08a", 0.2);
    let rows = "";
    for (let i = 0; i < 58; i++) {
      const row = i % 3;
      rows += circle(noise(seed + i) * SCENE.width, SCENE.base + 3 + row * 3.4, 1.1 + row * 0.3);
    }
    return (
      strip(look.ground) +
      stroke(`M0 ${SCENE.base + 4.5}q100 -3 200 0t200 0M0 ${SCENE.base + 8}q90 2 200 0t200 0`, mix(look.ground, "#000000", 0.35), 0.8) +
      path(rows, light)
    );
  },
  tower({ look }) {
    // Five roofs, each smaller than the one below.
    const tier = (y: number, half: number) =>
      `M${n(X - half - 3)} ${y - 1.8}Q${n(X - half * 0.5)} ${y - 1} ${n(X - half * 0.45)} ${y - 6}h${n(half * 0.9)}Q${n(X + half * 0.5)} ${y - 1} ${n(X + half + 3)} ${y - 1.8}L${n(X + half)} ${y + 1}H${n(X - half)}z`;
    const wall = mix(look.tower, "#ffffff", 0.12);
    return (
      path(`M${X - 4} 26h8v40h-8zM${X - 7} 44h14v22h-14zM${X - 11} 81h22V${SCENE.base}h-22z`, wall) +
      stroke(`M${X} 26V13`, look.tower, 1.4) +
      path(tier(31, 7) + tier(45, 10) + tier(60, 13) + tier(100, 16) + tier(122, 18) + tier(144, 20), look.trim) +
      `<circle cx="${X}" cy="13" r="1.8" fill="${look.spark}"/>`
    );
  },
};
