import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { parseAccent } from "@/lib/card/palette";
import { parseShow } from "@/lib/card/render";
import { parseWorld } from "@/lib/card/worlds";
import { fetchAvatar, fetchGitHubStats } from "@/lib/github";
import { usernameFromPath } from "@/lib/username";
import { BASE_URL } from "@/lib/site";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import Builder from "./Builder";

interface Props {
  params: Promise<{ username: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const username = usernameFromPath((await params).username);
  return {
    title: `${username}: gh-window`,
    description: `The GitHub year of ${username}, drawn as a city.`,
  };
}

export default async function BuilderPage({ params, searchParams }: Props) {
  const username = usernameFromPath((await params).username);
  const query = await searchParams;
  const option = (name: string) => {
    const value = query[name];
    return Array.isArray(value) ? value[0] : value;
  };

  let stats = null;
  try {
    stats = await fetchGitHubStats(username);
  } catch (error) {
    if (error instanceof Error && error.message === "USER_NOT_FOUND") notFound();
  }
  const avatar = stats ? await fetchAvatar(stats.avatarUrl) : null;

  const theme = option("theme");
  return (
    <>
      <SiteHeader />
      <Builder
        key={username}
        username={stats?.username ?? username}
        stats={stats}
        avatar={avatar}
        baseUrl={BASE_URL}
        initial={{
          theme: theme === "light" || theme === "auto" ? theme : "dark",
          world: parseWorld(option("world")),
          accent: parseAccent(option("accent")),
          show: parseShow(option("show")),
        }}
      />
      <SiteFooter />
    </>
  );
}
