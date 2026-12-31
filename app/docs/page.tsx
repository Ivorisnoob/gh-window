import type { Metadata } from "next";
import Link from "next/link";
import { cardPath, type CardQuery } from "@/lib/site";
import CodeLine from "../components/CodeLine";
import CopyButton from "../components/CopyButton";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { WORLD_NAMES, world } from "@/lib/card/worlds";
import { DOCS_MARKDOWN, HTML_EXAMPLE, MARKDOWN_EXAMPLE, PICTURE_EXAMPLE } from "./content";

export const metadata: Metadata = {
  title: "Docs: gh-window",
  description: "Every option for the gh-window card, how to read it and how to run your own.",
};

const CONTENTS = [
  ["start", "Quick start"],
  ["options", "Options"],
  ["worlds", "Worlds"],
  ["parts", "Parts of the card"],
  ["reader", "Match the reader"],
  ["city", "How to read the city"],
  ["host", "Run your own"],
  ["test", "Test pages"],
];

interface ExampleProps {
  query: CardQuery;
  height: number;
  children: React.ReactNode;
}

function Example({ query, height, children }: ExampleProps) {
  const path = cardPath("ivorisnoob", query);
  return (
    <figure className="docs-example">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={path} alt="" width={400} height={height} loading="lazy" />
      <figcaption>{children}</figcaption>
    </figure>
  );
}

