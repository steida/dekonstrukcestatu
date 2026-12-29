import * as stylex from "@stylexjs/stylex";
import type { Metadata } from "next";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import { PageHeader } from "@/components/PageHeader";
import { SectionHead } from "@/components/SectionHead";
import {
  DANOVA_REFORMA_DOC,
  DOPLNENI_DOC,
  getStaticPageMeta,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { CANONICAL_HOUSEHOLDS } from "@/lib/tax-reform-model/data";
import { layout } from "@/styles/layout";
import { link } from "@/styles/link";
import { list } from "@/styles/list";
import { text } from "@/styles/text";
import { tile } from "@/styles/tile";

export const metadata: Metadata = buildStaticPageMetadata(
  getStaticPageMeta("/publikace"),
);

export default function PublikacePage() {
  const taxArticles = [
    {
      url: DANOVA_REFORMA_DOC.url,
      title: DANOVA_REFORMA_DOC.title,
      description:
        DANOVA_REFORMA_DOC.cardDescription ?? DANOVA_REFORMA_DOC.description,
    },
    {
      url: DOPLNENI_DOC.url,
      title: DOPLNENI_DOC.shortTitle,
      description: DOPLNENI_DOC.cardDescription ?? DOPLNENI_DOC.description,
    },
    {
      url: "/danova-reforma/implementace",
      title: "Implementace pro Česko",
      description: `Sedm čísel v mantinelech EU, interaktivní kalkulačka pro ${CANONICAL_HOUSEHOLDS.length}\u00a0domácností i vlastní profil, srovnání daňových toků a otevřené právní a technické body přechodu.`,
    },
  ];

  const page = (
    <div {...stylex.props(layout.page)}>
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Publikace", path: "/publikace" },
        ]}
      />

      <PageHeader
        eyebrow="Vlajkové publikace"
        title="Publikace"
        lead={
          <>
            Hlavní programové a výzkumné texty Dekonstrukce státu – systematické
            návrhy, jak ubírat složitost státu. Kratší eseje, forenzní pitvy
            cizích studií a komentáře najdete na{" "}
            <a href="/blog" {...stylex.props(link.base)}>
              Blogu
            </a>
            .
          </>
        }
      />

      {/* Publikace 01: Daňová reforma */}
      <section {...stylex.props(layout.sectionCompact)}>
        <SectionHead
          title="01 · Daňová reforma"
          note={<>{taxArticles.length + VYZKUM_HR_STUDIES.length} textů</>}
        />

        <div
          {...stylex.props(list.stream, list.streamNoTop, list.streamPlainEnd)}
        >
          {taxArticles.map((doc) => (
            <article key={doc.url} {...stylex.props(list.streamItem)}>
              <h3 {...stylex.props(text.h3)}>
                <a href={doc.url} {...stylex.props(link.title)}>
                  {doc.title}
                </a>
              </h3>
              <p
                {...stylex.props(
                  text.body,
                  text.bodyMuted,
                  list.streamItemNote,
                )}
              >
                {doc.description}
              </p>
            </article>
          ))}

          <div {...stylex.props(list.streamItem)}>
            <h3 {...stylex.props(text.h3)}>
              <a href="/danova-reforma/vyzkum" {...stylex.props(link.title)}>
                Výzkum Hall–Rabushka (studie 01–
                {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})
              </a>
            </h3>
            <ul {...stylex.props(tile.grid, tile.grid2)}>
              {VYZKUM_HR_STUDIES.map((study) => (
                <li key={study.url}>
                  <a
                    href={study.url}
                    data-grid="tile"
                    {...stylex.props(
                      tile.base,
                      tile.solo,
                      stylex.defaultMarker(),
                    )}
                  >
                    <div
                      data-grid="tile__title"
                      {...stylex.props(
                        text.bl,
                        tile.title,
                        tile.titleSolo,
                        tile.titleInLink,
                      )}
                    >
                      <span {...stylex.props(tile.code)}>{study.code}</span>
                      {study.shortTitle}
                    </div>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Publikace 02: Manifest */}
      <section {...stylex.props(layout.sectionCompact)}>
        <SectionHead
          title="02 · Základní programový text"
          muted
          note={<>Pracovní návrh&#160;·&#160;2020</>}
        />

        <div
          {...stylex.props(list.stream, list.streamNoTop, list.streamPlainEnd)}
        >
          <article {...stylex.props(list.streamItem)}>
            <h3 {...stylex.props(text.h3)}>
              <a href="/manifest" {...stylex.props(link.title)}>
                Manifest dekonstrukce státu
              </a>
            </h3>
            <p
              {...stylex.props(text.body, text.bodyMuted, list.streamItemNote)}
            >
              Základní text o složitosti státu a rozdělení agend do menších
              částí vlastněných občany, včetně odpovědí na nejčastější námitky v
              listárně. Původní návrh brzy aktualizuji.
            </p>
          </article>
        </div>
      </section>

      {/* Na čem pracuji dál */}
      <section id="pripravuji">
        <SectionHead title="Připravuji" muted note="4 témata" />

        <ul {...stylex.props(list.stream, list.streamNoTop)}>
          <li {...stylex.props(list.streamItem)}>
            <h3 {...stylex.props(text.h3)}>
              Svobodné obce bez RUD a daně z nemovitostí
            </h3>
            <p
              {...stylex.props(text.body, text.bodyMuted, list.streamItemNote)}
            >
              Dvě pohlednice + vlastní obecní sazba{" "}
              <code {...stylex.props(text.mono)}>Y_obec</code> bez
              přerozdělovacích dotací.
            </p>
          </li>

          <li {...stylex.props(list.streamItem)}>
            <h3 {...stylex.props(text.h3)}>Asignační daně</h3>
            <p
              {...stylex.props(text.body, text.bodyMuted, list.streamItemNote)}
            >
              <em>
                „Co kdybychom lidem dali na výběr, jestli 10 % jejich daní půjde
                na dotace, nebo na důchody?“
              </em>{" "}
              – přímý protijed na moc lobbistů.
            </p>
          </li>

          <li {...stylex.props(list.streamItem)}>
            <h3 {...stylex.props(text.h3)}>
              Financování politických stran přímo voliči
            </h3>
            <p
              {...stylex.props(text.body, text.bodyMuted, list.streamItemNote)}
            >
              Státní příspěvek nedostávají strany, ale voliči – kdo chce, dá ho
              své straně; kdo nevolí, peníze si nechá.
            </p>
          </li>

          <li {...stylex.props(list.streamItem)}>
            <h3 {...stylex.props(text.h3)}>
              Manifest v2 &amp; jeho implementace
            </h3>
            <p
              {...stylex.props(text.body, text.bodyMuted, list.streamItemNote)}
            >
              Aktualizace původního návrhu a rozpracování otevřených bodů.
            </p>
          </li>
        </ul>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
