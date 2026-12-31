import { isUsername } from "./username";

export interface ContributionDay {
  date: string;
  contributionCount: number;
}

/** Contributions per day, Sunday first. The first and last week of a year can be short. */
export type ContributionWeek = number[];

export interface LanguageShare {
  name: string;
  /** How many of the user's own repositories are mainly in this language. */
  repos: number;
}

export interface GitHubStats {
  username: string;
  name: string;
  avatarUrl: string;
  repos: number;
  stars: number;
  followers: number;
  /** Most used first. */
  languages: LanguageShare[];
  streak: {
    current: number;
    longest: number;
    totalThisYear: number;
  };
  streakAvailable: boolean;
  /** The last year, oldest week first. Empty when streakAvailable is false. */
  weeks: ContributionWeek[];
  /** The calendar exists but couldn't be read this time, so don't keep this for long. */
  incomplete: boolean;
}

export async function fetchGitHubStats(username: string): Promise<GitHubStats> {
  if (!isUsername(username)) throw new Error("USER_NOT_FOUND");

  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "gh-window",
  };

  if (process.env.GITHUB_TOKEN) {
    headers["Authorization"] = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const login = encodeURIComponent(username);
  const [userRes, reposRes] = await Promise.all([
    fetch(`https://api.github.com/users/${login}`, {
      headers,
      next: { revalidate: 3600 },
    }),
    fetch(
      `https://api.github.com/users/${login}/repos?per_page=100&type=owner`,
      { headers, next: { revalidate: 3600 } }
    ),
  ]);

  if (userRes.status === 404) throw new Error("USER_NOT_FOUND");
  if (!userRes.ok || !reposRes.ok) throw new Error("GITHUB_API_ERROR");

  const user = await userRes.json();
  const repos = await reposRes.json();

  const stars = (repos as { stargazers_count: number; fork: boolean }[]).reduce(
    (sum, r) => sum + (r.fork ? 0 : r.stargazers_count),
    0
  );

  const langCounts: Record<string, number> = {};
  (repos as { language: string | null; fork: boolean }[]).forEach((r) => {
    if (r.language && !r.fork) {
      langCounts[r.language] = (langCounts[r.language] || 0) + 1;
    }
  });
  const languages = Object.entries(langCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name, count]) => ({ name, repos: count }));

  // GraphQL for streaks (requires token)
  let streakAvailable = false;
  let streak = { current: 0, longest: 0, totalThisYear: 0 };
  let contributionWeeks: ContributionWeek[] = [];
  let incomplete = false;

  if (process.env.GITHUB_TOKEN) {
    try {
      const gqlRes = await fetch("https://api.github.com/graphql", {
        method: "POST",
        headers: { ...headers, "Content-Type": "application/json" },
        body: JSON.stringify({
          query: `query ($login: String!) {
            user(login: $login) {
              contributionsCollection {
                contributionCalendar {
                  weeks {
                    contributionDays { date contributionCount }
                  }
                }
              }
            }
          }`,
          variables: { login: username },
        }),
        // Shorter than the rest: GitHub reports its errors with a 200, which Next
        // would otherwise keep for the full hour.
        next: { revalidate: 300 },
      });

      incomplete = !gqlRes.ok;
      if (gqlRes.ok) {
        const gql = await gqlRes.json();
        // Organizations have no calendar, which is an answer and not a failure.
        incomplete = ((gql?.errors ?? []) as { type?: string }[]).some(
          (error) => error.type !== "NOT_FOUND"
        );
        const weeks: { contributionDays: ContributionDay[] }[] =
          gql?.data?.user?.contributionsCollection?.contributionCalendar
            ?.weeks ?? [];
        const allDays = weeks.flatMap((w) => w.contributionDays);

        if (allDays.length > 0) {
          const { calcStreaks } = await import("./streak");
          streak = calcStreaks(allDays);
          streakAvailable = true;
          contributionWeeks = weeks.map((week) =>
            week.contributionDays.map((day) => day.contributionCount)
          );
        }
      }
    } catch {
      incomplete = true;
    }
  }

  return {
    username: user.login,
    name: user.name || username,
    avatarUrl: user.avatar_url,
    repos: user.public_repos,
    stars,
    followers: user.followers,
    languages,
    streak,
    streakAvailable,
    weeks: contributionWeeks,
    incomplete: incomplete && !streakAvailable,
  };
}

/**
 * The profile picture as a data URI, because an SVG in an <img> can't load other
 * files. Resolves to null instead of holding the card up when it's slow or missing.
 */
export async function fetchAvatar(avatarUrl: string): Promise<string | null> {
  try {
    const url = new URL(avatarUrl);
    url.searchParams.set("s", "64");
    const res = await fetch(url, {
      signal: AbortSignal.timeout(1500),
      next: { revalidate: 86400 },
    });
    const type = res.headers.get("content-type") ?? "";
    if (!res.ok || !/^image\/(png|jpeg|gif)$/.test(type)) return null;

    let binary = "";
    for (const byte of new Uint8Array(await res.arrayBuffer())) {
      binary += String.fromCharCode(byte);
    }
    return `data:${type};base64,${btoa(binary)}`;
  } catch {
    return null;
  }
}
