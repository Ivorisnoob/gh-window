import { noise } from "../city";
import { mix } from "../palette";
import { glow, n, path, polygon, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** A city grown, not built, deep in a red cave. */
export const crystal: World = {
  label: "Crystal cave",
  about: "Red crystals, taller than the towers.",
  languages: ["Ruby", "Crystal", "Elixir"],
  accent: "#ff3b5c",
  view: 232,
  star: "sparkle",
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#220a18",
          sky: ["#220a18", mix("#47102c", accent, 0.08), mix("#8f1f45", accent, 0.36)],
          buildings: ["#19060f", "#230a17"],
          windows: ["#3c1426", mix("#7c3a50", accent, 0.36), mix("#ffb3b0", accent, 0.24), "#fff0ee"],
          far: mix("#6d1839", accent, 0.14),
          near: mix("#a32349", accent, 0.24),
          ground: "#3a0f22",
          trim: mix("#ff8fa5", accent, 0.3),
          spark: "#ffe3e6",
          tower: mix("#d9405f", accent, 0.4),
          sign: accent,
          star: "#ffd3da",
        }
      : {
          card: "#ffffff",
          sky: ["#fff8f9", mix("#ffeef1", accent, 0.07), mix("#ffc9d3", accent, 0.24)],
          buildings: ["#5f1f38", "#6e2843"],
          windows: ["#864058", mix("#bd8494", accent, 0.3), mix("#ffd2cd", accent, 0.16), "#fff8f5"],
          far: mix("#ffd0d9", accent, 0.1),
          near: mix("#f490a6", accent, 0.22),
          ground: "#8b3350",
          trim: mix("#ffc2cd", accent, 0.14),
          spark: "#ffffff",
          tower: mix("#ea6c86", accent, 0.3),
          sign: accent,
          star: null,
        },
  roof({ x, width }, top, i) {
    const peak = i % 2 ? 0.32 : 0.66;
    return `M${n(x)} ${n(top + 0.2)}l${n(width * peak)} -5.6l${n(width * (1 - peak))} 5.6z`;
  },
  behind({ look, seed }) {
    // Each crystal has a lit side and a dark one.
    const lit = mix(look.near, "#ffffff", 0.2);
    const shard = (x: number, base: number, length: number, width: number, lean: number) => {
      const tip: [number, number] = [x + lean, base - length];
      const shoulder = 0.82;
      const left: [number, number] = [x - width / 2 + lean * shoulder, base - length * shoulder];
      const right: [number, number] = [x + width / 2 + lean * shoulder, base - length * shoulder * 0.96];
      const middle: [number, number] = [x + width * 0.08 + lean * 0.76, base - length * 0.76];
      const foot: [number, number] = [x + width * 0.08, base];
      return (
        path(polygon([x - width / 2, base], left, tip, right, [x + width / 2, base]), look.near) +
        path(polygon([x - width / 2, base], left, tip, middle, foot), lit, ' opacity=".55"')
      );
    };
    let roof = "M-2 0";
    for (let x = -2, i = 0; x < SCENE.width; i++) {
      const width = 12 + noise(seed + i) * 18;
      // Shorter over the words.
      const drop = x > 186 && x < 238 ? 8 : 6 + noise(seed + i + 40) * 14;
      roof += `L${n(x + width / 2)} ${n(drop)}L${n(x + width)} 0`;
      x += width;
    }
    const cluster = (x: number, scale: number) =>
      shard(x - 15 * scale, 158, 58 * scale, 13 * scale, -17 * scale) +
      shard(x + 17 * scale, 158, 52 * scale, 12 * scale, 19 * scale) +
      shard(x, 158, 84 * scale, 18 * scale, 3 * scale);
    let distant = "";
    for (let i = 0; i < 17; i++) {
      const x = i * 25 + noise(seed + i + 70) * 12;
      const h = 34 + noise(seed + i + 90) * 34;
      const lean = noise(seed + i + 110) * 16 - 8;
      distant += polygon([x - 7, 157], [x - 5 + lean * 0.8, 157 - h * 0.8], [x + lean, 157 - h], [x + 6 + lean * 0.8, 157 - h * 0.78], [x + 7, 157]);
    }
    return (
      path(`${roof}z`, mix(look.sky[0], look.far, 0.35)) +
      path(distant, look.far) +
      glow("red", 92, 130, 74, look.trim, 0.35) + glow("red2", 326, 126, 84, look.trim, 0.4) +
      cluster(92, 0.88) + cluster(326, 1)
    );
  },
  walls({ look, city }) {
    let facets = "";
    city.forEach(({ x, width, height }, i) => {
      const top = SCENE.base - height;
      const peak = i % 2 ? 0.32 : 0.66;
      facets += `M${n(x)} ${n(top + 0.2)}l${n(width * peak)} -5.6v5.6z`;
    });
    return path(facets, look.trim, ' opacity=".75"');
  },
  ground({ look, seed }) {
    let gems = "";
    let faces = "";
    for (let i = 0; i < 26; i++) {
      const x = 4 + i * 15.6 + noise(seed + i) * 9;
      const h = 3.5 + noise(seed + i + 7) * 5.5;
      const y = SCENE.base + 10;
      gems += `M${n(x - 2.6)} ${y}l1 ${n(-h * 0.7)}l1.8 ${n(-h * 0.3)}l1.6 ${n(h * 0.35)}l.8 ${n(h * 0.65)}z`;
      faces += `M${n(x - 2.6)} ${y}l1 ${n(-h * 0.7)}l1.8 ${n(-h * 0.3)}l-.4 ${n(h)}z`;
    }
    return strip(look.ground) + path(gems, look.near) + path(faces, look.trim, ' opacity=".7"');
  },
  tower({ look }) {
    // The oldest crystal in the cave.
    const lit = mix(look.tower, "#ffffff", 0.42);
    const dark = mix(look.tower, "#000000", 0.28);
    return (
      path(polygon([X - 11, 156], [X - 11, 44], [X - 2, 14], [X + 11, 38], [X + 11, 156]), look.tower) +
      path(polygon([X - 11, 156], [X - 11, 44], [X - 2, 14], [X - 4, 48], [X - 4, 156]), lit) +
      path(polygon([X + 5, 156], [X + 5, 46], [X - 2, 14], [X + 11, 38], [X + 11, 156]), dark) +
      path(polygon([X - 20, 156], [X - 19, 112], [X - 15, 98], [X - 11, 110], [X - 10, 156]) + polygon([X + 10, 156], [X + 12, 106], [X + 16, 92], [X + 20, 104], [X + 20, 156]), dark) +
      stroke(`M${X - 8} 50v10`, "#ffffff", 1, ' opacity=".8"')
    );
  },
};
