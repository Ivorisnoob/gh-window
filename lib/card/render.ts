import type { GitHubStats } from "../github";
import { buildCity, hash, noise, type Building } from "./city";
import { languageColor } from "./languages";
import { DEFAULT_ACCENT, mix, paletteFor, type Palette, type Theme } from "./palette";
import { drawText, measure, round, truncate } from "./text";

/** The card is this wide in every variant. Its height follows what it shows. */
export const CARD_WIDTH = 400;

const RADIUS = 12;
const BAR_HEIGHT = 42;
const MARGIN = 20;
const INNER = CARD_WIDTH - MARGIN * 2;
const SCENE_HEIGHT = 142;
const SKYLINE_HEIGHT = 74;

const AVATAR = { x: 366, y: 10, size: 22 };

export const SECTIONS = ["repos", "stars", "followers", "streak", "langs"] as const;
export type Section = (typeof SECTIONS)[number];

export interface CardOptions {
  theme?: Theme;
  accent?: string | null;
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
  return SECTIONS.filter((section) => asked.includes(section));
}

export function renderCard(stats: GitHubStats, options: CardOptions = {}): Card {
  const palette = paletteFor(options.theme ?? "dark", options.accent ?? DEFAULT_ACCENT);
  const show = options.show?.length ? options.show : SECTIONS;
  const wants = (section: Section) => show.includes(section);

  const parts: string[] = [];
  let y = BAR_HEIGHT;

  if (wants("streak") && stats.streakAvailable) {
    parts.push(scene(stats, palette, y));
    y += SCENE_HEIGHT;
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
    parts.push(languages(stats, palette, top, options.theme ?? "dark"));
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
  options: Pick<CardOptions, "theme" | "accent"> = {}
): Card {
  const palette = paletteFor(options.theme ?? "dark", options.accent ?? DEFAULT_ACCENT);
  const height = BAR_HEIGHT + SCENE_HEIGHT;

  // The same city with the power out.
  const dark = Array.from({ length: 53 }, (_, week) =>
    Array.from({ length: 7 }, () => 1 + Math.floor(noise(week + hash(username)) * 9))
  );
  const city = buildCity(dark, CARD_WIDTH, SKYLINE_HEIGHT * 0.72).map((building) => ({
    ...building,
    windows: building.windows.map((pane) => ({ ...pane, level: 0 as const })),
  }));

  return frame({
    palette,
    height,
    username,
    label: `${title}. ${detail}`,
    body: [
      `<rect y="${BAR_HEIGHT}" width="${CARD_WIDTH}" height="${SCENE_HEIGHT}" fill="url(#sky)" opacity=".45"/>`,
      drawText(truncate(title, 17, "strong", INNER), {
        x: MARGIN, y: BAR_HEIGHT + 36, size: 17, style: "strong", fill: palette.text,
      }),
      drawText(truncate(detail, 12.5, "text", INNER), {
        x: MARGIN, y: BAR_HEIGHT + 56, size: 12.5, style: "text", fill: palette.muted,
      }),
      skyline(city, palette, height),
    ].join(""),
  });
}

function scene(stats: GitHubStats, palette: Palette, top: number): string {
  const { current, longest, totalThisYear } = stats.streak;
  const right = CARD_WIDTH - MARGIN;
  const ground = top + SCENE_HEIGHT;

  return [
    `<rect y="${top}" width="${CARD_WIDTH}" height="${SCENE_HEIGHT}" fill="url(#sky)"/>`,
    starfield(stats, palette, top),
    drawText(formatCount(totalThisYear), {
      x: MARGIN, y: top + 36, size: 23, style: "figure", fill: palette.text,
    }),
    drawText(`contribution${totalThisYear === 1 ? "" : "s"} in the last year`, {
      x: MARGIN, y: top + 55, size: 12.5, style: "text", fill: palette.muted,
    }),
    drawText(days(current), {
      x: right, y: top + 36, size: 23, style: "figure", fill: palette.text, align: "end",
    }),
    drawText(`current streak, best ${formatCount(longest)}`, {
      x: right, y: top + 55, size: 12.5, style: "text", fill: palette.muted, align: "end",
    }),
    skyline(buildCity(stats.weeks, CARD_WIDTH, SKYLINE_HEIGHT), palette, ground),
  ].join("");
}

function skyline(city: Building[], palette: Palette, ground: number): string {
  // One path per shade and per brightness keeps the file small.
  const walls = ["", ""];
  const lights: string[][] = palette.windows.map(() => ["", "", "", ""]);

  city.forEach((building, i) => {
    const top = ground - building.height;
    // Half a pixel of overlap hides the seam between neighbours.
    walls[building.shade] +=
      `M${round(building.x)} ${ground}V${round(top)}h${round(building.width + 0.5)}V${ground}z`;
    building.windows.forEach((pane, day) => {
      const group = Math.floor(noise(i * 7 + day) * 4);
      lights[pane.level][group] +=
        `M${round(pane.x)} ${round(ground - pane.top)}h${round(pane.width)}v${round(pane.height)}h-${round(pane.width)}z`;
    });
  });

  return [
    ...walls.map((d, i) => `<path fill="${palette.buildings[i]}" d="${d}"/>`),
    ...lights.map((groups, level) =>
      level === 0
        ? `<path fill="${palette.windows[0]}" d="${groups.join("")}"/>`
        : groups
            .map((d, i) => d && `<path class="on w${i}" fill="${palette.windows[level]}" d="${d}"/>`)
            .join("")
    ),
  ].join("");
}

/** More stars on GitHub, more stars in the sky, kept clear of the words. Night only. */
function starfield(stats: GitHubStats, palette: Palette, top: number): string {
  if (!palette.star) return "";
  const count = Math.min(90, Math.round(Math.log10(stats.stars + 1) * 18));
  const seed = hash(stats.username);
  let dots = "";
  for (let i = 0; i < count; i++) {
    const x = 8 + noise(seed + i * 3) * (CARD_WIDTH - 16);
    const y = top + 6 + noise(seed + i * 3 + 1) * 74;
    if (y > top + 14 && y < top + 62 && (x < 196 || x > 238)) continue;
    const size = noise(seed + i * 3 + 2);
    dots += `<circle cx="${round(x)}" cy="${round(y)}" r="${round(0.45 + size * 0.5)}" opacity="${round(0.25 + size * 0.5)}"/>`;
  }
  return `<g fill="${palette.star}">${dots}</g>`;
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

/** They start dim, not off, so a program that only draws the first frame still shows them. */
const LIGHTS_ON =
  "@media (prefers-reduced-motion:no-preference){.on{animation:on .5s ease-out backwards}" +
  ".w0{animation-delay:.2s}.w1{animation-delay:.45s}.w2{animation-delay:.7s}.w3{animation-delay:.95s}}" +
  "@keyframes on{from{opacity:.2}}";

interface Frame {
  palette: Palette;
  height: number;
  username: string;
  avatar?: string | null;
  label: string;
  body: string;
  animate?: boolean;
}

function frame({ palette, height, username, avatar, label, body, animate }: Frame): Card {
  const w = CARD_WIDTH;
  const svg = [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${height}" viewBox="0 0 ${w} ${height}" role="img" aria-label="${escapeXml(label)}">`,
    animate ? `<style>${LIGHTS_ON}</style>` : "",
    `<defs><clipPath id="window"><rect width="${w}" height="${height}" rx="${RADIUS}"/></clipPath>`,
    `<clipPath id="avatar"><circle cx="${AVATAR.x + AVATAR.size / 2}" cy="${AVATAR.y + AVATAR.size / 2}" r="${AVATAR.size / 2}"/></clipPath>`,
    `<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${palette.skyTop}"/><stop offset=".5" stop-color="${palette.skyMiddle}"/><stop offset=".85" stop-color="${palette.horizon}"/></linearGradient></defs>`,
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
