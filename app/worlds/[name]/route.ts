import { PLAIN_YEAR } from "@/lib/card/city";
import { renderPostcard } from "@/lib/card/render";
import { WORLD_NAMES, parseWorld } from "@/lib/card/worlds";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return WORLD_NAMES.map((name) => ({ name: `${name}.svg` }));
}

/** A picture of each world for the site, drawn once when it's built. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const world = parseWorld((await params).name.replace(/\.svg$/, ""));
  if (!world) return new Response("There's no world with that name.", { status: 404 });
  return new Response(renderPostcard(world, PLAIN_YEAR), {
    headers: {
      "Content-Type": "image/svg+xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600, s-maxage=86400",
    },
  });
}
