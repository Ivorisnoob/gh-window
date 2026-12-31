import { mix } from "../palette";
import { box, path, polygon, stroke } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** The first world, and the one for every language without its own. */
export const night: World = {
  label: "City at night",
  about: "Towers, lit windows and a sky full of your stars.",
  languages: [],
  accent: "#f97316",
  view: 232,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#0f1527",
          sky: ["#0f1527", mix("#1a2140", accent, 0.16), mix("#1d2444", accent, 0.72)],
          buildings: ["#0a0f1e", "#0d1325"],
          windows: ["#151c33", mix("#4a4660", accent, 0.45), mix("#ffd08a", accent, 0.4), "#fff0cc"],
          far: "#1d2444",
          near: "#151b34",
          ground: "#0a0f1e",
          trim: mix("#ffd08a", accent, 0.4),
          spark: "#fff0cc",
          tower: mix("#2a3357", accent, 0.12),
          sign: accent,
          star: "#dfe6ff",
        }
      : {
          card: "#ffffff",
          sky: ["#f6f9fe", mix("#f6f9fe", accent, 0.14), mix("#ffffff", accent, 0.55)],
          buildings: ["#28314f", "#303a5c"],
          windows: ["#38436a", mix("#7f86a3", accent, 0.45), mix("#ffd9a0", accent, 0.35), "#fff3d6"],
          far: "#c9d2e6",
          near: "#a3aecb",
          ground: "#28314f",
          trim: mix("#ffd9a0", accent, 0.35),
          spark: "#fff3d6",
          tower: mix("#4a5680", accent, 0.1),
          sign: accent,
          star: null,
        },
  tower({ look }) {
    // Three steps and a mast, with the light catching its edges.
    const walls =
      box(X - 12, 80, 24, SCENE.base - 80) + box(X - 9, 46, 18, 36) + box(X - 6, 34, 12, 14) +
      polygon([X - 3, 34], [X, 24], [X + 3, 34]);
    return (
      stroke(`M${X} 25V13`, look.tower, 1.4) +
      path(walls, look.tower) +
      stroke(`M${X - 5} 50V80M${X} 38V80M${X + 5} 50V80M${X - 6} 84V${SCENE.base}M${X} 84V${SCENE.base}M${X + 6} 84V${SCENE.base}`, mix(look.tower, "#ffffff", 0.16), 0.8) +
      `<circle cx="${X}" cy="13" r="1.8" fill="${look.spark}"/>`
    );
  },
};
