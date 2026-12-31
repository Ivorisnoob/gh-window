import Link from "next/link";
import { fetchGitHubStats } from "@/lib/github";
import { PLAIN_YEAR } from "@/lib/card/city";
import { BASE_URL, cardPath, type CardQuery } from "@/lib/site";
import AddressForm from "./components/AddressForm";
import City from "./components/City";
import CodeLine from "./components/CodeLine";
import WorldGallery from "./components/WorldGallery";
import SiteFooter from "./components/SiteFooter";
import SiteHeader from "./components/SiteHeader";

export const revalidate = 3600;

const EXAMPLE = "ivorisnoob";

const VARIANTS: { name: string; query: CardQuery; note: string; height: number }[] = [
  {
    name: "Daylight",
    query: { theme: "light" },
    note: "Every world has a day, for READMEs and sites with a light background.",
    height: 328,
  },
  {
    name: "Another world",
    query: { world: "reef" },
    note: "Your language picks one for you, and you can pick a different one.",
    height: 328,
  },
  {
    name: "Your colour",
    query: { world: "night", accent: "#8b5cf6" },
    note: "The accent colours the sky and the lights, never the words.",
    height: 328,
  },
  {
    name: "Only what you want",
    query: { world: "arctic", show: ["repos", "stars", "streak"] },
    note: "Leave parts out and the card gets shorter to fit.",
    height: 284,
  },
];

export default async function HomePage() {
  const stats = await fetchGitHubStats(EXAMPLE).catch(() => null);
  const real = stats?.streakAvailable ? stats : null;

  return (
    <>
      <div className="hero">
        <SiteHeader night />
        <div className="hero-body">
          <div className="hero-copy">
            <h1>Put a window in your README</h1>
            <p>
              gh-window draws your last year on GitHub as a city, in a world that comes from
              your top language. It&apos;s one image link, and there&apos;s nothing to sign up
              for.
            </p>
            <AddressForm />
            <p className="hero-examples">
              Or look in on{" "}
              {["ivorisnoob", "torvalds", "sindresorhus"].map((user, i) => (
                <span key={user}>
                  {i === 0 ? "" : i === 2 ? " or " : ", "}
                  <Link href={`/${user}`}>{user}</Link>
                </span>
              ))}
              .
            </p>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            className="hero-card"
            src={cardPath(EXAMPLE)}
            alt={`The card for ${EXAMPLE}`}
            width={400}
            height={328}
          />
        </div>
        <City weeks={real?.weeks ?? PLAIN_YEAR} />
      </div>

      <main>
        <section className="legend">
          <div className="legend-inner">
            <h2>Every light is a day you showed up</h2>
            <dl>
              <div>
                <dt>Each building is a week</dt>
                <dd>It grows taller the more you contributed, with this week on the right.</dd>
              </div>
              <div>
                <dt>Each lit window is a day</dt>
                <dd>Busy days shine brighter. Days off stay dark.</dd>
              </div>
              <div>
                <dt>The landmark is your most starred repo</dt>
                <dd>It stands over the skyline with its name in neon.</dd>
              </div>
              <div>
                <dt>The night sky counts your stars</dt>
                <dd>More stars on your repositories put more of them above the city.</dd>
              </div>
            </dl>
            {real && (
              <p className="legend-credit">
                The skyline on this page is{" "}
                <Link href={`/${EXAMPLE}`}>{real.username}</Link>&apos;s last year,{" "}
                {real.streak.totalThisYear.toLocaleString("en-US")} contributions long.
              </p>
            )}
          </div>
        </section>

        <section className="variants">
          <div className="section-head">
            <h2>Your language is your world</h2>
            <p>
              The language most of your repositories are in decides where your city stands.
              Everyone&apos;s year fills it differently.
            </p>
          </div>
          <WorldGallery username={EXAMPLE} />
        </section>

        <section className="variants">
          <div className="section-head">
            <h2>Make it match the page it&apos;s on</h2>
            <p>
              Type your username above and you can change all of this with a live preview, or
              add the options to the link yourself.
            </p>
          </div>
          <ul className="variants-list">
            {VARIANTS.map((variant) => {
              const path = cardPath(EXAMPLE, variant.query);
              return (
                <li key={variant.name}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={path} alt={`The card with ${path.slice(path.indexOf("?") + 1)}`} width={400} height={variant.height} />
                  <h3>{variant.name}</h3>
                  <p>{variant.note}</p>
                  <code>{path.slice(path.indexOf("?"))}</code>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="paste">
          <div className="section-head">
            <h2>Then paste one line</h2>
            <p>
              Put your username in and add it to any README. The card updates by itself about
              once an hour.
            </p>
          </div>
          <CodeLine code={`![My GitHub year](${BASE_URL}/api/YOUR_USERNAME)`} />
          <p>
            All the options are in the <Link href="/docs">docs</Link>.
          </p>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
