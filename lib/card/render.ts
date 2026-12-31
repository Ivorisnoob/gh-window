import type { ContributionWeek, GitHubStats } from "../github";
import { buildCity, hash, noise, type Building } from "./city";
import { languageColor } from "./languages";
import { luminance, mix, paletteFor, tint, type Palette, type Theme } from "./palette";
import { drawText, measure, round, truncate } from "./text";
import {
  LANDMARK_X, POSTCARD, SCENE, world, worldFor, type Look, type World, type WorldName,
} from "./worlds";

/** The card is this wide in every variant. Its height follows what it shows. */
export const CARD_WIDTH = 400;

const RADIUS = 12;
const BAR_HEIGHT = 42;
const MARGIN = 20;
const INNER = CARD_WIDTH - MARGIN * 2;
/** The city at night by itself, with no landmark to make room for. */
const PLAIN = { width: CARD_WIDTH, height: 142, base: 142, skyline: 74 };

const AVATAR = { x: 366, y: 10, size: 22 };

export const SECTIONS = ["repos", "stars", "followers", "streak", "landmark", "langs"] as const;
export type Section = (typeof SECTIONS)[number];

export interface CardOptions {
  theme?: Theme;
  /** Null uses the world's own colour. */
  accent?: string | null;
  /** Null goes by the top language. */
  world?: WorldName | null;
  /** Sections to show. Empty means all of them. */
  show?: Section[];
  /** A data URI. The card has a letter in its place without one. */
  avatar?: string | null;
  /** The lights come on when the image loads. Off for previews that redraw a lot. */
  animate?: boolean;
}

export interface Card {
  svg: string;
  width: number;
  height: number;
  /** Where the avatar sits, for the PNG, which has to place it separately. */
  avatar: typeof AVATAR;
}

/** Reads `?show=`. Names it doesn't know are ignored, and an empty result shows everything. */
export function parseShow(value: string | null | undefined): Section[] {
  const asked = (value ?? "").split(",").map((key) => key.trim().toLowerCase());
  // A landmark needs a city to stand in.
  if (asked.includes("landmark")) asked.push("streak");
  return SECTIONS.filter((section) => asked.includes(section));
}

export function renderCard(stats: GitHubStats, options: CardOptions = {}): Card {
  const theme = options.theme ?? "dark";
  const home = world(options.world ?? worldFor(stats.languages[0]?.name));
  const look = home.look(theme, options.accent ?? home.accent);
  const palette = windowPalette(theme, look);
  const show = options.show?.length ? options.show : SECTIONS;
  const wants = (section: Section) => show.includes(section);

  const parts: string[] = [];
  let y = BAR_HEIGHT;

  if (wants("streak") && stats.streakAvailable) {
    const landmark = wants("landmark") ? stats.landmark : null;
    const drawn = scene(stats, { home, look, theme, palette, landmark, top: y });
    parts.push(drawn.svg);
    y += drawn.height;
  }

  const counts = [
    wants("repos") && { value: stats.repos, one: "repository", many: "repositories" },
    wants("stars") && { value: stats.stars, one: "star", many: "stars" },
    wants("followers") && { value: stats.followers, one: "follower", many: "followers" },
  ].filter((count) => count !== false);

  if (counts.length > 0) {
    const column = INNER / 3;
    counts.forEach((count, i) => {
      const x = MARGIN + column * i;
      parts.push(
        drawText(formatCount(count.value), {
          x, y: y + 38, size: 23, style: "figure", fill: palette.text,
        }),
        drawText(count.value === 1 ? count.one : count.many, {
          x, y: y + 57, size: 12.5, style: "text", fill: palette.muted,
        })
      );
    });
    y += 74;
  }

  if (wants("langs") && stats.languages.length > 0) {
    const top = counts.length > 0 ? y : y + 18;
    parts.push(languages(stats, palette, top, theme));
    y = top + 44;
  }

  if (y === BAR_HEIGHT) {
    parts.push(
      drawText("Nothing to show here yet.", {
        x: MARGIN, y: y + 32, size: 12.5, style: "text", fill: palette.muted,
      })
    );
    y += 52;
  }

  return frame({
    palette,
    sky: look.sky,
    height: y,
    username: stats.username,
    avatar: options.avatar,
    label: describe(stats, show),
    animate: options.animate ?? true,
    body: parts.join(""),
  });
}

