import type { Theme } from "./card/palette";
import { SECTIONS, type Section } from "./card/render";
import type { WorldName } from "./card/worlds";

/** Where embeds point. The site's own pictures use relative links instead. */
export const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "https://gh-window.vercel.app";

export const REPO_URL = "https://github.com/Ivorisnoob/gh-window";

export interface CardQuery {
  theme?: Theme;
  /** Null leaves the world its own colour. */
  accent?: string | null;
  /** Null leaves it to the top language. */
  world?: WorldName | null;
  show?: readonly Section[];
}

/** The image's path, with only the options that differ from the defaults. */
export function cardPath(username: string, query: CardQuery = {}): string {
  const options: string[] = [];
  if (query.theme === "light") options.push("theme=light");
  if (query.world) options.push(`world=${query.world}`);
  if (query.accent) options.push(`accent=${query.accent.slice(1)}`);
  if (query.show?.length && query.show.length < SECTIONS.length) {
    options.push(`show=${query.show.join(",")}`);
  }
  return `/api/${encodeURIComponent(username)}${options.length ? `?${options.join("&")}` : ""}`;
}
