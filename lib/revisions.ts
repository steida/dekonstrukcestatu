// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

/**
 * Kurátorovaná evidence věcných aktualizací a oprav živých dokumentů.
 *
 * Pravidlo: sem patří jen věcné změny čísel, tvrzení, závěrů či metodiky, které
 * mění smysl nebo řád (případně nová sekce či nástroj) – v takovém případě
 * zapište ve stejném commitu 1 záznam a slaďte `modifiedIsoDate` u dotčených
 * dokumentů v `lib/documents.ts` (u změny citovatelného čísla vždy staré → nové
 * a důvod). Drobné zpřesnění zaokrouhlení, aproximace či popisku grafu při
 * nezměněném závěru, stejně jako překlepy, stylistika, CSS a refaktoring,
 * zůstává jen ve veřejné git historii.
 */

import {
  Boolean,
  NonEmptyTrimmedString1000,
  PositiveInt,
  array,
  brand,
  err,
  nonEmptyArray,
  object,
  ok,
  optional,
  union,
  type TypeError,
} from "@evolu/common";
import {
  AnchorId,
  HttpsUrl,
  IsoTimestamp,
  NonEmptyTrimmedString160,
  PlainDateIso,
  RevisionId,
  SiteAnchorPath,
  SitePath,
  parseOrThrow,
  type SiteHref,
} from "./types.ts";

export const REVISIONS_LAUNCH_DATE: PlainDateIso =
  PlainDateIso.orThrow("2026-12-23");
export const GITHUB_REPO_URL: HttpsUrl = HttpsUrl.orThrow(
  "https://github.com/steida/dekonstrukcestatu",
);

export const RevisionKind = union("Aktualizace", "Oprava");
export type RevisionKind = typeof RevisionKind.Output;

export const RevisionTarget = object({
  /** Cesta stránky bez fragmentu (např. `"/danova-reforma/doplneni"`). */
  url: SitePath,
  /** Volitelné HTML `id` prvku na cílové stránce (bez `"#"`). */
  anchor: optional(AnchorId),
});
export type RevisionTarget = typeof RevisionTarget.Output;

const RevisionFields = object({
  /** Stabilní ASCII ID (`#id` na `/novinky` a RSS `<guid>`). Po zveřejnění neměnit. */
  id: RevisionId,
  /** Kalendářní datum změny (`YYYY-MM-DD`). */
  isoDate: PlainDateIso,
  /** Explicitní ISO časové razítko s časovou zónou (pro RSS `<pubDate>` a řazení v rámci dne). */
  publishedTime: IsoTimestamp,
  kind: RevisionKind,
  /** Primární cíl odkazovaný z `/novinky` a úvodní stránky. */
  target: RevisionTarget,
  /** Další stránky, které tuto změnu vypíší ve své sekci `#zmeny`. */
  alsoAffects: optional(nonEmptyArray(array(RevisionTarget))),
  /** Krátký titulek zobrazovaný na `/novinky`, úvodní stránce a v RSS `<title>`. */
  title: NonEmptyTrimmedString160,
  /** Věcné shrnutí (u čísel: staré → nové + důvod; u oprav: co se změnilo). */
  summary: NonEmptyTrimmedString1000,
  /** Zda je revize dostatečně zásadní pro výběr do 3řádkového přehledu na úvodní stránce (výchozí: `false` pro `Aktualizace` i `Oprava`). */
  major: optional(Boolean),
  /** Zda záznam zveřejnit v `/rss.xml` (pole je povinné; hodnota `true` se vyžaduje u `major: true` od `REVISIONS_LAUNCH_DATE`, u menších revizí lze zvolit `false`). */
  includeInRss: Boolean,
  /** Volitelné číslo GitHub issue, pokud chybu nahlásil čtenář. */
  issue: optional(PositiveInt),
});

export interface RevisionError extends TypeError<"Revision"> {
  readonly id: RevisionId;
  readonly reason: "PublishedTimeDateMismatch" | "DuplicateTargetUrl";
  readonly detail: string;
}

