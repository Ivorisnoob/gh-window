import { noise } from "../city";
import { mix } from "../palette";
import { box, circle, glow, n, path, polygon, stroke } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** The end of a warm day by the sea. */
export const coast: World = {
  label: "Coast",
  about: "Tiled roofs, palms and the last of the sun on the water.",
  languages: ["Swift", "Objective-C", "Objective-C++"],
  accent: "#ff7a6b",
  view: 232,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#101a33",
          sky: ["#101a33", mix("#33294f", accent, 0.12), mix("#e58a6f", accent, 0.45)],
          buildings: ["#0f1a30", "#15223b"],
          windows: ["#22304d", mix("#6a5c70", accent, 0.4), mix("#ffd9a0", accent, 0.25), "#fff5da"],
          far: mix("#8a5672", accent, 0.14),
          near: "#4a3a5e",
          ground: "#1c4a63",
          trim: "#b4553f",
          spark: "#ffd58c",
          tower: "#e9d5cf",
          sign: accent,
          star: "#ffe9dc",
        }
      : {
          card: "#ffffff",
          sky: ["#f5fbff", mix("#e3f4fd", accent, 0.08), mix("#ffd9c4", accent, 0.25)],
          buildings: ["#3a4a66", "#455775"],
          windows: ["#566a8a", mix("#99a3b4", accent, 0.3), mix("#ffe0ab", accent, 0.22), "#fffbec"],
          far: mix("#c5d9e6", accent, 0.08),
          near: mix("#9dbccb", accent, 0.06),
          ground: "#3fa3bd",
          trim: "#d9694b",
          spark: "#ffe3a3",
          tower: "#c9d3dc",
          sign: accent,
          star: null,
        },
  roof({ x, width }, top, i) {
    return i % 3 === 2 ? "" : `M${n(x)} ${n(top)}l${n(width / 2)} -3.4l${n(width / 2)} 3.4z`;
  },
  behind({ look, seed, theme }) {
    const headland =
      `M-2 ${SCENE.base}V100q30 -12 58 -2q34 6 52 26q26 10 40 ${SCENE.base - 124}z`;
    const palm = (x: number, height: number, lean: number) => {
      const top = SCENE.base - height;
      const crown = [[-15, 3], [-12, -5], [-5, -9], [5, -9], [12, -5], [15, 3]]
        .map(([dx, dy]) => `M${n(x + lean)} ${top}q${n(dx * 0.5)} ${n(dy - 5)} ${dx} ${dy + 3}q${n(-dx * 0.4)} ${n(-dy * 0.2 - 4)} ${-dx} ${-dy - 3}z`)
        .join("");
      return stroke(`M${x} ${SCENE.base}q${n(lean * 0.2)} ${n(-height * 0.5)} ${lean} ${-height}`, tree, 1.9) + path(crown, tree);
    };
    const tree = theme === "dark" ? "#241f3f" : "#4f8f82";
    const sun = theme === "dark" ? "#ffd9a8" : "#fff2cf";
    return (
      glow("sun", 312, 116, 62, sun, 0.5) +
      path(circle(312, 116, 23), sun) +
      // Thin cloud across it.
      stroke(`M286 108h34M300 117h44M276 126h40`, look.sky[2], 2.2, ' opacity=".75"') +
      path(headland, look.far) +
      stroke(
        Array.from({ length: 5 }, (_, i) => `M${n(noise(seed + i) * 70 + 252)} ${n(72 + i * 5)}h${n(18 + noise(seed + i + 8) * 26)}`).join(""),
        look.far, 1.6, ' opacity=".55"'
      ) +
      palm(22, 84, 9) + palm(50, 70, -7) + palm(380, 82, -10)
    );
  },
  walls({ look, city }) {
    // Tiles on the pitched roofs, awnings on some of the flat ones.
    let tiles = "";
    let shade = "";
    city.forEach(({ x, width, height }, i) => {
      const top = SCENE.base - height;
      if (i % 3 !== 2) tiles += `M${n(x - 0.4)} ${n(top + 0.4)}l${n(width / 2 + 0.4)} -3.9l${n(width / 2 + 0.4)} 3.9z`;
      else shade += box(x + 0.8, top - 1.6, width - 1.6, 1.6);
    });
    return path(tiles, look.trim) + path(shade, mix(look.trim, look.spark, 0.7));
  },
  ground({ look, seed, theme }) {
    let glints = "";
    for (let i = 0; i < 34; i++) {
      const x = noise(seed + i) * SCENE.width;
      glints += `M${n(x)} ${n(SCENE.base + 4.5 + (i % 4) * 2.2)}h${n(3 + noise(seed + i + 9) * 11)}`;
    }
    const boat =
      polygon([152, SCENE.base + 8], [167, SCENE.base + 8], [164, SCENE.base + 10.6], [155, SCENE.base + 10.6]) +
      polygon([160, SCENE.base + 0.6], [160, SCENE.base + 7], [153.6, SCENE.base + 7]) +
      polygon([161, SCENE.base + 2], [165.4, SCENE.base + 7], [161, SCENE.base + 7]);
    return (
      `<rect y="${SCENE.base}" width="${SCENE.width}" height="12" fill="${look.ground}"/>` +
      `<rect y="${SCENE.base}" width="${SCENE.width}" height="2.6" fill="${theme === "dark" ? "#c39a78" : "#f0d9b0"}"/>` +
      stroke(glints, mix(look.ground, look.spark, 0.6), 0.9, ' opacity=".7"') +
      stroke(`M299 ${SCENE.base + 5}h26M304 ${SCENE.base + 7.4}h17M308 ${SCENE.base + 9.8}h9`, look.spark, 1.2) +
      path(boat, "#fff4e6")
    );
  },
  tower({ look, theme }) {
    // A lighthouse. Its beam stays off in daylight.
    const beam =
      theme === "dark"
        ? path(polygon([X, 28], [-2, 4], [-2, 40]) + polygon([X, 28], [402, 6], [402, 42]), look.spark, ' opacity=".09"')
        : "";
    const red = look.trim;
    return (
      beam +
      path(polygon([X - 7, 36], [X + 7, 36], [X + 13, SCENE.base], [X - 13, SCENE.base]), look.tower) +
      path(polygon([X - 7.9, 50], [X + 7.9, 50], [X + 8.7, 64], [X - 8.7, 64]) + polygon([X - 10.4, 98], [X + 10.4, 98], [X + 11.6, 118], [X - 11.6, 118]) + polygon([X - 12.4, 138], [X + 12.4, 138], [X + 13, SCENE.base], [X - 13, SCENE.base]), red) +
      path(box(X - 9, 34, 18, 2.4), look.tower) +
      path(box(X - 4.5, 24, 9, 10), look.spark) +
      path(`M${X - 6} 24a6 6 0 0 1 12 0z` + box(X - 0.5, 14, 1, 5), red)
    );
  },
};
