import type { Metadata } from "next";
import AddressForm from "../components/AddressForm";
import SiteFooter from "../components/SiteFooter";
import SiteHeader from "../components/SiteHeader";
import { renderNotice } from "@/lib/card/render";

export const metadata: Metadata = { title: "Not found: gh-window" };

export default function NotFound() {
  const card = renderNotice("nobody", "Nobody lives here", "The lights are off in this one.");

  return (
    <>
      <SiteHeader />
      <main className="lost">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={`data:image/svg+xml,${encodeURIComponent(card.svg)}`}
          alt=""
          width={card.width}
          height={card.height}
        />
        <h1>There&apos;s no one at this address</h1>
        <p>GitHub has no user with that name. Check the spelling and try again.</p>
        <AddressForm action="Try again" />
      </main>
      <SiteFooter />
    </>
  );
}
