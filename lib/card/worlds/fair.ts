import { noise } from "../city";
import { mix } from "../palette";
import { box, circle, glow, n, path, polygon, stroke, strip } from "./draw";
import { LANDMARK_X as X, SCENE, type World } from "./world";

/** Open late, slightly loud, held together with string. */
export const fair: World = {
  label: "Fairground",
  about: "A big wheel, striped tents and strings of bulbs.",
  languages: [
    "JavaScript", "HTML", "CSS", "SCSS", "Less", "Sass", "Vue", "Svelte", "Astro", "MDX",
    "CoffeeScript", "EJS", "Handlebars", "Pug",
  ],
  accent: "#ffcf33",
  view: 232,
  look: (theme, accent) =>
    theme === "dark"
      ? {
          card: "#111a38",
          sky: ["#111a38", mix("#26305e", accent, 0.05), mix("#7a5a6a", accent, 0.42)],
          buildings: ["#0c142c", "#121c3a"],
          windows: ["#1e2a4e", mix("#6a6260", accent, 0.35), mix("#ffd97f", accent, 0.4), "#fff8df"],
          far: mix("#4a4a78", accent, 0.1),
          near: "#5563a8",
          ground: "#1a2347",
          trim: "#e5484d",
          spark: mix("#fff0b8", accent, 0.35),
          tower: "#f4ead2",
          sign: "#ff5a5f",
          star: "#e8ecff",
        }
      : {
          card: "#ffffff",
          sky: ["#f8fbff", mix("#eef5ff", accent, 0.08), mix("#ffeec4", accent, 0.28)],
          buildings: ["#33426f", "#3d4e80"],
          windows: ["#50629a", mix("#9aa0b4", accent, 0.35), mix("#ffe39c", accent, 0.3), "#fffbe8"],
          far: mix("#cdd6ef", accent, 0.08),
          near: "#8d9fd6",
          ground: "#5fae6e",
          trim: "#e5484d",
          spark: mix("#fff3c4", accent, 0.45),
          tower: "#e9dfc8",
          sign: "#ff5a5f",
          star: null,
        },
  behind({ look, seed }) {
    const wheel = { x: 324, y: 102, r: 38 };
    const cars = 12;
    let spokes = "";
    let cabins = "";
    const colors = [look.trim, look.spark, "#4cc3ff"];
    for (let i = 0; i < cars; i++) {
      const angle = (i / cars) * Math.PI * 2 + 0.13;
      const x = wheel.x + Math.cos(angle) * wheel.r;
      const y = wheel.y + Math.sin(angle) * wheel.r;
      spokes += `M${wheel.x} ${wheel.y}L${n(x)} ${n(y)}`;
      cabins += path(`M${n(x - 3)} ${n(y + 1)}h6v2q0 2.4 -3 2.4t-3 -2.4z`, colors[i % 3]);
    }
    // A coaster runs along the left, with one loop.
    const track = `M-4 118q22 -44 44 -2t34 4q10 -10 10 -22a13 13 0 1 0 -13 13q30 4 48 -16t42 22t40 34`;
    let posts = "";
    for (let x = 6; x < 190; x += 11) posts += `M${x} ${n(120 + noise(seed + x) * 8)}V${SCENE.base}`;
    return (
      glow("glow", wheel.x, wheel.y, 52, look.spark, 0.32) +
      stroke(posts, look.far, 0.8) +
      stroke(track, look.far, 3) + stroke(track, look.spark, 0.7, ' stroke-dasharray=".1 4"') +
      stroke(`M${wheel.x} ${wheel.y}l-20 52M${wheel.x} ${wheel.y}l20 52`, look.near, 3) +
      stroke(spokes, look.near, 0.9) +
      `<circle cx="${wheel.x}" cy="${wheel.y}" r="${wheel.r}" fill="none" stroke="${look.near}" stroke-width="2.4"/>` +
      `<circle cx="${wheel.x}" cy="${wheel.y}" r="${wheel.r}" fill="none" stroke="${look.spark}" stroke-width="1.5" stroke-linecap="round" stroke-dasharray=".1 4.6"/>` +
      `<circle cx="${wheel.x}" cy="${wheel.y}" r="${wheel.r * 0.55}" fill="none" stroke="${look.near}" stroke-width="1"/>` +
      cabins + path(circle(wheel.x, wheel.y, 3.4), look.trim)
    );
  },
  walls({ look, city, seed }) {
    // Tents on the roofs, and bulbs strung between the peaks.
    const cloth = [look.trim, "#4cc3ff", look.spark];
    const tents = ["", "", ""];
    let stripes = "";
    let flags = "";
    let wire = "";
    let last: { x: number; y: number } | null = null;
    city.forEach(({ x, width, height }, i) => {
      if (noise(seed + i) < 0.42) return;
      const top = SCENE.base - height;
      const peak = { x: x + width / 2, y: top - 5 };
      tents[i % 3] += `M${n(x - 0.3)} ${n(top + 0.8)}L${n(peak.x)} ${n(peak.y)}L${n(x + width + 0.3)} ${n(top + 0.8)}z`;
      stripes += `M${n(peak.x)} ${n(peak.y)}L${n(x + width * 0.36)} ${n(top + 0.8)}h${n(width * 0.28)}z`;
      flags += `M${n(peak.x)} ${n(peak.y)}v-3l2.6 1l-2.2 .9v1z`;
      if (last && peak.x - last.x < 40 && Math.abs(peak.y - last.y) < 22 && noise(seed + i + 80) > 0.25) {
        wire += `M${n(last.x)} ${n(last.y)}Q${n((last.x + peak.x) / 2)} ${n(Math.max(last.y, peak.y) + 5)} ${n(peak.x)} ${n(peak.y)}`;
      }
      last = peak;
    });
    return (
      stroke(wire, look.near, 0.5) + stroke(wire, look.spark, 1.5, ' stroke-dasharray=".1 3.6" class="on w3"') +
      tents.map((d, i) => path(d, cloth[i])).join("") + path(stripes, "#fff8ea") + path(flags, look.trim)
    );
  },
  ground({ look }) {
    // Stalls along the front, one striped awning after another.
    let red = "";
    let white = "";
    let people = "";
    for (let x = 0, i = 0; x < SCENE.width; x += 5, i++) {
      const scallop = `M${x} ${SCENE.base + 2}h5v3.4a2.5 2.2 0 0 1 -5 0z`;
      if (Math.floor(i / 9) % 3 === 2) continue;
      if (i % 2) white += scallop;
      else red += scallop;
    }
    for (const x of [98, 103, 237, 241, 247, 373]) people += circle(x, SCENE.base + 4.4, 1.3) + box(x - 1.2, SCENE.base + 5.6, 2.4, 6);
    return strip(look.ground) + path(red, look.trim) + path(white, "#fff8ea") + path(people, look.buildings[0]);
  },
  tower({ look }) {
    // A helter-skelter: a striped tower with a slide wrapped round it.
    const body = polygon([X - 6, 38], [X + 6, 38], [X + 14, SCENE.base], [X - 14, SCENE.base]);
    let bands = "";
    for (let y = 44; y < SCENE.base; y += 16) {
      const w = 6 + ((y - 38) / 118) * 8;
      bands += `M${n(X - w - 2)} ${y + 6}L${n(X + w + 2)} ${y}v5L${n(X - w - 2)} ${y + 11}z`;
    }
    return (
      path(body, look.tower) + path(bands, look.trim) +
      path(polygon([X - 9, 38], [X, 24], [X + 9, 38]), look.trim) +
      path(polygon([X - 3, 38], [X, 24], [X + 3, 38]), look.tower) +
      stroke(`M${X} 24V14`, look.tower, 1) + path(`M${X} 14l8 2.6l-8 2.8z`, look.spark)
    );
  },
};
