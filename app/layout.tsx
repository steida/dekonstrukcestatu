import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DEFAULT_OG_ALT, DEFAULT_OG_IMAGE, SITE_DESCRIPTION, SITE_URL } from "@/lib/documents";
import "./design.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin", "latin-ext"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-ibm-plex-sans",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-ibm-plex-mono",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Dekonstrukce státu",
    template: "%s | Dekonstrukce státu",
  },
  description: SITE_DESCRIPTION,
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/rss.xml", title: "Dekonstrukce státu (RSS)" }],
    },
  },
  openGraph: {
    type: "website",
    locale: "cs_CZ",
    url: SITE_URL,
    siteName: "Dekonstrukce státu",
    title: "Dekonstrukce státu",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        type: "image/png",
        alt: DEFAULT_OG_ALT,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@dekonstrukcecz",
    creator: "@steidacz",
    title: "Dekonstrukce státu",
    description: SITE_DESCRIPTION,
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        alt: DEFAULT_OG_ALT,
      },
    ],
  },
};

// Chrome prerenders internal links so plain <a> navigation stays fast.
// No separate prefetch rule for now: Safari 27.3 can show a blank page or
// stuck navigation with it (https://bugs.webkit.org/show_bug.cgi?id=336802),
// and Chrome already prefetches HTML as a fallback for prerender rules.
const speculationRules = JSON.stringify({
  prerender: [
    {
      where: {
        and: [
          { href_matches: "/*" },
          // Paths with a dot are files (rss.xml, images), not pages.
          { not: { href_matches: "/*.*" } },
        ],
      },
      // "moderate" (200 ms hover / press on desktop, viewport heuristic on
      // mobile) avoids thrashing Chrome's 2-slot prerender cap on stray hovers
      // and scroll, unlike "eager".
      eagerness: "moderate",
    },
  ],
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="cs"
      className={`${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
      suppressHydrationWarning
    >
      <body className="ds-shell">
        <a href="#main-content" className="skip-link">
          Přeskočit na obsah
        </a>
        <Providers>
          <SiteHeader />
          <main id="main-content" tabIndex={-1} className="ds-main">
            {children}
          </main>
          <SiteFooter />
        </Providers>
        <script type="speculationrules" dangerouslySetInnerHTML={{ __html: speculationRules }} />
      </body>
    </html>
  );
}
