"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import type { Theme } from "@/lib/card/palette";
import { SECTIONS, renderCard, renderNotice, renderPostcard, type Section } from "@/lib/card/render";
import { WORLD_NAMES, world, worldFor, type WorldName } from "@/lib/card/worlds";
import { PLAIN_YEAR } from "@/lib/card/city";
import type { GitHubStats } from "@/lib/github";
import { cardPath } from "@/lib/site";
import AddressForm from "../components/AddressForm";
import CodeLine from "../components/CodeLine";

type ThemeChoice = Theme | "auto";

interface Props {
  username: string;
  /** Null when GitHub couldn't be reached. */
  stats: GitHubStats | null;
  avatar: string | null;
  baseUrl: string;
  initial: {
    theme: ThemeChoice;
    world: WorldName | null;
    accent: string | null;
    show: Section[];
  };
}

const THEMES: { value: ThemeChoice; label: string }[] = [
  { value: "dark", label: "Dark" },
  { value: "light", label: "Light" },
  { value: "auto", label: "Match the reader" },
];

const ACCENTS = [
  { value: "#f97316", label: "Orange" },
  { value: "#f43f5e", label: "Rose" },
  { value: "#ec4899", label: "Pink" },
  { value: "#8b5cf6", label: "Violet" },
  { value: "#0ea5e9", label: "Sky" },
  { value: "#10b981", label: "Emerald" },
  { value: "#84cc16", label: "Lime" },
  { value: "#f59e0b", label: "Amber" },
];

const SECTION_LABELS: Record<Section, string> = {
  streak: "City and streak",
  landmark: "Most starred repo",
  repos: "Repositories",
  stars: "Stars",
  followers: "Followers",
  langs: "Languages",
};
/** In the order they come on the card. */
const SECTION_ORDER: Section[] = ["streak", "landmark", "repos", "stars", "followers", "langs"];

const noChanges = () => () => {};
const BLANK = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg'/%3E";

const FORMATS = ["Markdown", "HTML", "Image link"] as const;
type Format = (typeof FORMATS)[number];