/** The window with nothing to show: no such user, or GitHub isn't answering. */
export function renderNotice(
  username: string,
  title: string,
  detail: string,
  options: Pick<CardOptions, "theme" | "accent" | "world"> = {}
): Card {
  const theme = options.theme ?? "dark";
  const home = world(options.world ?? "night");
  const look = home.look(theme, options.accent ?? home.accent);
  const palette = windowPalette(theme, look);
  const height = BAR_HEIGHT + PLAIN.height;

  // The same city with the power out.
  const dark = Array.from({ length: 53 }, (_, week) =>
    Array.from({ length: 7 }, () => 1 + Math.floor(noise(week + hash(username)) * 9))
  );
  const city = buildCity(dark, CARD_WIDTH, PLAIN.skyline * 0.72).map((building) => ({
    ...building,
    windows: building.windows.map((pane) => ({ ...pane, level: 0 as const })),
  }));

  return frame({
    palette,
    sky: look.sky,
    height,
    username,
    label: `${title}. ${detail}`,
    body: [
      `<rect y="${BAR_HEIGHT}" width="${CARD_WIDTH}" height="${PLAIN.height}" fill="url(#sky)" opacity=".45"/>`,
      drawText(truncate(title, 17, "strong", INNER), {
        x: MARGIN, y: BAR_HEIGHT + 36, size: 17, style: "strong", fill: palette.text,
      }),
      drawText(truncate(detail, 12.5, "text", INNER), {
        x: MARGIN, y: BAR_HEIGHT + 56, size: 12.5, style: "text", fill: palette.muted,
      }),
      skyline(city, look, height, home),
      lights(city, look, height),
    ].join(""),
  });
}

interface SceneOptions {
  home: World;
  look: Look;
  theme: Theme;
  palette: Palette;
  landmark: GitHubStats["landmark"];
  top: number;
}

function scene(stats: GitHubStats, options: SceneOptions): { svg: string; height: number } {
  const { home, look, theme, palette, landmark, top } = options;
  const { current, longest, totalThisYear } = stats.streak;
  const right = CARD_WIDTH - MARGIN;
  // Backdrops and landmarks need headroom that a bare skyline doesn't.
  const size = home.behind || landmark ? SCENE : PLAIN;
  const city = buildCity(stats.weeks, CARD_WIDTH, size.skyline);
  const setting = { look, theme, city, seed: hash(stats.username) % 997 };
  // Art makes the sky busier than the plain city's, so its words are a step brighter.
  const quiet = theme === "dark" && home.behind ? mix(look.card, "#eef1ff", 0.76) : palette.muted;

  const svg = [
    `<clipPath id="scene"><rect width="${CARD_WIDTH}" height="${size.height}"/></clipPath>`,
    `<g transform="translate(0 ${top})" clip-path="url(#scene)">`,
    `<rect width="${CARD_WIDTH}" height="${size.height}" fill="url(#sky)"/>`,
    starfield(stats, look, home.star ?? "round"),
    home.behind?.(setting) ?? "",
    landmark ? home.tower(setting) : "",
    skyline(city, look, size.base, home),
    home.walls?.(setting) ?? "",
    lights(city, look, size.base),
    home.ground?.(setting) ?? (size.height > size.base ? road(look) : ""),
    landmark ? sign(landmark.name, look) : "",
    drawText(formatCount(totalThisYear), {
      x: MARGIN, y: 36, size: 23, style: "figure", fill: palette.text,
    }),
    drawText(`contribution${totalThisYear === 1 ? "" : "s"} in the last year`, {
      x: MARGIN, y: 55, size: 12.5, style: "text", fill: quiet,
    }),
    drawText(days(current), {
      x: right, y: 36, size: 23, style: "figure", fill: palette.text, align: "end",
    }),
    drawText(`current streak, best ${formatCount(longest)}`, {
      x: right, y: 55, size: 12.5, style: "text", fill: quiet, align: "end",
    }),
    `</g>`,
  ].join("");
  return { svg, height: size.height };
}

