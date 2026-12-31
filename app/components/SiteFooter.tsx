import Link from "next/link";
import { REPO_URL } from "@/lib/site";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>
        gh-window is open source, made by{" "}
        <a href="https://github.com/Ivorisnoob">Ivorisnoob</a>. It isn&apos;t part of GitHub.
      </p>
      <nav aria-label="Footer">
        <Link href="/docs">Docs</Link>
        <Link href="/test">Test page</Link>
        <a href={REPO_URL}>Source</a>
      </nav>
    </footer>
  );
}
