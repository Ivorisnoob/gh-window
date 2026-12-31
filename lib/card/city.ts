import type { ContributionWeek } from "../github";

/**
 * Turns a year of contributions into a skyline: one building per week, taller
 * for busier weeks, with a lit window for each day that had a contribution. The card and the home page draw the same city.
 */
export interface Building {
  x: number;
  width: number;
  height: number;
  /** Two close shades, so neighbours of the same height stay apart. */
  shade: 0 | 1;
  windows: LitWindow[];
}

export interface LitWindow {
  x: number;
  /** Distance from the ground to the top of the window. */
  top: number;
  width: number;
  height: number;
  /** 0 is unlit, 3 is one of the busiest days of the year. */
  level: 0 | 1 | 2 | 3;
}

const QUIET_WEEK = 14;

export function buildCity(
  weeks: ContributionWeek[],
  width: number,
  maxHeight: number
): Building[] {
  if (weeks.length === 0) return [];

  const lot = width / weeks.length;
  const pane = { width: lot * 0.27, height: lot * 0.34 };
  const floor = lot * 0.6;
  const roof = lot * 0.38;
  // Four floors of two windows hold a week, so any week with a light needs that much.
  const litMinimum = Math.min(maxHeight, roof + floor * 4 + 0.01);

  const totals = weeks.map((week) => sum(week));
  // A handful of contributions shouldn't build a skyscraper.
  const tallest = Math.max(QUIET_WEEK, percentile(totals, 0.97));
  const busiestDay = percentile(weeks.flat().filter((n) => n > 0), 0.9) || 1;

  return weeks.map((week, index) => {
    const x = index * lot;
    const share = Math.min(1, totals[index] / tallest);
    const height =
      totals[index] === 0
        ? lot * (0.55 + 0.3 * noise(index))
        : litMinimum + (maxHeight - litMinimum) * share ** 0.85;

    // The week's days fill the top floors, and any floors below them stay dark.
    const floors = Math.floor((height - roof) / floor);
    const windows: LitWindow[] =
      totals[index] === 0
        ? []
        : Array.from({ length: floors * 2 }, (_, slot) => {
            const count = week[slot] ?? 0;
            return {
              x: x + lot * (slot % 2 === 0 ? 0.17 : 0.56),
              top: height - roof - Math.floor(slot / 2) * floor,
              ...pane,
              level:
                count === 0
                  ? 0
                  : count >= busiestDay
                    ? 3
                    : count >= busiestDay / 3
                      ? 2
                      : 1,
            };
          });

    return { x, width: lot, height, shade: index % 2 === 0 ? 0 : 1, windows };
  });
}

function sum(values: number[]): number {
  return values.reduce((total, value) => total + value, 0);
}

/** One huge week shouldn't flatten the rest, so scale to near the top instead. */
function percentile(values: number[], p: number): number {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor((sorted.length - 1) * p)] ?? 0;
}

/** A steady pseudo-random number from 0 to 1, so a card looks the same each time. */
export function noise(seed: number): number {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
}

export function hash(text: string): number {
  let value = 7;
  for (const char of text) value = (value * 31 + char.charCodeAt(0)) % 100003;
  return value;
}

/** An ordinary-looking year, for when GitHub's numbers can't be had. */
export const PLAIN_YEAR: ContributionWeek[] = Array.from({ length: 53 }, (_, week) =>
  Array.from({ length: 7 }, (_, day) =>
    noise(week * 7 + day) < 0.7
      ? 1 + Math.floor(noise(week + 400) * 12 * noise(week * 9 + day))
      : 0
  )
);