/**
 * A piece of a world without the words, for choosing between them. It takes any year,
 * so the builder can show each world with the person's own city in it.
 */
export function renderPostcard(
  name: WorldName,
  weeks: ContributionWeek[],
  theme: Theme = "dark"
): string {
  const home = world(name);
  const look = home.look(theme, home.accent);
  const { width, height } = POSTCARD;
  const top = SCENE.height - height;
  const city = buildCity(weeks, CARD_WIDTH, SCENE.skyline);
  const setting = { look, theme, city, seed: 7 };
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width * 2}" height="${height * 2}" viewBox="${home.view} ${top} ${width} ${height}">`,
    `<defs>${skyGradient(look.sky)}</defs>`,
    `<rect width="${CARD_WIDTH}" height="${SCENE.height}" fill="url(#sky)"/>`,
    home.behind?.(setting) ?? "",
    skyline(city, look, SCENE.base, home),
    home.walls?.(setting) ?? "",
    lights(city, look, SCENE.base),
    home.ground?.(setting) ?? road(look),
    `</svg>`,
  ].join("");
}

function skyGradient(sky: Look["sky"]): string {
  return `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${sky[0]}"/><stop offset=".5" stop-color="${sky[1]}"/><stop offset=".85" stop-color="${sky[2]}"/></linearGradient>`;
}

/** Under the city at night, when it makes room for a landmark. */
function road(look: Look): string {
  return (
    `<rect y="${SCENE.base}" width="${CARD_WIDTH}" height="${SCENE.height - SCENE.base}" fill="${look.ground}"/>` +
    `<path stroke="${look.trim}" stroke-opacity=".45" stroke-width="1" stroke-dasharray="7 9" d="M0 ${SCENE.base + 6.5}H${CARD_WIDTH}"/>`
  );
}

const SIGN = { y: 64, height: 18, size: 11.5 };
const PLATE = "#0b0d1a";

/** The most starred repository, up in lights. */
function sign(name: string, look: Look): string {
  const text = truncate(name, SIGN.size, "strong", 150);
  const star = 9;
  const width = Math.round(measure(text, SIGN.size, "strong") + star + 21);
  const left = Math.round(LANDMARK_X - width / 2);
  const middle = SIGN.y + SIGN.height / 2;
  const tube = tint(look.sign, 0.36);

  // A star with five points, the way signs draw them.
  const points = Array.from({ length: 10 }, (_, i) => {
    const radius = i % 2 ? 2 : 4.6;
    const angle = (i * Math.PI) / 5 - Math.PI / 2;
    return `${round(left + 8 + star / 2 + Math.cos(angle) * radius)} ${round(middle + 0.3 + Math.sin(angle) * radius)}`;
  });
  const letters = drawText(text, {
    x: left + 8 + star + 4, y: middle + 4.1, size: SIGN.size, style: "strong", fill: tube, id: "name",
  });
  const plate = `x="${left + 0.5}" y="${SIGN.y + 0.5}" width="${width - 1}" height="${SIGN.height - 1}" rx="4.5"`;

  return [
    `<g class="sign">`,
    // Light spilling off the tube, wider and fainter each time.
    [9, 5.5, 3].map((spread) => `<rect ${plate} fill="none" stroke="${look.sign}" stroke-width="${spread}" stroke-opacity=".16"/>`).join(""),
    `<rect ${plate} fill="${PLATE}" stroke="${look.sign}" stroke-width="1.3"/>`,
    // The glow is mixed, not see-through: the PNG renderer drops opacity here.
    `<use href="#name" stroke="${mix(PLATE, look.sign, 0.3)}" stroke-width="300" stroke-linejoin="round"/>`,
    `<path fill="${tube}" d="M${points.join("L")}z"/>`,
    letters,
    `</g>`,
  ].join("");
}