export default function DocsPage() {
  return (
    <>
      <SiteHeader />
      <main className="docs">
        <nav className="docs-contents" aria-label="On this page">
          <ul>
            {CONTENTS.map(([id, title]) => (
              <li key={id}>
                <a href={`#${id}`}>{title}</a>
              </li>
            ))}
          </ul>
          <CopyButton text={DOCS_MARKDOWN} label="Copy page as Markdown" className="button-quiet" />
        </nav>

        <article className="docs-body">
          <h1>Docs</h1>
          <p className="docs-intro">
            The card is an image at one address. Everything about it is set by what you add to
            the end of that address. If you&apos;d rather click than type,{" "}
            <Link href="/ivorisnoob">change a card with a live preview</Link> and copy the result.
          </p>

          <section id="start">
            <h2>Quick start</h2>
            <p>In a README, or anywhere else that reads Markdown:</p>
            <CodeLine code={MARKDOWN_EXAMPLE} />
            <p>In HTML:</p>
            <CodeLine code={HTML_EXAMPLE} />
            <p>
              The card is 400 pixels wide and as tall as what it shows. It&apos;s an SVG, so it
              stays sharp at any size.
            </p>
          </section>

          <section id="options">
            <h2>Options</h2>
            <table>
              <thead>
                <tr>
                  <th scope="col">Option</th>
                  <th scope="col">Values</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row"><code>theme</code></th>
                  <td><code>dark</code> unless you say <code>light</code>.</td>
                </tr>
                <tr>
                  <th scope="row"><code>world</code></th>
                  <td>
                    Where the city stands. Leave it out to go by the top language, or{" "}
                    <a href="#worlds">pick one by name</a>.
                  </td>
                </tr>
                <tr>
                  <th scope="row"><code>accent</code></th>
                  <td>
                    A colour as 3 or 6 hex digits, without the <code>#</code>. Leave it out for
                    the world&apos;s own.
                  </td>
                </tr>
                <tr>
                  <th scope="row"><code>show</code></th>
                  <td>The parts to show, separated by commas. Leave it out to show them all.</td>
                </tr>
                <tr>
                  <th scope="row"><code>format</code></th>
                  <td>
                    <code>svg</code> unless you say <code>png</code>. The PNG is twice the size,
                    for places that don&apos;t take SVG.
                  </td>
                </tr>
              </tbody>
            </table>
            <div className="docs-examples">
              <Example query={{ theme: "light" }} height={328}>
                <code>?theme=light</code>
              </Example>
              <Example query={{ world: "night", accent: "#f43f5e" }} height={328}>
                <code>?world=night&amp;accent=f43f5e</code>
              </Example>
            </div>
          </section>

          <section id="worlds">
            <h2>Worlds</h2>
            <p>
              The language most of your repositories are in picks the world. If two are level,
              the one with more stars wins. Put a name after <code>world=</code> to choose for
              yourself.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">What it looks like</th>
                  <th scope="col">Who lives there</th>
                </tr>
              </thead>
              <tbody>
                {WORLD_NAMES.map((name) => (
                  <tr key={name}>
                    <th scope="row"><code>{name}</code></th>
                    <td>
                      <strong>{world(name).label}</strong>
                      <br />
                      {world(name).about}
                    </td>
                    <td>{world(name).languages.join(", ") || "Every other language"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          <section id="parts">
            <h2>Parts of the card</h2>
            <p>
              These are the names <code>show</code> takes. They always come in the same order on
              the card.
            </p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Name</th>
                  <th scope="col">What it shows</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row"><code>streak</code></th>
                  <td>The city, your contributions in the last year and your streaks.</td>
                </tr>
                <tr>
                  <th scope="row"><code>landmark</code></th>
                  <td>
                    Your most starred repository, as a tower with its name in neon. It needs the
                    city, so asking for it brings <code>streak</code> too.
                  </td>
                </tr>
                <tr>
                  <th scope="row"><code>repos</code></th>
                  <td>Your public repositories.</td>
                </tr>
                <tr>
                  <th scope="row"><code>stars</code></th>
                  <td>
                    Stars on your own repositories, without forks.
                  </td>
                </tr>
                <tr>
                  <th scope="row"><code>followers</code></th>
                  <td>Your followers.</td>
                </tr>
                <tr>
                  <th scope="row"><code>langs</code></th>
                  <td>Your repositories split by their main language, without forks.</td>
                </tr>
              </tbody>
            </table>
            <p>Stars and languages count your first 100 repositories.</p>
            <div className="docs-examples">
              <Example query={{ show: ["repos", "stars", "streak"] }} height={284}>
                <code>?show=repos,stars,streak</code>
              </Example>
              <Example query={{ show: ["repos", "stars", "followers", "langs"] }} height={160}>
                <code>?show=repos,stars,followers,langs</code>
              </Example>
            </div>
          </section>

          <section id="reader">
            <h2>Match the reader</h2>
            <p>
              GitHub has a dark and a light theme, and so do your readers. This shows each of them
              the card that fits. It works in a README as it is.
            </p>
            <CodeLine code={PICTURE_EXAMPLE} />
          </section>

          <section id="city">
            <h2>How to read the city</h2>
            <ul>
              <li>
                Each building is a week, and this week is on the right. Taller means more
                contributions.
              </li>
              <li>Each lit window is a day with a contribution. Brighter means a busier day.</li>
              <li>
                The tower with the sign is your most starred public repository. Forks don&apos;t
                count.
              </li>
              <li>
                In the dark theme, more stars on your repositories put more stars in the sky, or
                bubbles in the sea.
              </li>
            </ul>
          </section>

          <section id="host">
            <h2>Run your own</h2>
            <p>It&apos;s a Next.js app, and it reads two environment variables.</p>
            <table>
              <thead>
                <tr>
                  <th scope="col">Variable</th>
                  <th scope="col">What it does</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row"><code>GITHUB_TOKEN</code></th>
                  <td>
                    The city and streaks need it, and it raises GitHub&apos;s rate limit. It only
                    reads public data. Without it, cards leave the city out.
                  </td>
                </tr>
                <tr>
                  <th scope="row"><code>NEXT_PUBLIC_BASE_URL</code></th>
                  <td>Your site&apos;s address, used in the embed code it hands out.</td>
                </tr>
              </tbody>
            </table>
            <p>
              Cards are kept for about an hour, so new numbers take a little while to show. A card
              with an error on it is kept for a minute.
            </p>
          </section>

          <section id="test">
            <h2>Test pages</h2>
            <ul>
              <li>
                <Link href="/test">The test page</Link> shows the main variants on dark and light
                pages, for any username.
              </li>
              <li>
                <a href="/readme-test.html">The plain HTML page</a> uses the live site and nothing
                from this app.
              </li>
              <li>
                <code>README.test.md</code> in the repository does the same in Markdown, on GitHub.
              </li>
            </ul>
          </section>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
