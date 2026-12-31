import type { ContributionDay } from "./github";

export function calcStreaks(days: ContributionDay[]): {
  current: number;
  longest: number;
  totalThisYear: number;
} {
  const sorted = [...days].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  const totalThisYear = sorted.reduce((s, d) => s + d.contributionCount, 0);

  let longest = 0;
  let run = 0;
  for (const d of sorted) {
    if (d.contributionCount > 0) {
      run++;
      longest = Math.max(longest, run);
    } else {
      run = 0;
    }
  }

  // An empty day only ends the streak once it's over everywhere. The dates are UTC,
  // so yesterday is still going on in the Americas for the first half of today.
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const unfinished = new Date(now.getTime() - 12 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const reversed = [...sorted].reverse();
  let current = 0;

  for (const d of reversed) {
    if (d.date > today) continue;
    if (d.contributionCount > 0) {
      current++;
    } else if (d.date < unfinished) {
      break;
    }
  }

  return { current, longest, totalThisYear };
}
