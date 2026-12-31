import Link from "next/link";
import { REPO_URL } from "@/lib/site";

export default function SiteHeader({ night = false }: { night?: boolean }) {
  return (
    <header className={`site-header${night ? " site-header-night" : ""}`}>
      <Link href="/" className="brand">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon" alt="" width={30} height={30} />
        gh-window
      </Link>
      <nav aria-label="Main">
        <Link href="/docs">Docs</Link>
        <Link href="/test">Test page</Link>
        <a href={REPO_URL}>GitHub</a>
      </nav>
    </header>
  );
}