function skyline(city: Building[], look: Look, ground: number, home: World): string {
  const walls = ["", ""];
  city.forEach((building, i) => {
    const top = ground - building.height;
    // Half a pixel of overlap hides the seam between neighbours.
    walls[building.shade] +=
      `M${round(building.x)} ${ground}V${round(top)}h${round(building.width + 0.5)}V${ground}z` +
      (home.roof?.(building, top, i) ?? "");
  });
  return walls.map((d, i) => `<path fill="${look.buildings[i]}" d="${d}"/>`).join("");
}

function lights(city: Building[], look: Look, ground: number): string {
  // A dark accent mustn't hide a quiet day among the days off.
  const [off, quiet, ...busy] = look.windows;
  const colors = [off, tint(quiet, luminance(off) * 1.4 + 0.02, 0), ...busy];

  // One path per brightness and moment keeps the file small.
  const panes: string[][] = look.windows.map(() => ["", "", "", ""]);
  city.forEach((building, i) =>
    building.windows.forEach((pane, day) => {
      const group = Math.floor(noise(i * 7 + day) * 4);
      panes[pane.level][group] +=
        `M${round(pane.x)} ${round(ground - pane.top)}h${round(pane.width)}v${round(pane.height)}h-${round(pane.width)}z`;
    })
  );
  return panes
    .map((groups, level) =>
      level === 0
        ? `<path fill="${off}" d="${groups.join("")}"/>`
        : groups
            .map((d, i) => d && `<path class="on w${i}" fill="${colors[level]}" d="${d}"/>`)
            .join("")
    )
    .join("");
}

/** More stars on GitHub, more stars in the sky, kept clear of the words. Night only. */
function starfield(stats: GitHubStats, look: Look, shape: NonNullable<World["star"]>): string {
  if (!look.star) return "";
  const count = Math.min(90, Math.round(Math.log10(stats.stars + 1) * 18));
  const seed = hash(stats.username);
  let dots = "";
  for (let i = 0; i < count; i++) {
    const x = 8 + noise(seed + i * 3) * (CARD_WIDTH - 16);
    const y = 6 + noise(seed + i * 3 + 1) * 74;
    if (y > 14 && y < 62 && (x < 196 || x > 238)) continue;
    const size = noise(seed + i * 3 + 2);
    const opacity = `opacity="${round(0.25 + size * 0.5)}"`;
    if (shape === "square") {
      const side = size > 0.6 ? 2 : 1;
      dots += `<path ${opacity} d="M${Math.round(x)} ${Math.round(y)}h${side}v${side}h-${side}z"/>`;
    } else if (shape === "sparkle") {
      const r = round(1.1 + size * 1.5);
      dots += `<path ${opacity} d="M${round(x)} ${round(y - r)}q0 ${r} ${r} ${r}q-${r} 0 -${r} ${r}q0 -${r} -${r} -${r}q${r} 0 ${r} -${r}z"/>`;
    } else if (shape === "bubble") {
      dots += `<circle ${opacity} cx="${round(x)}" cy="${round(y)}" r="${round(0.8 + size * 1.3)}" fill="none" stroke="${look.star}" stroke-width=".6"/>`;
    } else {
      dots += `<circle cx="${round(x)}" cy="${round(y)}" r="${round(0.45 + size * 0.5)}" ${opacity}/>`;
    }
  }
  return `<g fill="${look.star}">${dots}</g>`;
}

