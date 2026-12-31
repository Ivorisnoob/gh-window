import { noise } from "../city";
import { mix } from "../palette";
import { box, circle, glow, n, path, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** A city the trees are taking back. */
export const jungle: World = {
  label: "Jungle ruins",
  about: "Vines on the walls and trees on the roofs.",
  languages: ["Python", "Jupyter Notebook", "Cython"],
  accent: "#b6d94c",
  view: 0,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#0b1d1a",
          sky: ["#0b1d1a", mix("#0f3a30", accent, 0.1), mix("#2c7a4e", accent, 0.42)],
          buildings: ["#08150f", "#0c1c15"],
          windows: ["#15302a", mix("#4a6048", accent, 0.4), mix("#ffd97a", accent, 0.28), "#fff6cf"],
          far: mix("#1f5c45", accent, 0.08),
          near: "#12402f",
          ground: "#0d2a1c",
          trim: "#2f8a4f",
          spark: "#ffe27a",
          tower: "#3d6b52",
          sign: accent,
          star: "#f1ff9a",
        }
      : {
          card: "#ffffff",
          sky: ["#f7fcf6", mix("#e8f6e6", accent, 0.12), mix("#bfe6b8", accent, 0.32)],
          buildings: ["#1f4638", "#275244"],
          windows: ["#336152", mix("#84a184", accent, 0.35), mix("#ffe59a", accent, 0.2), "#fffbe3"],
          far: mix("#bfe3bf", accent, 0.12),
          near: mix("#86c290", accent, 0.1),
          ground: "#2c6b45",
          trim: "#4aa862",
          spark: "#ffef9f",
          tower: "#5d9076",
          sign: accent,
          star: null,
        },
  star: "round",
  behind({ look, seed, theme }) {
    const canopy = (from: number, y: number, size: number) => {
      let d = box(-2, y, SCENE.width + 4, SCENE.base - y + 1);
      for (let x = -6, i = 0; x < SCENE.width + 10; i++) {
        const r = size * (0.7 + noise(seed + from + i) * 0.7);
        d += circle(x, y + r * 0.3, r);
        x += r * 1.15;
      }
      return d;
    };
    // Trees that stand above the rest, on thin trunks.
    let giants = "";
    let trunks = "";
    for (const x of [44, 118, 330, 372]) {
      const top = 74 + noise(seed + x) * 14;
      giants += circle(x, top + 4, 11) + circle(x - 12, top + 8, 8) + circle(x + 12, top + 7, 9);
      trunks += `M${x} ${n(top + 8)}V${SCENE.base}`;
    }
    return (
      glow("sun", 300, 110, 56, theme === "dark" ? look.spark : "#ffffff", theme === "dark" ? 0.34 : 0.9) +
      path(canopy(0, 112, 12), look.far) +
      stroke(trunks, look.near, 2.4) +
      path(giants, look.near) +
      path(canopy(40, 132, 10), look.near)
    );
  },
  walls({ look, city, seed }) {
    const dark = mix(look.trim, look.buildings[0], 0.45);
    let back = "";
    let front = "";
    let vines = "";
    let leaves = "";
    city.forEach(({ x, width, height }, i) => {
      const top = SCENE.base - height;
      const bush = noise(seed + i);
      if (bush > 0.35) {
        const r = 1.8 + bush * 2.2;
        back += circle(x + width * 0.2, top - 0.4, r) + circle(x + width * 0.85, top - 0.2, r * 0.8);
        front += circle(x + width * (0.3 + bush * 0.3), top - r * 0.7, r * 0.85);
      }
      if (height > 26 && noise(seed + i + 30) > 0.45) {
        const length = height * (0.3 + noise(seed + i + 60) * 0.5);
        vines += `M${n(x)} ${n(top)}q-1 ${n(length / 2)} .3 ${n(length)}`;
        for (let y = 4; y < length; y += 5) leaves += circle(x + (y % 2 ? 0.9 : -0.9), top + y, 1);
      }
    });
    return path(back, dark) + path(front, look.trim) + stroke(vines, dark, 0.8) + path(leaves, look.trim);
  },
  ground({ look, seed }) {
    let ferns = "";
    for (let i = 0; i < 27; i++) {
      const x = i * 15.5 + noise(seed + i) * 9;
      const h = 5 + noise(seed + i + 12) * 4;
      const y = SCENE.base + 9;
      for (const lean of [-6, -3, 0, 3, 6]) {
        ferns += `M${n(x)} ${y}q${n(lean * 0.3)} ${n(-h)} ${n(lean)} ${n(-h + Math.abs(lean) * 0.6)}`;
      }
    }
    return strip(look.ground) + stroke(ferns, look.trim, 1.1);
  },
  tower({ look }) {
    // A stepped temple with a tree growing out of the top.
    const steps =
      box(X - 9, 52, 18, 13) + box(X - 14, 81, 28, 20) + box(X - 18, 100, 36, 20) + box(X - 22, 119, 44, SCENE.base - 119);
    const lines = `M${X - 14} 88h28M${X - 18} 107h36M${X - 22} 126h44M${X - 22} 138h44`;
    return (
      path(steps, look.tower) +
      stroke(lines, mix(look.tower, "#000000", 0.25), 0.8) +
      path(box(X - 3, 57, 6, 8), mix(look.tower, "#000000", 0.55)) +
      stroke(`M${X} 53q1 -10 -1 -18`, mix(look.tower, "#3b2a1a", 0.5), 2) +
      path(circle(X - 8, 34, 6) + circle(X + 7, 33, 7) + circle(X - 1, 27, 8), mix(look.trim, look.buildings[0], 0.3)) +
      path(circle(X - 4, 25, 5) + circle(X + 6, 30, 4), look.trim)
    );
  },
};
