import { buildCity, noise } from "@/lib/card/city";
import type { ContributionWeek } from "@/lib/github";

const WIDTH = 1440;
const HEIGHT = 230;

/** The card's skyline at the size of the page. */
export default function City({ weeks }: { weeks: ContributionWeek[] }) {
  const city = buildCity(weeks, WIDTH, HEIGHT);
  const walls = ["", ""];
  const panes: string[][] = [0, 1, 2, 3].map(() => ["", "", "", "", "", ""]);

  city.forEach((building, i) => {
    const top = HEIGHT - building.height;
    walls[building.shade] +=
      `M${building.x.toFixed(1)} ${HEIGHT}V${top.toFixed(1)}h${(building.width + 0.5).toFixed(1)}V${HEIGHT}z`;
    building.windows.forEach((pane, slot) => {
      const group = Math.floor(noise(i * 7 + slot) * 6);
      panes[pane.level][group] +=
        `M${pane.x.toFixed(1)} ${(HEIGHT - pane.top).toFixed(1)}h${pane.width.toFixed(1)}v${pane.height.toFixed(1)}h-${pane.width.toFixed(1)}z`;
    });
  });

  return (
    <svg
      className="city"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMaxYMax slice"
      aria-hidden="true"
    >
      {walls.map((d, i) => (
        <path key={i} className={`city-wall-${i}`} d={d} />
      ))}
      {panes.map((groups, level) =>
        level === 0 ? (
          <path key={level} className="city-pane-0" d={groups.join("")} />
        ) : (
          groups.map((d, i) => (
            <path
              key={`${level}-${i}`}
              className={`city-pane-${level} city-lit`}
              style={{ animationDelay: `${0.3 + i * 0.22}s` }}
              d={d}
            />
          ))
        )
      )}
    </svg>
  );
}

/** An ordinary-looking year, for when GitHub's numbers can't be had. */
export const PLAIN_YEAR: ContributionWeek[] = Array.from({ length: 53 }, (_, week) =>
  Array.from({ length: 7 }, (_, day) =>
    noise(week * 7 + day) < 0.7
      ? 1 + Math.floor(noise(week + 400) * 12 * noise(week * 9 + day))
      : 0
  )
);