function languages(stats: GitHubStats, palette: Palette, y: number, theme: Theme): string {
  const size = 12;
  const total = stats.languages.reduce((sum, language) => sum + language.repos, 0);

  // Name as many as fit on one line, four at most.
  const named: { name: string; repos: number; x: number }[] = [];
  let x = MARGIN;
  for (const language of stats.languages.slice(0, 4)) {
    const name = truncate(language.name, size, "text", 150);
    const width = 13 + measure(name, size, "text");
    if (x + width > CARD_WIDTH - MARGIN) break;
    named.push({ name, repos: language.repos, x });
    x += width + 16;
  }

  const rest = total - named.reduce((sum, language) => sum + language.repos, 0);
  const segments = [
    ...named.map((language, i) => ({
      share: language.repos / total,
      fill: visible(languageColor(stats.languages[i].name), theme),
    })),
    ...(rest > 0 ? [{ share: rest / total, fill: palette.rule }] : []),
  ];

  const gap = 2;
  const room = INNER - gap * (segments.length - 1);
  let left = MARGIN;
  const bar = segments
    .map((segment) => {
      const width = room * segment.share;
      const rect = `<rect x="${round(left)}" y="${y}" width="${round(width)}" height="6" fill="${segment.fill}"/>`;
      left += width + gap;
      return rect;
    })
    .join("");

  return [
    `<clipPath id="bar"><rect x="${MARGIN}" y="${y}" width="${INNER}" height="6" rx="3"/></clipPath>`,
    `<g clip-path="url(#bar)">${bar}</g>`,
    ...named.map(
      (language, i) =>
        `<circle cx="${round(language.x + 4)}" cy="${y + 21.6}" r="4" fill="${segments[i].fill}"/>` +
        drawText(language.name, {
          x: language.x + 13, y: y + 26, size, style: "text", fill: palette.muted,
        })
    ),
  ].join("");
}

/** Some of GitHub's colours, like Lua's navy, disappear on a dark card. */
function visible(color: string, theme: Theme): string {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(color.slice(i, i + 2), 16));
  const brightness = r * 0.3 + g * 0.59 + b * 0.11;
  if (theme === "dark" && brightness < 100) return mix(color, "#ffffff", 0.35);
  if (theme === "light" && brightness > 205) return mix(color, "#000000", 0.12);
  return color;
}

/** The window takes its colours from the world, and stays white in the light theme. */
function windowPalette(theme: Theme, look: Look): Palette {
  const palette = paletteFor(theme);
  // The city at night came first, so the plain colours are already its own.
  if (theme === "light" || look.card === palette.body) return palette;
  const lift = (amount: number) => mix(look.card, "#dfe4ff", amount);
  return {
    ...palette,
    body: look.card, address: look.card,
    bar: lift(0.06), rule: lift(0.11), frame: lift(0.15), muted: lift(0.66),
  };
}

/** They start dim, not off, so a program that only draws the first frame still shows them. */
const LIGHTS_ON =
  "@media (prefers-reduced-motion:no-preference){.on{animation:on .5s ease-out backwards}" +
  ".w0{animation-delay:.2s}.w1{animation-delay:.45s}.w2{animation-delay:.7s}.w3{animation-delay:.95s}" +
  ".sign{animation:sign 1.1s linear .9s backwards}}" +
  "@keyframes on{from{opacity:.2}}" +
  // A neon tube catching: twice, then for good.
  "@keyframes sign{0%,20%,34%{opacity:.3}10%,27%{opacity:.9}45%,to{opacity:1}}";

interface Frame {
  palette: Palette;
  sky: Look["sky"];
  height: number;
  username: string;
  avatar?: string | null;
  label: string;
  body: string;
  animate?: boolean;
}

