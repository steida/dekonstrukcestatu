import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { ExternalLink } from "@/components/ExternalLink";
import {
  buildBreadcrumbList,
  JsonLd,
  ORGANIZATION_LD,
} from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import { SelfHostedVideo } from "@/components/SelfHostedVideo";
import type { RelatedVideoLink } from "@/components/SelfHostedVideoPage";
import { SiteLink } from "@/components/SiteLink";
import { getStaticPageMeta, SITE_URL } from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import {
  KEYNES_VS_HAYEK_PATH,
  VIDEO_KEYNES_HAYEK_1,
  VIDEO_KEYNES_HAYEK_2,
  videoAssetUrl,
  type VideoSpec,
} from "@/lib/videos";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { text } from "@/styles/text";
import { sizes } from "@/styles/tokens.stylex";

const PAGE_META = getStaticPageMeta(KEYNES_VS_HAYEK_PATH);

export const metadata: Metadata = buildStaticPageMetadata(PAGE_META);

const styles = stylex.create({
  introBlock: {
    marginBlockEnd: sizes["--v-2"],
  },
  videoIntro: {
    marginBlockEnd: sizes["--v-1"],
  },
  relatedItem: {
    paddingBlock: sizes["--v-1"],
  },
  relatedNote: {
    marginBlockStart: 0,
  },
});

const EPISODES = [
  {
    video: VIDEO_KEYNES_HAYEK_1,
    sectionTitle: "1. díl – Fear the Boom and Bust (2010)",
    sectionNote: VIDEO_KEYNES_HAYEK_1.durationLabel,
    summary:
      "První souboj řeší hospodářský cyklus: proč vzniká boom a krach, co dělají uměle nízké úrokové sazby s chybnými investicemi a zda z krize pomohou vládní stimuly.",
  },
  {
    video: VIDEO_KEYNES_HAYEK_2,
    sectionTitle: "2. díl – Fight of the Century (2011)",
    sectionNote: VIDEO_KEYNES_HAYEK_2.durationLabel,
    summary:
      "Druhé kolo míří na vládní výdaje, mýtus válečné prosperity, zachraňování bank a otázku, kdo má ve složité ekonomice plánovat za koho.",
  },
] as const;

const RELATED: readonly RelatedVideoLink[] = [
  {
    eyebrow: "Esej · Inflace a chybné investice",
    title: "Proč stát daní už zdaněné",
    href: "/blog/proc-stat-dani-uz-zdanene",
    note: "Jak kombinace inflace, dvojího zdanění úspor a daňových výjimek křiví investice v Česku.",
  },
  {
    eyebrow: "Vlajkový návrh Dekonstrukce státu",
    title: "Daňová reforma na dvě pohlednice",
    href: "/danova-reforma",
    note: "Jak nahradit pět set stran daňových zákonů dvěma parametry (X\u00a0a\u00a0Y\u00a0%) bez dvojího zdanění úspor a investic.",
  },
  {
    eyebrow: "Přehled vystoupení",
    title: "Média, rozhovory a přednášky",
    href: "/media",
    note: "Zpět na kompletní přehled filmů, debat, rozhovorů a přednášek.",
  },
];

function buildVideoObjectLd(video: VideoSpec) {
  return {
    "@type": "VideoObject",
    name: video.title,
    description: video.description,
    url: `${SITE_URL}${KEYNES_VS_HAYEK_PATH}#${video.anchorId}`,
    contentUrl: videoAssetUrl(
      video.slug,
      video.sources[video.sources.length - 1].file,
    ),
    thumbnailUrl: videoAssetUrl(video.slug, video.ogImage),
    uploadDate: video.uploadDate,
    dateCreated: video.dateCreated,
    duration: video.durationIso,
    inLanguage: video.inLanguage,
    creator: {
      "@type": "Organization",
      name: video.creatorName,
      ...(video.creatorUrl ? { url: video.creatorUrl } : {}),
    },
    publisher: ORGANIZATION_LD,
  };
}

