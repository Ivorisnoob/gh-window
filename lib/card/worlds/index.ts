import { arcade } from "./arcade";
import { arctic } from "./arctic";
import { coast } from "./coast";
import { crystal } from "./crystal";
import { fair } from "./fair";
import { foundry } from "./foundry";
import { island } from "./island";
import { jungle } from "./jungle";
import { mars } from "./mars";
import { neon } from "./neon";
import { night } from "./night";
import { reef } from "./reef";
import type { World } from "./world";

export { LANDMARK_X, POSTCARD, SCENE } from "./world";
export type { Look, Scene, World } from "./world";

/** The names `?world=` takes, in the order the site shows them. */
export const WORLDS = {
  night, neon, mars, jungle, coast, arctic, fair, reef, foundry, crystal, island, arcade,
} satisfies Record<string, World>;

export type WorldName = keyof typeof WORLDS;
export const WORLD_NAMES = Object.keys(WORLDS) as WorldName[];

export function world(name: WorldName): World {
  return WORLDS[name];
}

const HOME = new Map<string, WorldName>(
  WORLD_NAMES.flatMap((name) => world(name).languages.map((language) => [language, name] as const))
);

/** Where a language lives. The city at night takes in everyone else. */
export function worldFor(language: string | undefined): WorldName {
  return (language && HOME.get(language)) || "night";
}

/** Reads `?world=`. Null means the top language decides. */
export function parseWorld(value: string | null | undefined): WorldName | null {
  const name = (value ?? "").trim().toLowerCase();
  return WORLD_NAMES.find((known) => known === name) ?? null;
}