function frame({ palette, sky, height, username, avatar, label, body, animate }: Frame): Card {
  const w = CARD_WIDTH;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="0 0 ${w} ${height}" role="img" aria-label="${escapeXml(label)}">`,
    animate ? `<style>${LIGHTS_ON}</style>` : "",
    `<defs>${skyGradient(sky)}<clipPath id="window"><rect width="${w}" height="${height}" rx="${RADIUS}"/></clipPath>`,
    `<clipPath id="avatar"><circle cx="${AVATAR.x + AVATAR.size / 2}" cy="${AVATAR.y + AVATAR.size / 2}" r="${AVATAR.size / 2}"/></clipPath></defs>`,
    `<g clip-path="url(#window)"><rect width="${w}" height="${height}" fill="${palette.body}"/>`,
    body,
    `<rect width="${w}" height="${BAR_HEIGHT}" fill="${palette.bar}"/>`,
    `<rect y="${BAR_HEIGHT - 1}" width="${w}" height="1" fill="${palette.rule}"/>`,
    titleBar(palette, username, avatar),
    `</g>`,
    `<rect x=".5" y=".5" width="${w - 1}" height="${height - 1}" rx="${RADIUS - 0.5}" fill="none" stroke="${palette.frame}"/>`,
    `</svg>`,
  ].join("");

  return { svg, width: w, height, avatar: AVATAR };
}

function titleBar(palette: Palette, username: string, avatar?: string | null): string {
  const middle = BAR_HEIGHT / 2;
  const controls = ["#ff5f57", "#febc2e", "#28c840"]
    .map((fill, i) => `<circle cx="${21 + i * 17}" cy="${middle}" r="5" fill="${fill}"/>`)
    .join("");

  const field = { x: 78, width: 276 };
  const room = field.width - 28;
  // A long name pushes out "github.com/", then shrinks a little, before it gets cut.
  const fits =
    measure("github.com/", 12.5, "text") + measure(username, 12.5, "strong") <= room;
  const site = fits ? "github.com/" : "";
  const size = fits ? 12.5 : Math.max(11, Math.min(12.5, (room / measure(username, 1, "strong")) * 0.999));
  const name = truncate(username, size, "strong", room);
  const siteWidth = measure(site, size, "text");
  const start =
    field.x + (field.width - siteWidth - measure(name, size, "strong")) / 2;

  const picture = avatar
    ? `<image href="${avatar}" x="${AVATAR.x}" y="${AVATAR.y}" width="${AVATAR.size}" height="${AVATAR.size}" clip-path="url(#avatar)"/>` +
      // A white picture would have no edge on the light card.
      `<circle cx="${AVATAR.x + AVATAR.size / 2}" cy="${middle}" r="${AVATAR.size / 2}" fill="none" stroke="${palette.frame}"/>`
    : `<circle cx="${AVATAR.x + AVATAR.size / 2}" cy="${middle}" r="${AVATAR.size / 2}" fill="${palette.rule}"/>` +
      drawText(username.slice(0, 1).toUpperCase() || "?", {
        x: AVATAR.x + AVATAR.size / 2, y: middle + 4, size: 11, style: "strong", fill: palette.muted, align: "middle",
      });

  return [
    controls,
    `<rect x="${field.x + 0.5}" y="9.5" width="${field.width - 1}" height="23" rx="6.5" fill="${palette.address}" stroke="${palette.rule}"/>`,
    drawText(site, { x: start, y: middle + 4.5, size, style: "text", fill: palette.muted }),
    drawText(name, { x: start + siteWidth, y: middle + 4.5, size, style: "strong", fill: palette.text }),
    picture,
  ].join("");
}

/** 3,723 stays exact, 48,210 becomes 48.2k. */
export function formatCount(value: number): string {
  if (value < 10_000) return value.toLocaleString("en-US");
  const [amount, unit] = value < 999_500 ? [value / 1000, "k"] : [value / 1_000_000, "M"];
  const digits = amount < 99.95 ? 1 : 0;
  return `${amount.toFixed(digits).replace(/\.0$/, "")}${unit}`;
}

function days(count: number): string {
  return `${formatCount(count)} ${count === 1 ? "day" : "days"}`;
}

/** What someone who can't see the image hears. */
function describe(stats: GitHubStats, show: readonly Section[]): string {
  const parts = [
    show.includes("streak") && stats.streakAvailable
      ? `${stats.streak.totalThisYear} contributions in the last year, current streak ${days(stats.streak.current)}, best ${days(stats.streak.longest)}`
      : "",
    show.includes("landmark") && show.includes("streak") && stats.streakAvailable && stats.landmark
      ? `most starred repository ${stats.landmark.name}`
      : "",
    show.includes("repos") ? `${stats.repos} repositories` : "",
    show.includes("stars") ? `${stats.stars} stars` : "",
    show.includes("followers") ? `${stats.followers} followers` : "",
    show.includes("langs") && stats.languages.length
      ? `mostly ${stats.languages.slice(0, 4).map((language) => language.name).join(", ")}`
      : "",
  ].filter(Boolean);
  return `${stats.username} on GitHub: ${parts.join(", ")}`;
}

function escapeXml(text: string): string {
  return text
    // XML has no way to write these.
    .replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\ufffe\uffff]/g, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
