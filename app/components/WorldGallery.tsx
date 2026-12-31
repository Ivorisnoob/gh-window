import Link from "next/link";
import { WORLD_NAMES, world, type WorldName } from "@/lib/card/worlds";

/** Every world with who lives there. Each one opens the builder with it chosen. */
export default function WorldGallery({ username }: { username: string }) {
  return (
    <ul className="gallery">
      {WORLD_NAMES.map((name) => (
        <li key={name}>
          <Link href={`/${username}?world=${name}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/worlds/${name}.svg`} alt="" width={336} height={212} loading="lazy" />
            <h3>{world(name).label}</h3>
          </Link>
          <p>{residents(name)}</p>
        </li>
      ))}
    </ul>
  );
}

function residents(name: WorldName): string {
  const [first, second, ...rest] = world(name).languages;
  if (!first) return "Every other language";
  if (!second) return first;
  return rest.length ? `${first}, ${second} and more` : `${first} and ${second}`;
}
