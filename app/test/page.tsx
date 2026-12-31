import type { Metadata } from "next";
import Link from "next/link";
import { isUsername } from "@/lib/username";
import { BASE_URL, cardPath, type CardQuery } from "@/lib/site";
import AddressForm from "../components/AddressForm";
import CodeLine from "../components/CodeLine";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";

export const metadata: Metadata = {
  title: "Test page: gh-window",
  description: "The main gh-window variants on dark and light pages.",
};

interface Props {
  searchParams: Promise<{ username?: string | string[] }>;
}

/** The heights hold the space while the pictures load. */
const VARIANTS: { title: string; query: CardQuery; height: number }[] = [
  { title: "Default", query: {}, height: 328 },
  { title: "Light theme", query: { theme: "light" }, height: 328 },
  { title: "City at night", query: { world: "night" }, height: 328 },
  { title: "Chosen parts", query: { show: ["repos", "stars", "streak"] }, height: 284 },
  {
    title: "Without the city",
    query: { show: ["repos", "stars", "followers", "langs"] },
    height: 160,
  },
];

export default async function TestPage({ searchParams }: Props) {
  const { username: raw } = await searchParams;
  const asked = (Array.isArray(raw) ? raw[0] : raw)?.trim() ?? "";
  const username = isUsername(asked) ? asked : "ivorisnoob";

  return (
    <>
      <SiteHeader />
      <main className="bench">
        <div className="bench-head">
          <div>
            <h1>Test page</h1>
            <p>
              The card for <Link href={`/${encodeURIComponent(username)}`}>{username}</Link>{" "}
              the way a README shows it, on GitHub&apos;s dark and light backgrounds.
            </p>
          </div>
          <AddressForm
            key={username}
            action="Show"
            path="/test?username="
            defaultValue={username}
          />
        </div>

        {VARIANTS.map((variant) => {
          const path = cardPath(username, variant.query);
          return (
            <section key={variant.title}>
              <h2>{variant.title}</h2>
              <div className="bench-pages">
                {["dark", "light"].map((page) => (
                  <div key={page} className={`bench-page bench-page-${page}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={path}
                      alt={`${variant.title} on a ${page} page`}
                      width={400}
                      height={variant.height}
                    />
                  </div>
                ))}
              </div>
              <CodeLine code={`![GitHub Stats](${BASE_URL}${path})`} />
            </section>
          );
        })}
      </main>
      <SiteFooter />
    </>
  );
}
