import type { Building } from "../city";
import type { Theme } from "../palette";

/** A scene with a landmark or a world is this tall, measured from the bar under the title. */
export const SCENE = { width: 400, height: 168, base: 156, skyline: 70 };

/** The part of the scene a postcard shows: everything under the words. */
export const POSTCARD = { width: 168, height: 106 };

/** The landmark stands here, in the gap between the two columns of words. */
export const LANDMARK_X = 217;

/** Every colour a world draws with. Card is the window around it: the bar, the stats, the rules. */
export interface Look {
  /** Behind the stats. The bar and the rules are mixed from it on the dark card. */
  card: string;
  sky: [top: string, middle: string, horizon: string];
  buildings: [string, string];
  /** Unlit, then the three brightnesses. */
  windows: [string, string, string, string];
  /** Shapes a long way off, then closer ones. Quiet enough for words to sit on. */
  far: string;
  near: string;
  /** The strip the city stands on. */
  ground: string;
  /** The one or two colours that belong to this world only, like snow or leaves. */
  trim: string;
  spark: string;
  /** The landmark's walls. */
  tower: string;
  /** The tube in the landmark's sign. */
  sign: string;
  /** One for every star on GitHub, more or less. Null where it's day. */
  star: string | null;
}

/** What a world gets to draw with. Zero is the top of the scene, `base` is where the city stands. */
export interface Scene {
  look: Look;
  theme: Theme;
  city: Building[];
  /** The same number for the same person, so their world never changes shape. */
  seed: number;
}

export interface World {
  label: string;
  /** One sentence for the site. */
  about: string;
  /** Whose top language brings them here. */
  languages: string[];
  /** Used unless the link asks for another. */
  accent: string;
  /** Where a postcard of this world starts, from the left, to catch its best side. */
  view: number;
  look: (theme: Theme, accent: string) => Look;
  /** Added to a building's own outline. */
  roof?: (building: Building, top: number, index: number) => string;
  /** Behind the city. */
  behind?: (scene: Scene) => string;
  /** On the walls, under the lights. */
  walls?: (scene: Scene) => string;
  /** The ground, and anything standing on it. */
  ground?: (scene: Scene) => string;
  /** The landmark, from its foot to its top. The sign goes over it. */
  tower: (scene: Scene) => string;
  /** What the stars are here. */
  star?: "round" | "square" | "sparkle" | "bubble";
}
