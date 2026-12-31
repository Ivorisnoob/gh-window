import type { ReactNode } from "react";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const monaSans = localFont({
  src: "./fonts/mona-sans.woff2",
  weight: "200 900",
  declarations: [{ prop: "font-stretch", value: "75% 125%" }],
  variable: "--font-mona",
  display: "swap",
});

const monaspace = localFont({
  src: "./fonts/monaspace-neon.woff2",
  weight: "200 800",
  variable: "--font-monaspace",
  display: "swap",
  preload: false,
});

export const metadata: Metadata = {
  title: "gh-window: your GitHub year as a city",
  description:
    "An image for your README that draws your last year on GitHub as a city, in a world that comes from your top language.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="en"
      className={`${monaSans.variable} ${monaspace.variable}`}
      data-scroll-behavior="smooth"
    >
      <body>
        {children}
        <Analytics />
      </body>
    </html>
  );
}
