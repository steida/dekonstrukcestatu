import type { Metadata } from "next";
import Link from "next/link";
import { Cz } from "@/components/Cz";
import { BreadcrumbJsonLd } from "@/components/JsonLd";
import {
  DANOVA_REFORMA_DOC,
  DOPLNENI_DOC,
  getStaticPageMeta,
  VYZKUM_HR_STUDIES,
} from "@/lib/documents";
import { buildStaticPageMetadata } from "@/lib/metadata";
import { CANONICAL_HOUSEHOLDS } from "@/lib/tax-reform-model/data";

export const metadata: Metadata = buildStaticPageMetadata(getStaticPageMeta("/publikace"));

export default function PublikacePage() {
  const taxArticles = [
    {
      url: DANOVA_REFORMA_DOC.url,
      title: DANOVA_REFORMA_DOC.title,
      description: DANOVA_REFORMA_DOC.cardDescription ?? DANOVA_REFORMA_DOC.description,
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
    <div className="ds-page">
      <BreadcrumbJsonLd
        items={[
          { name: "Domů", path: "/" },
          { name: "Publikace", path: "/publikace" },
        ]}
      />

      <header className="ds-page-head">
        <p className="ds-eyebrow">Vlajkové publikace</p>
        <h1 className="ds-h1">Publikace</h1>
        <p className="ds-lead ds-lead--muted">
          Hlavní programové a výzkumné texty Dekonstrukce státu – systematické návrhy, jak ubírat
          složitost státu. Kratší eseje, forenzní pitvy cizích studií a komentáře najdete na{" "}
          <Link href="/blog" className="ds-link">
            Blogu
          </Link>
          .
        </p>
      </header>

      {/* Publikace 01: Daňová reforma */}
      <section className="ds-section--compact">
        <div className="ds-group-head">
          <h2 className="ds-eyebrow">01 · Daňová reforma</h2>
          <span className="ds-eyebrow ds-eyebrow--muted">
            {taxArticles.length + VYZKUM_HR_STUDIES.length} textů
          </span>
        </div>

        <div className="ds-stream ds-stream--no-top">
          {taxArticles.map((doc) => (
            <article key={doc.url} className="ds-stream__item">
              <h3 className="ds-h3">
                <Link href={doc.url} className="ds-title-link">
                  {doc.title}
                </Link>
              </h3>
              <p className="ds-body">{doc.description}</p>
            </article>
          ))}

          <div className="ds-stream__item">
            <h3 className="ds-h3">
              <Link href="/danova-reforma/vyzkum" className="ds-title-link">
                Výzkum Hall–Rabushka (studie 01–
                {String(VYZKUM_HR_STUDIES.length).padStart(2, "0")})&#160;
                <span aria-hidden="true">→</span>
              </Link>
            </h3>
            <ul className="ds-tile-grid ds-tile-grid--2">
              {VYZKUM_HR_STUDIES.map((study) => (
                <li key={study.url}>
                  <Link href={study.url} className="ds-tile">
                    <div className="ds-tile__title ds-bl">
                      <span className="ds-tile__code">{study.code}</span>
                      {study.shortTitle}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Publikace 02: Manifest */}
      <section className="ds-section--compact">
        <div className="ds-group-head">
          <h2 className="ds-eyebrow ds-eyebrow--ink-muted">02 · Základní programový text</h2>
          <span className="ds-eyebrow ds-eyebrow--muted">Pracovní návrh&#160;·&#160;2020</span>
        </div>

        <div className="ds-stream ds-stream--no-top">
          <article className="ds-stream__item">
            <h3 className="ds-h3">
              <Link href="/manifest" className="ds-title-link">
                Manifest dekonstrukce státu
              </Link>
            </h3>
            <p className="ds-body">
              Základní text o složitosti státu a rozdělení agend do menších částí vlastněných
              občany, včetně odpovědí na nejčastější námitky v listárně. Původní návrh brzy
              aktualizuji.
            </p>
          </article>
        </div>
      </section>

      {/* Na čem pracuji dál */}
      <section id="pripravuji">
        <div className="ds-group-head">
          <h2 className="ds-eyebrow ds-eyebrow--ink-muted">Připravuji</h2>
          <span className="ds-eyebrow ds-eyebrow--muted">4 témata</span>
        </div>

        <ul className="ds-stream ds-stream--no-top">
          <li className="ds-stream__item">
            <h3 className="ds-h3">Svobodné obce bez RUD a daně z nemovitostí</h3>
            <p className="ds-body">
              Dvě pohlednice + vlastní obecní sazba <code className="ds-mono">Y_obec</code> bez
              přerozdělovacích dotací.
            </p>
          </li>

          <li className="ds-stream__item">
            <h3 className="ds-h3">Asignační daně</h3>
            <p className="ds-body">
              <em>
                „Co kdybychom lidem dali na výběr, jestli 10 % jejich daní půjde na dotace, nebo na
                důchody?“
              </em>{" "}
              – přímý protijed na moc lobbistů.
            </p>
          </li>

          <li className="ds-stream__item">
            <h3 className="ds-h3">Financování politických stran přímo voliči</h3>
            <p className="ds-body">
              Státní příspěvek nedostávají strany, ale voliči – kdo chce, dá ho své straně; kdo
              nevolí, peníze si nechá.
            </p>
          </li>

          <li className="ds-stream__item">
            <h3 className="ds-h3">Manifest v2 &amp; jeho implementace</h3>
            <p className="ds-body">Aktualizace původního návrhu a rozpracování otevřených bodů.</p>
          </li>
        </ul>
      </section>
    </div>
  );

  return <Cz>{page}</Cz>;
}
