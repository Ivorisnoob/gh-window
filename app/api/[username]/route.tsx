import { ImageResponse } from "next/og";
import type { NextRequest } from "next/server";
import { fetchAvatar, fetchGitHubStats } from "@/lib/github";
import { usernameFromPath } from "@/lib/username";
import { parseAccent, type Theme } from "@/lib/card/palette";
import { parseShow, renderCard, renderNotice, type Card } from "@/lib/card/render";
import { parseWorld } from "@/lib/card/worlds";

export const runtime = "edge";

/**
 * `Cache-Control` goes to browsers and GitHub's image proxy (Camo).
 * `Vercel-CDN-Cache-Control` is read by Vercel's CDN only, and keeps the card warm
 * there so Camo rarely waits for GitHub's API.
 */
const FRESH = {
  "Cache-Control": "public, max-age=1800, s-maxage=3600, stale-while-revalidate=7200",
  "Vercel-CDN-Cache-Control": "s-maxage=3600, stale-while-revalidate=7200",
};

/** Problems clear up, so they aren't kept for long. */
const BRIEF = {
  "Cache-Control": "public, max-age=60, s-maxage=60",
  "Vercel-CDN-Cache-Control": "s-maxage=60",
};

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ username: string }> }
) {
  const username = usernameFromPath((await params).username);
  const query = request.nextUrl.searchParams;

  const theme: Theme = query.get("theme") === "light" ? "light" : "dark";
  const accent = parseAccent(query.get("accent"));
  const world = parseWorld(query.get("world"));
  const png = query.get("format") === "png";

  try {
    const stats = await fetchGitHubStats(username);
    const avatar = await fetchAvatar(stats.avatarUrl);
    const cache = stats.incomplete ? BRIEF : FRESH;
    const draw = (picture: string | null) =>
      renderCard(stats, { theme, accent, world, show: parseShow(query.get("show")), avatar: picture });

    if (!png) return svgResponse(draw(avatar), cache);

    // The PNG renderer can't read GIFs, and throws on a damaged picture.
    const picture = avatar?.startsWith("data:image/gif") ? null : avatar;
    try {
      return await pngResponse(draw(picture), picture, cache);
    } catch (error) {
      if (!picture) throw error;
      return await pngResponse(draw(null), null, cache);
    }
  } catch (error) {
    const missing = error instanceof Error && error.message === "USER_NOT_FOUND";
    // No real name is longer, and a made-up one shouldn't cost anything to draw.
    const name = username.slice(0, 50);
    const card = missing
      ? renderNotice(name, "Nobody lives here", `GitHub has no user called ${name}.`, { theme, accent, world })
      : renderNotice(name, "GitHub isn't answering", "This card comes back by itself in a few minutes.", { theme, accent, world });
    // An error status would show as a broken image, so the card carries the message.
    return png ? pngResponse(card, null, BRIEF) : svgResponse(card, BRIEF);
  }
}

function svgResponse(card: Card, cache: Record<string, string>): Response {
  return new Response(card.svg, {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      // Opened on its own, the file may use its own styles and pictures and nothing else.
      "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:",
      ...cache,
    },
  });
}

/** For places that don't take SVG. Twice the size, so it stays sharp. */
async function pngResponse(
  card: Card,
  avatar: string | null,
  cache: Record<string, string>
): Promise<Response> {
  const scale = 2;
  const size = { width: card.width * scale, height: card.height * scale };
  const picture = card.avatar.size * scale;

  const image = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%" }}>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text */}
        <img src={`data:image/svg+xml;base64,${btoa(toBinary(card.svg))}`} {...size} />
        {avatar && (
          // The renderer drops pictures inside an SVG, so the avatar goes on top.
          // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
          <img
            src={avatar}
            width={picture}
            height={picture}
            style={{
              position: "absolute",
              left: card.avatar.x * scale,
              top: card.avatar.y * scale,
              borderRadius: picture,
            }}
          />
        )}
      </div>
    ),
    size
  );

  // Read it whole so the length is known, which image proxies like.
  const body = await image.arrayBuffer();
  return new Response(body, {
    headers: {
      "Content-Type": "image/png",
      "Content-Length": String(body.byteLength),
      ...cache,
    },
  });
}

/** btoa only takes single-byte characters. */
function toBinary(text: string): string {
  let binary = "";
  for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte);
  return binary;
}