export default function KeynesVsHayekPage() {
  return (
    <div {...stylex.props(layout.page)}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            buildVideoObjectLd(VIDEO_KEYNES_HAYEK_1),
            buildVideoObjectLd(VIDEO_KEYNES_HAYEK_2),
            buildBreadcrumbList([
              { name: "Domů", path: "/" },
              { name: "Média", path: "/media" },
              { name: "Keynes vs. Hayek", path: KEYNES_VS_HAYEK_PATH },
            ]),
          ],
        }}
      />

      <PageHeader
        eyebrow="Ekonomická klasika · EconStories, 2010–2011"
        title="Keynes vs. Hayek"
        lead={
          <Cz>
            Dva hlavní tábory moderní ekonomie v patnácti minutách rapu – bez
            reklam a s českými titulky.
          </Cz>
        }
      />

      <section
        aria-label="Kontext k videím"
        {...stylex.props(layout.narrow, layout.narrowLeft, styles.introBlock)}
      >
        <p {...stylex.props(text.body, text.paragraph)}>
          <Cz>
            Dvojici rapových soubojů natočili v letech 2010 a 2011 americký
            režisér{" "}
          </Cz>
          <ExternalLink href="https://x.com/JohnPapola" style={link.base}>
            John Papola
          </ExternalLink>
          <Cz> a ekonom </Cz>
          <ExternalLink href="https://x.com/EconTalker" style={link.base}>
            Russ Roberts
          </ExternalLink>
          <Cz>
            {" "}
            (EconStories). Místo učebnicových grafů staví proti sobě{" "}
            <ExternalLink
              href="https://en.wikipedia.org/wiki/John_Maynard_Keynes"
              style={link.base}
            >
              Johna Maynarda Keynese
            </ExternalLink>
            {" a\u00a0"}
            <ExternalLink
              href="https://en.wikipedia.org/wiki/Friedrich_Hayek"
              style={link.base}
            >
              Friedricha Augusta Hayeka
            </ExternalLink>{" "}
            – dva myslitele, jejichž spor dodnes určuje, jak vlády a centrální
            banky reagují na krize.
          </Cz>
        </p>
        <p {...stylex.props(text.body, text.paragraph)}>
          <Cz>
            Keynes věřil, že když ekonomika zpomalí, má ji stát nakopnout výdaji
            na dluh a nízkými sazbami – a v dobrých časech dluh zase splatit.
            Hayek varoval, že právě levné peníze a zásahy shora pokřivují ceny,
            vyrábějí chybné investice a připravují další krach, protože složitou
            ekonomiku z centra nikdo uřídit nedokáže. Dnes už jsme ale jinde:
            kdyby se stát zadlužoval jen za krize, bylo by to ještě krásné – v
            praxi politici z Keynese převzali jen první půlku a na dluh
            hospodaří i v dobách růstu. <em>Dekonstrukce státu</em> ukazuje, jak
            tenhle spor vypadá v Česku – v daních, inflaci i fiskální mlze.
          </Cz>
        </p>
      </section>

      {EPISODES.map((episode) => (
        <section
          key={episode.video.id}
          id={episode.video.anchorId}
          {...stylex.props(
            layout.narrow,
            layout.narrowLeft,
            layout.sectionCompact,
            layout.sectionAnchor,
          )}
        >
          <SectionHead
            title={<Cz>{episode.sectionTitle}</Cz>}
            note={episode.sectionNote}
          />
          <p
            {...stylex.props(text.body, list.streamItemNote, styles.videoIntro)}
          >
            <Cz>{episode.summary}</Cz>
          </p>
          <SelfHostedVideo video={episode.video} variant="page" />
        </section>
      ))}

      <section
        {...stylex.props(layout.narrow, layout.narrowLeft, layout.continuation)}
      >
        <SectionHead title="Kam pokračovat" />

        <ul {...stylex.props(list.stream, list.streamNoTop)}>
          {RELATED.map((item) => (
            <li
              key={item.href}
              {...stylex.props(list.streamItem, styles.relatedItem)}
            >
              <p
                data-grid="eyebrow"
                {...stylex.props(text.eyebrow, text.eyebrowMuted)}
              >
                <Cz>{item.eyebrow}</Cz>
              </p>
              <h3 {...stylex.props(text.h3, text.headingAfterMeta)}>
                <SiteLink href={item.href} style={link.title} icon="↗">
                  <Cz>{item.title}</Cz>
                </SiteLink>
              </h3>
              <p
                {...stylex.props(
                  text.body,
                  text.bodyMuted,
                  list.streamItemNote,
                  styles.relatedNote,
                )}
              >
                <Cz>{item.note}</Cz>
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
