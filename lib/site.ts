import { DEFAULT_ACCENT, type Theme } from "./card/palette";
import { SECTIONS, type Section } from "./card/render";

/** Where embeds point. The site's own pictures use relative links instead. */
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://gh-window.vercel.app";

export const REPO_URL = "https://github.com/Ivorisnoob/gh-window";

export interface CardQuery {
  theme?: Theme;
  accent?: string | null;
  show?: readonly Section[];
}

/** The image's path, with only the options that differ from the defaults. */
export function cardPath(username: string, query: CardQuery = {}): string {
  const options: string[] = [];
  if (query.theme === "light") options.push("theme=light");
  if (query.accent && query.accent !== DEFAULT_ACCENT) {
    options.push(`accent=${query.accent.slice(1)}`);
  }
  if (query.show?.length && query.show.length < SECTIONS.length) {
    options.push(`show=${query.show.join(",")}`);
  }
  return `/api/${encodeURIComponent(username)}${options.length ? `?${options.join("&")}` : ""}`;
}
