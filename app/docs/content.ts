import { WORLD_NAMES, world } from "@/lib/card/worlds";
import { BASE_URL } from "@/lib/site";

const CARD = `${BASE_URL}/api/YOUR_USERNAME`;

export const PICTURE_EXAMPLE = `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${CARD}">
  <img alt="My GitHub year" src="${CARD}?theme=light">
</picture>`;

export const MARKDOWN_EXAMPLE = `![My GitHub year](${CARD})`;
export const HTML_EXAMPLE = `<img alt="My GitHub year" src="${CARD}">`;

const WORLD_LIST = WORLD_NAMES.map(
  (name) =>
    `- \`${name}\`: ${world(name).label}. ${world(name).about} For ${
      world(name).languages.join(", ") || "every other language"
    }.`
).join("\n");

/** The same docs as one Markdown file, for the copy button. */
export const DOCS_MARKDOWN = `# gh-window

An image that draws your last year on GitHub as a city, in a world that comes from your top language, with your stats underneath. Add it to a README or any page that can show an image.

## Quick start

\`\`\`md
${MARKDOWN_EXAMPLE}
\`\`\`

\`\`\`html
${HTML_EXAMPLE}
\`\`\`

## Options

Add these to the end of the link, for example \`?theme=light&accent=0ea5e9\`.

- \`theme\`: \`dark\` (default) or \`light\`.
- \`world\`: where the city stands, one of the names below. Leave it out to go by the top language.
- \`accent\`: a colour as 3 or 6 hex digits, without the \`#\`. Leave it out for the world's own.
- \`show\`: the parts to show, separated by commas. Leave it out to show them all.
- \`format\`: \`svg\` (default) or \`png\`. The PNG is twice the size, for places that don't take SVG.

### Worlds

The language most of your repositories are in picks the world. If two are level, the one with more stars wins.

${WORLD_LIST}

### Parts for show

- \`streak\`: the city, your contributions in the last year and your streaks.
- \`landmark\`: your most starred repository, as a tower with its name in neon. It needs the city, so asking for it brings \`streak\` too.
- \`repos\`: public repositories.
- \`stars\`: stars on your own repositories, without forks.
- \`followers\`: followers.
- \`langs\`: your repositories split by main language, without forks.

Stars and languages count your first 100 repositories.

## Match the reader's theme

\`\`\`html
${PICTURE_EXAMPLE}
\`\`\`

## How to read the city

- Each building is a week, and this week is on the right. Taller means more contributions.
- Each lit window is a day with a contribution. Brighter means a busier day.
- The tower with the sign is your most starred public repository. Forks don't count.
- In the dark theme, more stars on your repositories put more stars in the sky, or bubbles in the sea.

## Run your own

- \`GITHUB_TOKEN\`: the city and streaks need it, and it raises GitHub's rate limit. It only reads public data.
- \`NEXT_PUBLIC_BASE_URL\`: your site's address, used in the embed code it hands out.

Cards are kept for about an hour. A card with an error on it is kept for a minute.

## Test pages

- \`/test\`: the main variants on dark and light pages, for any username.
- \`/readme-test.html\`: a plain HTML page that uses the live site.
- \`README.test.md\`: the same in Markdown, to open on GitHub.
`;
