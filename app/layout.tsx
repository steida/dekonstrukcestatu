import type { Metadata } from "next";
import { IBM_Plex_Mono, IBM_Plex_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { Providers } from "@/components/Providers";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SITE_URL } from "@/lib/documents";
import "./globals.css";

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
  description:
    "Nezávislý český think-tank Daniela Steigerwalda zaměřený na odstraňování složitosti státu, daňovou jednoduchost a srozumitelné institucionální reformy.",
  alternates: {
    types: {
      "application/rss+xml": [
        { url: "/rss.xml", title: "Dekonstrukce státu (RSS)" },
      ],
    },
  },
  openGraph: {
    type: "website",
    locale: "cs_CZ",
    url: SITE_URL,
    siteName: "Dekonstrukce státu",
    title: "Dekonstrukce státu",
    description:
      "Nezávislý think-tank zaměřený na složitost státu, daňovou reformu na dvě pohlednice a forenzní audity složitých daňových návrhů.",
    images: [
      {
        url: "/images/og-default.png",
        width: 1200,
        height: 630,
        alt: "Dekonstrukce státu — Nezávislý think-tank Daniela Steigerwalda",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@steidacz",
    creator: "@steidacz",
    title: "Dekonstrukce státu",
    description:
      "Nezávislý think-tank zaměřený na odstraňování složitosti státu a daňovou jednoduchost.",
    images: ["/images/og-default.png"],
  },
};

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
      </body>
    </html>
  );
}