export const Revision = brand(
  "Revision",
  RevisionFields,
  (rev) => {
    if (!rev.publishedTime.startsWith(`${rev.isoDate}T`)) {
      return err<RevisionError>({
        type: "Revision",
        id: rev.id,
        reason: "PublishedTimeDateMismatch",
        detail: `${rev.publishedTime} vs ${rev.isoDate}`,
      });
    }
    if (rev.alsoAffects !== undefined) {
      const seenUrls = new Set<SitePath>([rev.target.url]);
      for (const extra of rev.alsoAffects) {
        if (seenUrls.has(extra.url)) {
          return err<RevisionError>({
            type: "Revision",
            id: rev.id,
            reason: "DuplicateTargetUrl",
            detail: extra.url,
          });
        }
        seenUrls.add(extra.url);
      }
    }
    return ok();
  },
  (error) =>
    error.reason === "PublishedTimeDateMismatch"
      ? `Revize "${error.id}" má publishedTime s jiným datem než isoDate (${error.detail}).`
      : `Revize "${error.id}" má duplicitní cílovou URL "${error.detail}" mezi target a alsoAffects.`,
);
export type Revision = typeof Revision.Output;

/** Kurátorovaný seznam věcných aktualizací a oprav seřazený od nejnovějších (evidováno od 23. 12. 2026). */
export const REVISIONS: readonly Revision[] = parseOrThrow(
  array(Revision),
  [
    {
      id: "2026-12-24-dane-typografie-stylex",
      isoDate: "2026-12-24",
      publishedTime: "2026-12-24T19:40:00+01:00",
      kind: "Aktualizace",
      target: {
        url: "/blog/dane-typografie-a-maly-princ",
        anchor: "pod-kapotou-pro-webdesignery",
      },
      title: "Typografie a Malý princ: web běží na StyleX",
      summary:
        "Technický epilog popisuje přechod z ručně psaného CSS na StyleX. Velikost vlastního CSS se mění ze zhruba 11 KB na zhruba 23 KB (brotli), hlavně kvůli kalkulačce a filmu. Opraven je i popis linek, barev v ukázkách kódu a toho, co na webu potřebuje JavaScript.",
      includeInRss: false,
    },
    {
      id: "2026-12-24-proc-stat-dani-uz-zdanene-malinvestice",
      isoDate: "2026-12-24",
      publishedTime: "2026-12-24T11:25:00+01:00",
      kind: "Aktualizace",
      target: {
        url: "/blog/proc-stat-dani-uz-zdanene",
        anchor: "skryta-skoda-chybne-investice",
      },
      title:
        "Proč stát daní už zdaněné: doplněny chybné investice (malinvestments)",
      summary:
        "Doplněna nová sekce Skrytá škoda: chybné investice (měnové malinvestments a daňové zkreslení alokace kapitálu včetně poznámky č. 6 k Misesovi a Hayekovi) a zpřesněny dvě výhody inflace pro členy státu v bodě 4.",
      includeInRss: false,
    },
  ],
  "REVISIONS",
);

export function formatRevisionTargetHref(target: RevisionTarget): SiteHref {
  return target.anchor
    ? SiteAnchorPath.orThrow(`${target.url}#${target.anchor}`)
    : target.url;
}

export function getRevisionTargets(
  revision: Revision,
): readonly RevisionTarget[] {
  return revision.alsoAffects
    ? [revision.target, ...revision.alsoAffects]
    : [revision.target];
}

export function getRevisionsForUrl(url: SitePath): readonly Revision[] {
  return REVISIONS.filter((revision) =>
    getRevisionTargets(revision).some((target) => target.url === url),
  );
}

export function getRevisionAnchorForUrl(
  revision: Revision,
  url: SitePath,
): AnchorId | undefined {
  return getRevisionTargets(revision).find((target) => target.url === url)
    ?.anchor;
}

export function getGithubFileHistoryUrl(repoRelativePath: string): HttpsUrl {
  return HttpsUrl.orThrow(
    `${GITHUB_REPO_URL}/commits/main/${repoRelativePath}`,
  );
}
