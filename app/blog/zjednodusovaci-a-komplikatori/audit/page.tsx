import type { Metadata } from "next";
import Link from "next/link";
import { Cz } from "@/components/Cz";
import { DocReaderLayout } from "@/components/DocReaderLayout";
import { ArticleJsonLd } from "@/components/JsonLd";
import {
  getPrevNext,
  PITVA_PAQ_ALL,
  PITVA_PAQ_ESSAY,
  PITVA_PAQ_MAIN,
} from "@/lib/documents";
import { getMarkdownReadingMinutes, renderMarkdownFile } from "@/lib/markdown";
import { buildDocMetadata } from "@/lib/metadata";

export const metadata: Metadata = buildDocMetadata(PITVA_PAQ_MAIN);

export default async function PitvaPaqAuditPage() {
  const { html, toc, wordCount, readingMinutes } = await renderMarkdownFile(
    PITVA_PAQ_MAIN.filePath,
    {
      customHeadingId: (text, defaultId) => {
        if (/^4\.4\b/.test(text)) return "katalog-12-chyb";
        return defaultId;
      },
    },
  );
  const essayReadingMinutes = getMarkdownReadingMinutes(
    PITVA_PAQ_ESSAY.filePath,
    { linkifyXHandles: true },
  );
  const { prev, next } = getPrevNext(PITVA_PAQ_ALL, PITVA_PAQ_MAIN.url);

  const quickJumpBox = (
    <Cz>
      <aside
        aria-label="Rychlá orientace v pitvě"
        className="ds-callout ds-callout--elevated no-print"
      >
        <p className="ds-body">
          <strong>
            {`Hledáte čtivý přehled (cca ${essayReadingMinutes} min)?`}
          </strong>{" "}
          <Link href="/blog/zjednodusovaci-a-komplikatori" className="ds-link">
            Zjednodušovači, komplikátoři a 224 stran Chytřejších daní{" "}
            <span aria-hidden="true">→</span>
          </Link>
        </p>
        <p className="ds-body">
          <strong>Chcete rovnou důkazy?</strong>{" "}
          <a href="#katalog-12-chyb" className="ds-link">
            Přeskočit na katalog 12 ověřených chyb v PDF{" "}
            <span aria-hidden="true">↓</span>
          </a>
        </p>
        <p className="ds-body">
          <strong>Hledáte fact-check k debatě v DVTV?</strong>{" "}
          <Link href="/blog/fact-check-danovy-raj-evropy" className="ds-link">
            Fact-check: Daňový ráj Evropy (PAQ, 11/2026){" "}
            <span aria-hidden="true">→</span>
          </Link>
        </p>
      </aside>
    </Cz>
  );

  return (
    <>
      <ArticleJsonLd
        doc={PITVA_PAQ_MAIN}
        type="ScholarlyArticle"
        wordCount={wordCount}
        breadcrumbs={[
          { name: "Domů", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: PITVA_PAQ_ESSAY.shortTitle, path: PITVA_PAQ_ESSAY.url },
          { name: "Hlavní forenzní syntéza", path: PITVA_PAQ_MAIN.url },
        ]}
      />
      <DocReaderLayout
        sectionKey="pitva"
        seriesLabel="Blog · Chytřejší daně (PAQ, CVF a IDEA)"
        sidebarTitle="Fact-checky & pitvy"
        sidebarItems={PITVA_PAQ_ALL}
        currentDoc={PITVA_PAQ_MAIN}
        html={html}
        toc={toc}
        readingMinutes={readingMinutes}
        headerNotice={quickJumpBox}
        prev={prev}
        next={next}
      />
    </>
  );
}