export default function Builder({ username, stats, avatar, baseUrl, initial }: Props) {
  const [theme, setTheme] = useState<ThemeChoice>(initial.theme);
  // Null follows the top language, and the world's own colour.
  const [chosen, setChosen] = useState<WorldName | null>(initial.world);
  const [accent, setAccent] = useState(initial.accent);
  const [show, setShow] = useState<Section[]>(
    initial.show.length ? initial.show : [...SECTIONS]
  );
  const [page, setPage] = useState<Theme>(initial.theme === "light" ? "light" : "dark");
  const [format, setFormat] = useState<Format>("Markdown");

  const cardTheme = theme === "auto" ? page : theme;
  const language = stats?.languages[0]?.name;
  const shown = chosen ?? worldFor(language);

  // Twelve cities are a lot of page to send, so the browser draws them itself.
  const drawn = useSyncExternalStore(noChanges, () => true, () => false);
  const postcards = useMemo(() => {
    if (!drawn) return WORLD_NAMES.map((name) => ({ name, src: BLANK }));
    const weeks = stats?.weeks.length ? stats.weeks : PLAIN_YEAR;
    return WORLD_NAMES.map((name) => ({
      name,
      src: `data:image/svg+xml,${encodeURIComponent(renderPostcard(name, weeks, cardTheme))}`,
    }));
  }, [drawn, stats, cardTheme]);

  // Drawn here instead of fetched, so it keeps up with a dragged colour.
  const card = useMemo(
    () =>
      stats
        ? renderCard(stats, { theme: cardTheme, world: chosen, accent, show, avatar, animate: false })
        : renderNotice(
            username,
            "GitHub isn't answering",
            "Your card will still work. Try this page again soon.",
            { theme: cardTheme, world: chosen, accent }
          ),
    [stats, avatar, username, cardTheme, chosen, accent, show]
  );

  // Keep the choices in the address, so the page can be shared or reloaded.
  useEffect(() => {
    const timeout = window.setTimeout(() => {
      const query = cardPath(username, {
        theme: theme === "light" ? "light" : "dark",
        world: chosen,
        accent,
        show,
      });
      const options = new URLSearchParams(query.split("?")[1] ?? "");
      if (theme === "auto") options.set("theme", "auto");
      const search = decodeURIComponent(options.toString());
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${search ? `?${search}` : ""}`
      );
    }, 200);
    return () => window.clearTimeout(timeout);
  }, [username, theme, chosen, accent, show]);

  function toggle(section: Section) {
    setShow((current) => {
      const next = new Set(current);
      if (!next.delete(section)) next.add(section);
      // The landmark stands in the city, so they come and go together.
      if (section === "landmark" && next.has("landmark")) next.add("streak");
      if (section === "streak" && !next.has("streak")) next.delete("landmark");
      return SECTIONS.filter((key) => next.has(key));
    });
  }

  const link = (t: Theme) => `${baseUrl}${cardPath(username, { theme: t, world: chosen, accent, show })}`;
  const code = embedCode(format, username, theme, link);

  return (
    <main className="builder">
      <div className="builder-stage">
        <div className={`readme readme-${page}`}>
          <div className="readme-bar">
            <span>README.md</span>
            <fieldset className="page-switch">
              <legend className="visually-hidden">Preview on a</legend>
              {(["dark", "light"] as const).map((value) => (
                <label key={value}>
                  <input
                    type="radio"
                    name="page"
                    checked={page === value}
                    onChange={() => setPage(value)}
                  />
                  <span>{value === "dark" ? "Dark page" : "Light page"}</span>
                </label>
              ))}
            </fieldset>
          </div>
          <div className="readme-body">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`data:image/svg+xml,${encodeURIComponent(card.svg)}`}
              alt={`Preview of the card for ${username}`}
              width={card.width}
              height={card.height}
            />
          </div>
        </div>
        {stats && !stats.streakAvailable && show.includes("streak") && (
          <p className="builder-note">
            {stats.incomplete
              ? "GitHub didn't send the contribution calendar this time, so the city is missing. It comes back by itself in a few minutes."
              : "There's no contribution calendar for this account, so the card leaves the city out."}
          </p>
        )}
      </div>

      <div className="builder-controls">
        <h1>{stats?.name ?? username}</h1>

        <fieldset>
          <legend>Theme</legend>
          <div className="segments">
            {THEMES.map((choice) => (
              <label key={choice.value}>
                <input
                  type="radio"
                  name="theme"
                  checked={theme === choice.value}
                  onChange={() => {
                    setTheme(choice.value);
                    if (choice.value !== "auto") setPage(choice.value);
                  }}
                />
                <span>{choice.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>World</legend>
          <div className="worlds">
            <label className="world-auto">
              <input
                type="radio"
                name="world"
                checked={chosen === null}
                onChange={() => setChosen(null)}
              />
              <span>
                Match the top language
                <small>
                  {stats ? whyHome(language) : "GitHub isn't answering, so this is City at night for now"}
                </small>
              </span>
            </label>
            {postcards.map(({ name, src }) => (
              <label key={name} className="world">
                <input
                  type="radio"
                  name="world"
                  checked={chosen === name}
                  onChange={() => setChosen(name)}
                />
                <span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" width={336} height={212} />
                  {world(name).label}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend>Accent</legend>
          <div className="swatches">
            <label>
              <input
                type="radio"
                name="accent"
                checked={accent === null}
                onChange={() => setAccent(null)}
              />
              <span className="swatch-own" style={{ background: world(shown).accent }}>
                World&apos;s own
              </span>
            </label>
            {ACCENTS.map((choice) => (
              <label key={choice.value} title={choice.label}>
                <input
                  type="radio"
                  name="accent"
                  aria-label={choice.label}
                  checked={accent === choice.value}
                  onChange={() => setAccent(choice.value)}
                />
                <span style={{ background: choice.value }} />
              </label>
            ))}
            <label className="swatch-custom">
              <input
                type="color"
                value={accent ?? world(shown).accent}
                aria-label="Another colour"
                onChange={(event) => setAccent(event.target.value)}
              />
              <span>{accent ?? world(shown).accent}</span>
            </label>
          </div>
        </fieldset>

        <fieldset>
          <legend>Show</legend>
          <div className="checks">
            {SECTION_ORDER.map((section) => (
              <label key={section}>
                <input
                  type="checkbox"
                  checked={show.includes(section)}
                  // The last one stays on, because a card needs something in it.
                  disabled={show.every((key) => key === section || (section === "streak" && key === "landmark"))}
                  onChange={() => toggle(section)}
                />
                <span>{SECTION_LABELS[section]}</span>
              </label>
            ))}
          </div>
          {stats?.streakAvailable && !stats.landmark && show.includes("landmark") && (
            <p className="builder-note">
              The first repository to get a star becomes the landmark. Until then the card
              leaves it out.
            </p>
          )}
        </fieldset>

        <fieldset>
          <legend>Add it to your page</legend>
          <div className="segments">
            {FORMATS.map((value) => (
              <label key={value}>
                <input
                  type="radio"
                  name="format"
                  checked={format === value}
                  onChange={() => setFormat(value)}
                />
                <span>{value}</span>
              </label>
            ))}
          </div>
          <CodeLine code={code} />
          {theme === "auto" && (
            <p className="builder-note">
              {format === "Image link"
                ? "One link can't follow the reader, so these are the dark and the light card."
                : "Readers on a dark page get the dark card, and everyone else the light one."}
            </p>
          )}
        </fieldset>

        <div className="builder-another">
          <h2>Someone else</h2>
          <AddressForm action="Open" />
        </div>
      </div>
    </main>
  );
}

/** Says which world the top language brings, and why. */
function whyHome(language: string | undefined): string {
  const { label, languages } = world(worldFor(language));
  if (!language) return `There isn't one yet, so it's ${label}`;
  return languages.includes(language)
    ? `${language} lives in ${label}`
    : `${language} has no world of its own, so it's ${label}`;
}

function embedCode(
  format: Format,
  username: string,
  theme: ThemeChoice,
  link: (theme: Theme) => string
): string {
  const alt = `${username}'s GitHub year`;
  if (theme === "auto") {
    if (format === "Image link") return `${link("dark")}\n${link("light")}`;
    // GitHub reads <picture> in Markdown too, and Markdown has no way to say this itself.
    return [
      "<picture>",
      `  <source media="(prefers-color-scheme: dark)" srcset="${encode(link("dark"))}">`,
      `  <img alt="${alt}" src="${encode(link("light"))}">`,
      "</picture>",
    ].join("\n");
  }
  const url = link(theme);
  if (format === "Image link") return url;
  if (format === "HTML") return `<img alt="${alt}" src="${encode(url)}">`;
  return `![${alt}](${url})`;
}

/** srcset splits on commas, and HTML wants its ampersands escaped. */
function encode(url: string): string {
  return url.replaceAll(",", "%2C").replaceAll("&", "&amp;");
}
