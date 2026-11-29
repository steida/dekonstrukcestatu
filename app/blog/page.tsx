import type { Metadata } from "next";
import Link from "next/link";
import { BlogStreamItem } from "@/components/BlogStreamItem";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { BLOG_FEED } from "@/lib/blog-feed";
import { PITVA_PAQ_CHAPTERS, PITVA_PAQ_ESSAY } from "@/lib/documents";
import { buildPageMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildPageMetadata({
  path: "/blog",
  title: "Blog",
  description:
    "Eseje, forenzní audity a fact-checky Dekonstrukce státu: daně, složitost státu, veřejné finance a rozbory daňových studií (včetně PAQ Research).",
  image: "/images/og-default.png",
  imageAlt: "Blog — Dekonstrukce státu",
});

export default function BlogPage() {
  const page = (
    <div className="ds-page">
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Eseje, audity a komentáře</p>
        <div className="ds-page-head__row">
          <h1 className="ds-h1">Blog</h1>
          <a href="/rss.xml" className="ds-btn-sm">
            RSS kanál
          </a>
        </div>
        <p className="ds-lead ds-lead--muted">
          Průběžné eseje, forenzní pitvy cizích studií a fact-checky k aktuálním
          návrhům. Hlavní programové a výzkumné texty najdete v sekci{" "}
          <Link href="/publikace" className="ds-link">
            Publikace
          </Link>
          .
        </p>
      </header>

      <div className="ds-stream ds-stream--no-top">
        {BLOG_FEED.map((entry) => (
          <BlogStreamItem key={entry.doc.url} entry={entry} variant="blog">
            {entry.doc === PITVA_PAQ_ESSAY && (
              <div className="ds-subblock">
                <p className="ds-eyebrow ds-eyebrow--muted">
                  Podkladový audit po kapitolách (01–06)
                </p>
                <ul className="ds-tile-grid ds-tile-grid--3">
                  {PITVA_PAQ_CHAPTERS.map((chapter) => (
                    <li key={chapter.url}>
                      <Link href={chapter.url} className="ds-tile">
                        <div className="ds-tile__title ds-bl">
                          <span className="ds-tile__code">{chapter.code}</span>
                          {chapter.shortTitle}
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </BlogStreamItem>
        ))}
      </div>
    </div>
  );

  return <Cz>{page}</Cz>;
}
