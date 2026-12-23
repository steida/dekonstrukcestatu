"use client";

// Copyright (c) 2026 Daniel Steigerwald – Dekonstrukce státu
// https://www.dekonstrukcestatu.cz/danova-reforma/implementace
// https://github.com/steida/dekonstrukcestatu
// SPDX-License-Identifier: MIT

import {
  type FC,
  Fragment,
  memo,
  type ReactNode,
  type RefObject,
  type SyntheticEvent,
  useEffect,
  useEffectEvent,
  useMemo,
  useRef,
  useState,
} from "react";
import { ExternalLink } from "@/components/ExternalLink";
import {
  InteractivePostcards,
  MAX_CHILDREN,
  MoneyInput,
  fmtCleanDec,
  fmtInt,
  fmtKc,
  fmtPct,
} from "@/components/InteractivePostcards";
import { NBSP, czechNbsp } from "@/lib/czech-typography";
import { replaceUrl } from "@/lib/history";
import {
  BALANCE_NEUTRAL_BAND_MLD,
  CALCULATOR_URL_PARAM_KEYS,
  DEFAULT_PETADVACITKY_CONFIG,
  DEMOGRAPHY_2026,
  EU_TAX_QUOTA_2025,
  HEALTH_DISJOINT_GROUPS_2026,
  HealthAdultMonthly,
  HealthChildWeight,
  LAW_2026,
  MACRO_2026,
  POLITICIAN_GUIDE_SCENARIOS,
  PensionTaxRate,
  VatRate,
  XChildYearly,
  XWorkerYearly,
  YRate,
  evaluateCustomProfile,
  formatConfigToQuery,
  parseConfigFromQuery,
  runTaxReformCalculator,
  type CustomProfileInput,
  type EuTaxQuotaCountry,
  type HouseholdGroup,
  type HouseholdImpactResult,
  type OsvcLumpSumRate,
  type SevenNumberConfig,
} from "@/lib/tax-reform-model";
import type {
  HighlightedModelSourceFile,
  ModelSourceMeta,
} from "@/lib/tax-reform-model/source-code";
import "./TaxReformCalculator.css";

export interface TaxReformCalculatorProps {
  modelMeta: ModelSourceMeta;
  postcardsIntro?: ReactNode;
  postcardsBridge: ReactNode;
  politicalRealityHeading?: string;
  politicalRealityNote?: ReactNode;
}

const staticNbspCache = new Map<string, string>();

/** Memoized Czech typography pass for static / finite-set UI strings. */
function staticNbsp(text: string): string {
  const cached = staticNbspCache.get(text);
  if (cached !== undefined) return cached;
  const formatted = czechNbsp(text);
  if (staticNbspCache.size < 256) {
    staticNbspCache.set(text, formatted);
  }
  return formatted;
}

const CHILDREN_OPTIONS = Array.from({ length: MAX_CHILDREN + 1 }, (_, n) => n);

function fmtSignedKc(n: number): string {
  const rounded = Math.round(n);
  if (rounded === 0) return `0${NBSP}Kč`;
  const sign = rounded > 0 ? "+" : "−";
  return `${sign}${fmtInt(Math.abs(rounded))}${NBSP}Kč`;
}

function fmtNumDec(n: number, decimals = 1): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const body = decPart !== undefined ? `${grouped},${decPart}` : grouped;
  return `${n < 0 ? "−" : ""}${body}`;
}

function fmtMld(n: number, decimals = 0): string {
  const fixed = Math.abs(n).toFixed(decimals);
  const [intPart, decPart] = fixed.split(".");
  const grouped = intPart!.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
  const body = decPart !== undefined ? `${grouped},${decPart}` : grouped;
  return `${n < -0.05 ? "−" : ""}${body}${NBSP}mld.`;
}

function fmtSignedMld(n: number, decimals = 0): string {
  const threshold = decimals === 0 ? 0.5 : 0.05;
  if (Math.abs(n) < threshold) return fmtMld(0, decimals);
  const sign = n > 0 ? "+" : "−";
  return `${sign}${fmtMld(Math.abs(n), decimals)}`;
}

function fmtSignedShort(n: number): string {
  return fmtSignedMld(n, 0).replace(`${NBSP}mld.`, "");
}

function fmtSignedPp(n: number): string {
  if (Math.abs(n) < 0.05) return `0,0${NBSP}b.`;
  return `${n > 0 ? "+" : "−"}${Math.abs(n).toFixed(1).replace(".", ",")}${NBSP}b.`;
}

function fmtSignedRangeMld(cons: number, hr: number, decimals: number): string {
  if (Math.abs(hr - cons) < 0.5) {
    return fmtSignedMld((cons + hr) / 2, decimals);
  }
  const left = fmtSignedMld(cons, decimals).replace(`${NBSP}mld.`, "");
  const right = fmtSignedMld(hr, decimals);
  return `${left}${NBSP}až${NBSP}${right}`;
}

function fmtUnsignedRangeMld(cons: number, hr: number): string {
  if (Math.abs(hr - cons) < 0.5) {
    return `${fmtInt((cons + hr) / 2)}${NBSP}mld.`;
  }
  return `${fmtInt(cons)}–${fmtInt(hr)}${NBSP}mld.`;
}

function signedCardTone(
  val: number | null | undefined,
  nonComparable = false,
): { card: string; val: string } {
  if (nonComparable || val == null) {
    return { card: "", val: "ds-calc__blue" };
  }
  const rounded = Math.round(val);
  if (rounded > 0) return { card: "ds-calc__me-card--highlight-pos", val: "ds-calc__pos" };
  if (rounded < 0) return { card: "ds-calc__me-card--highlight-neg", val: "ds-calc__neg" };
  return { card: "", val: "" };
}

const Chevron: FC = () => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    className="ds-calc__chev"
    aria-hidden="true"
  >
    <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const modelSourceHtmlCache = new Map<string, string>();

interface LazyModelSourceDetailsProps {
  src: string;
  githubHref: string;
  ariaLabel: string;
  summary: ReactNode;
}

const LazyModelSourceDetails: FC<LazyModelSourceDetailsProps> = memo(
  ({ src, githubHref, ariaLabel, summary }) => {
    const [html, setHtml] = useState<string | null>(() => modelSourceHtmlCache.get(src) ?? null);
    const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
    const detailsRef = useRef<HTMLDetailsElement>(null);
    const abortRef = useRef<AbortController | null>(null);

    const loadSource = () => {
      if (html !== null || status === "loading") return;
      const cached = modelSourceHtmlCache.get(src);
      if (cached !== undefined) {
        setHtml(cached);
        return;
      }
      setStatus("loading");
      const controller = new AbortController();
      abortRef.current = controller;
      void (async () => {
        try {
          const res = await fetch(src, { signal: controller.signal });
          if (!res.ok) throw new Error(`HTTP ${String(res.status)}`);
          const payload = (await res.json()) as HighlightedModelSourceFile;
          if (typeof payload.html !== "string") throw new Error("Invalid source payload");
          modelSourceHtmlCache.set(src, payload.html);
          setHtml(payload.html);
          setStatus("idle");
        } catch (err: unknown) {
          if (err instanceof DOMException && err.name === "AbortError") return;
          setStatus("error");
        }
      })();
    };

    const loadIfAlreadyOpen = useEffectEvent(() => {
      if (detailsRef.current?.open) {
        loadSource();
      }
    });

    useEffect(() => {
      loadIfAlreadyOpen();
      return () => {
        abortRef.current?.abort();
      };
    }, []);

    const handleToggle = (e: SyntheticEvent<HTMLDetailsElement>) => {
      if (!e.currentTarget.open) return;
      loadSource();
    };

    return (
      <details ref={detailsRef} className="ds-calc__details" onToggle={handleToggle}>
        <summary className="ds-calc__summary">
          <span>{summary}</span>
          <Chevron />
        </summary>
        {html !== null ? (
          <section
            className="ds-calc__code-scroll"
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- Keyboard scrolling for overflow code container (WCAG 2.1.1)
            tabIndex={0}
            aria-label={ariaLabel}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        ) : (
          <div className="ds-calc__details-body">
            <p className="ds-calc__me-note">
              {status === "error" ? (
                <>
                  Zdrojový kód se nepodařilo načíst. Otevřete jej přímo na{" "}
                  <ExternalLink href={githubHref} className="ds-link">
                    GitHubu
                  </ExternalLink>
                  .
                </>
              ) : (
                <>
                  Načítám zdrojový kód… (nebo zobrazit přímo na{" "}
                  <ExternalLink href={githubHref} className="ds-link">
                    GitHubu
                  </ExternalLink>
                  )
                </>
              )}
            </p>
          </div>
        )}
      </details>
    );
  },
);
LazyModelSourceDetails.displayName = "LazyModelSourceDetails";

interface KpiLiveAnnouncerProps {
  announcement: string;
  config: SevenNumberConfig;
  initialHydratedQueryRef: RefObject<string | null>;
}

const KpiLiveAnnouncer: FC<KpiLiveAnnouncerProps> = memo(
  ({ announcement, config, initialHydratedQueryRef }) => {
    const [liveSummary, setLiveSummary] = useState("");
    const hasMountedRef = useRef(false);

    useEffect(() => {
      if (!hasMountedRef.current) {
        hasMountedRef.current = true;
        return;
      }
      if (
        initialHydratedQueryRef.current !== null &&
        initialHydratedQueryRef.current === formatConfigToQuery(config)
      ) {
        initialHydratedQueryRef.current = null;
        return;
      }
      initialHydratedQueryRef.current = null;
      const timer = window.setTimeout(() => {
        setLiveSummary(announcement);
      }, 350);
      return () => {
        window.clearTimeout(timer);
      };
    }, [announcement, config, initialHydratedQueryRef]);

    return (
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {liveSummary}
      </output>
    );
  },
);
KpiLiveAnnouncer.displayName = "KpiLiveAnnouncer";

const ROLE_OPTIONS: readonly { kind: HouseholdGroup; label: string }[] = [
  { kind: "employee", label: "Zaměstnanec" },
  { kind: "osvc_pausal", label: "OSVČ paušální daň" },
  { kind: "osvc_expenses", label: "OSVČ výdaje / paušál" },
  { kind: "sro_owner", label: "Majitel s. r. o." },
  { kind: "pensioner", label: "Důchodce" },
];

type HouseholdTableGroupKey =
  | "families_pensioners"
  | "employees_no_children"
  | "entrepreneurs_no_children";

const HOUSEHOLD_TABLE_GROUPS: readonly {
  readonly key: HouseholdTableGroupKey;
  readonly label: string;
}[] = [
  { key: "families_pensioners", label: "Rodiny s dětmi a důchodci" },
  { key: "employees_no_children", label: "Zaměstnanci bez dětí" },
  { key: "entrepreneurs_no_children", label: "Podnikatelé bez dětí" },
];

function getHouseholdTableGroup(h: HouseholdImpactResult): HouseholdTableGroupKey {
  if (h.children > 0 || h.group === "pensioner") {
    return "families_pensioners";
  }
  switch (h.group) {
    case "employee":
      return "employees_no_children";
    case "osvc_pausal":
    case "osvc_expenses":
    case "sro_owner":
      return "entrepreneurs_no_children";
  }
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

type SliderKey = "y" | "vat" | "pen" | "xw" | "xc" | "zp" | "zpc";

const CZ_QUOTA_2025 = EU_TAX_QUOTA_2025.postCommunist.find((c) => c.isCzechia);
if (!CZ_QUOTA_2025) {
  throw new Error("EU_TAX_QUOTA_2025.postCommunist is missing Czechia");
}
const IE_QUOTA_2025 = EU_TAX_QUOTA_2025.western.find((c) => c.code === "IE");
if (!IE_QUOTA_2025) {
  throw new Error("EU_TAX_QUOTA_2025.western is missing Ireland");
}
const CZ_VS_POST_COMM_PP =
  Math.round((CZ_QUOTA_2025.pct - EU_TAX_QUOTA_2025.postCommunistAvgPct) * 10) / 10;
const CZ_VS_POST_COMM_TEXT =
  CZ_VS_POST_COMM_PP === 0
    ? "leží přesně na něm"
    : `leží jen o ${Math.abs(CZ_VS_POST_COMM_PP).toFixed(1).replace(".", ",")} procentního bodu ${
        CZ_VS_POST_COMM_PP > 0 ? "nad ním" : "pod ním"
      }`;
const POST_COMMUNIST_WITH_CZ2026: readonly EuTaxQuotaCountry[] = [
  ...EU_TAX_QUOTA_2025.postCommunist.map((c) =>
    c.isCzechia ? { ...c, name: `Česko ${EU_TAX_QUOTA_2025.year} (Eurostat)` } : c,
  ),
  {
    code: "CZ2026",
    name: `Česko 2026 bez reformy (výhled MF${NBSP}ČR)`,
    pct: MACRO_2026.todayTaxToGdpEsaPct,
    isCzechia: true as const,
  },
].toSorted((a, b) => b.pct - a.pct);

type QuotaListRow = { kind: "country"; country: EuTaxQuotaCountry } | { kind: "live"; pct: number };

function withLiveQuotaRow(
  countries: readonly EuTaxQuotaCountry[],
  livePct: number,
): QuotaListRow[] {
  const rows: QuotaListRow[] = [];
  let inserted = false;
  for (const country of countries) {
    if (!inserted && livePct >= country.pct) {
      rows.push({ kind: "live", pct: livePct });
      inserted = true;
    }
    rows.push({ kind: "country", country });
  }
  if (!inserted) {
    rows.push({ kind: "live", pct: livePct });
  }
  return rows;
}

interface SliderDef {
  key: SliderKey;
  id: string;
  label: string;
  chipLabel: string;
  valueText: string;
  chipValue: string;
  valueUnit: "pct" | "amount";
  ariaLabel: string;
  ariaValueText: string;
  min: number;
  max: number;
  step: number;
  value: number;
  onChange: (rawValue: number) => void;
}

function mergeCalculatorSearch(currentSearch: string, configQuery: string): string {
  const params = new URLSearchParams(currentSearch);
  for (const key of CALCULATOR_URL_PARAM_KEYS) {
    params.delete(key);
  }
  if (configQuery) {
    for (const [key, value] of new URLSearchParams(configQuery)) {
      params.set(key, value);
    }
  }
  const serialized = params.toString();
  return serialized ? `?${serialized}` : "";
}

function isSameConfig(a: SevenNumberConfig, b: SevenNumberConfig): boolean {
  return (
    a.yRate === b.yRate &&
    a.vatRate === b.vatRate &&
    a.xWorkerYearly === b.xWorkerYearly &&
    a.xChildYearly === b.xChildYearly &&
    a.healthAdultMonthly === b.healthAdultMonthly &&
    a.healthChildWeight === b.healthChildWeight &&
    a.pensionTaxRate === b.pensionTaxRate &&
    a.exciseMode === b.exciseMode
  );
}

export const TaxReformCalculator: FC<TaxReformCalculatorProps> = ({
  modelMeta,
  postcardsIntro,
  postcardsBridge,
  politicalRealityHeading,
  politicalRealityNote,
}) => {
  const [config, setConfig] = useState<SevenNumberConfig>(DEFAULT_PETADVACITKY_CONFIG);
  const [activeMobileSlider, setActiveMobileSlider] = useState<SliderKey>("xw");
  const [mobilePickerOpen, setMobilePickerOpen] = useState<boolean>(false);
  const [showRealAfterVat, setShowRealAfterVat] = useState<boolean>(true);
  const [includePrivateSaving, setIncludePrivateSaving] = useState<boolean>(false);
  const [expandedRows, setExpandedRows] = useState<ReadonlySet<string>>(() => new Set());
  const [copiedShareUrl, setCopiedShareUrl] = useState<boolean>(false);
  const hasHydratedUrlRef = useRef<boolean>(false);
  const initialHydratedQueryRef = useRef<string | null>(null);
  const lastSearchRef = useRef<string>("");
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deckRef = useRef<HTMLDivElement>(null);
  const mobileParamBtnRef = useRef<HTMLButtonElement>(null);
  const tableSegRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobilePickerOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (deckRef.current && !deckRef.current.contains(e.target as Node)) {
        setMobilePickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMobilePickerOpen(false);
        mobileParamBtnRef.current?.focus();
      }
    };
    const onFocusIn = (e: FocusEvent) => {
      if (deckRef.current && e.target instanceof Node && !deckRef.current.contains(e.target)) {
        setMobilePickerOpen(false);
      }
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("focusin", onFocusIn);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("focusin", onFocusIn);
    };
  }, [mobilePickerOpen]);

  useEffect(() => {
    // Back, Forward and reload restore the scroll position, so they must not scroll.
    const [navigation] = performance.getEntriesByType(
      "navigation",
    ) as PerformanceNavigationTiming[];
    const scrollToCalculator = navigation?.type === "navigate";

    const applyFromSearch = (isInitial: boolean) => {
      const parsed = parseConfigFromQuery(window.location.search);
      if (parsed.hasParams) {
        if (isInitial && !isSameConfig(DEFAULT_PETADVACITKY_CONFIG, parsed.config)) {
          initialHydratedQueryRef.current = formatConfigToQuery(parsed.config);
        }
        setConfig((prev) => (isSameConfig(prev, parsed.config) ? prev : parsed.config));
        if (isInitial && scrollToCalculator && !window.location.hash) {
          window.requestAnimationFrame(() => {
            document
              .getElementById("kalkulacka")
              ?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth" });
          });
        }
        return;
      }

      if (!isInitial) {
        setConfig((prev) =>
          isSameConfig(prev, DEFAULT_PETADVACITKY_CONFIG) ? prev : DEFAULT_PETADVACITKY_CONFIG,
        );
      }
    };

    applyFromSearch(true);
    lastSearchRef.current = window.location.search;
    hasHydratedUrlRef.current = true;

    const onPopState = () => {
      if (window.location.search === lastSearchRef.current) return;
      lastSearchRef.current = window.location.search;
      applyFromSearch(false);
    };

    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("popstate", onPopState);
      if (copiedTimerRef.current !== null) {
        clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!hasHydratedUrlRef.current) return;
    const timer = window.setTimeout(() => {
      const nextSearch = mergeCalculatorSearch(window.location.search, formatConfigToQuery(config));
      if (nextSearch !== window.location.search) {
        replaceUrl(`${window.location.pathname}${nextSearch}${window.location.hash}`);
        lastSearchRef.current = nextSearch;
      }
    }, 250);
    return () => {
      window.clearTimeout(timer);
    };
  }, [config]);

  const handleCopyShareUrl = async () => {
    const query = formatConfigToQuery(config);
    const shareUrl = `${window.location.origin}${window.location.pathname}${query}#kalkulacka`;
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = shareUrl;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
    setCopiedShareUrl(true);
    if (copiedTimerRef.current !== null) {
      clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = setTimeout(() => setCopiedShareUrl(false), 2000);
  };

  const [custom, setCustom] = useState<CustomProfileInput>({
    kind: "employee",
    monthlyAmount: 65_000,
    secondEarnerGrossMonthly: 0,
    realExpenseRatio: 0.2,
    statutoryExpenseRate: 0.6,
    sroRetainInFirm: false,
    sroAnnualInvestment: 600_000,
    children: 0,
  });
  const [pausalActivityRate, setPausalActivityRate] = useState<OsvcLumpSumRate>(0.6);

  const politicianGuideItems = useMemo(() => {
    const byId = Object.fromEntries(POLITICIAN_GUIDE_SCENARIOS.map((s) => [s.id, s]));
    const vetsinaScenario = byId["vetsina"];
    const vetsinaRes = runTaxReformCalculator(vetsinaScenario.config);
    const vetsinaGreen = vetsinaRes.households.filter(
      (h) => h.diffRealMonthly !== null && Math.round(h.diffRealMonthly) > 0,
    ).length;
    const vetsinaTotal = vetsinaRes.households.length;
    const vetsinaDeficitRounded =
      Math.round(Math.abs(vetsinaRes.macro.combinedRow1Row2RealBalanceMidMld) / 10) * 10;

    const rodinyCfg = byId["rodiny"].config;
    const rodinyAdultHealthUp =
      rodinyCfg.healthAdultMonthly - DEFAULT_PETADVACITKY_CONFIG.healthAdultMonthly;
    const praviceAdultHealthUp =
      byId["pravice"].config.healthAdultMonthly - DEFAULT_PETADVACITKY_CONFIG.healthAdultMonthly;

    return [
      {
        scenario: byId["levice"],
        title: "Přidat chudším a důchodcům (levice):",
        body: `dolů DPH, nahoru X,${NBSP}Y${NBSP}i důchodová daň (a s ní důchody) – zaplatí střední a vyšší příjmy, OSVČ a majitelé firem.`,
      },
      {
        scenario: byId["rodiny"],
        title: "Přidat rodinám s dětmi:",
        body: (
          <>
            {staticNbsp(
              `nahoru X${NBSP}na dítě i Y, Zdravotnictví dětí na nulu a dospělých o ${fmtInt(rodinyAdultHealthUp)} Kč nahoru – zaplatí hlavně bezdětní se středními a vyššími příjmy, část i důchodci. Rodiny s minimální mzdou ale přijdou o dnešní daňový bonus a s více dětmi vycházejí níž než dnes (`,
            )}
            <a href="#proc-se-nevyplaci-danovy-bonus" className="ds-link">
              {staticNbsp("proč se nevyplácí daňový bonus")}
            </a>
            ).
          </>
        ),
      },
      {
        scenario: byId["pravice"],
        title: "Nižší daň z vyšších příjmů (pravice):",
        body: `dolů Y, X${NBSP}i důchodová daň (a s ní důchody), Zdravotnictví o ${fmtInt(praviceAdultHealthUp)} Kč nahoru – zaplatí nižší a střední příjmy, rodiny a důchodci.`,
      },
      {
        scenario: vetsinaScenario,
        title: "Přidat většině najednou:",
        body: `dolů Y${NBSP}i DPH – zezelená ${vetsinaGreen} z ${vetsinaTotal}${NBSP}domácností, ale rozpočet proti dnešku klesne o ${vetsinaDeficitRounded} miliard. Díru zaplatí nižší výdaje, nebo schodek – tedy později vyšší daně či inflace.`,
      },
      {
        scenario: byId["bez-duchodu"],
        title: "Bez průběžných důchodů (cílový stav po doběhu):",
        body: (
          <>
            {staticNbsp(
              `Důchodová daň na 0 %, Y${NBSP}o bod nahoru – zaměstnancům zbydou tisíce až desetitisíce měsíčně na vlastní spoření s nulovou daní z výnosů, OSVČ s paušálem ale zaplatí víc než dnes. Až doběhnou nároky dnešních důchodců, senioři žijí z úspor a pro nouzi model počítá s `,
            )}
            <a href="#proc-duchodova-dan-k-nule" className="ds-link">
              {staticNbsp(
                `orientační záchrannou sítí ${MACRO_2026.steadyStateSeniorSafetyNetMld} miliard`,
              )}
            </a>
            .
          </>
        ),
      },
    ] as const;
  }, []);

  const result = useMemo(() => runTaxReformCalculator(config), [config]);
  const { macro, households } = result;

  const householdGroups = useMemo(() => {
    const byGroup: Record<HouseholdTableGroupKey, HouseholdImpactResult[]> = {
      families_pensioners: [],
      employees_no_children: [],
      entrepreneurs_no_children: [],
    };
    for (const h of households) {
      byGroup[getHouseholdTableGroup(h)].push(h);
    }
    return HOUSEHOLD_TABLE_GROUPS.map((group) => ({
      key: group.key,
      label: group.label,
      items: byGroup[group.key],
    })).filter((group) => group.items.length > 0);
  }, [households]);

  const customResult = useMemo(
    () =>
      evaluateCustomProfile(
        {
          ...custom,
          statutoryExpenseRate:
            custom.kind === "osvc_pausal" ? pausalActivityRate : custom.statutoryExpenseRate,
        },
        config,
        macro,
      ),
    [custom, pausalActivityRate, config, macro],
  );

  const updateConfig = (patch: Partial<SevenNumberConfig>) => {
    setConfig((prev) => ({ ...prev, ...patch }));
  };

  const toggleRow = (id: string) => {
    setExpandedRows((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const isSteadyState = config.pensionTaxRate <= 0;
  const hasPensionHealthShortfall = !isSteadyState && macro.pensionerHealthShortfallMonthly > 0;
  const hasPartialSeniorZpTopUp = hasPensionHealthShortfall;
  const hasSeniorDirectZpUpperBound = isSteadyState || hasPensionHealthShortfall;
  const isEuMin = config.exciseMode === "eu_min";
  const yPct = Math.round(config.yRate * 100);
  const penPct = Math.round(config.pensionTaxRate * 100);
  const vatPct = Math.round(config.vatRate * 100);
  const sroWithholdingPctText = fmtCleanDec(macro.sroNeutralWithholdingRate * 100);
  const naiveTaxSumPct = yPct + (isSteadyState ? 0 : penPct) + vatPct;
  const directMarginalRate = Math.min(
    1,
    config.yRate + (isSteadyState ? 0 : config.pensionTaxRate),
  );
  const totalMarginalWithVatPct = (1 - (1 - directMarginalRate) / (1 + config.vatRate)) * 100;
  const marginalWithVatLabel =
    Math.abs(totalMarginalWithVatPct - Math.round(totalMarginalWithVatPct)) < 0.05
      ? `${Math.round(totalMarginalWithVatPct)}${NBSP}%`
      : fmtPct(totalMarginalWithVatPct, 1);
  const vatDeltaAbs = Math.abs(macro.healthcare.vatPurchasesDeltaMld).toFixed(1).replace(".", ",");
  const vatDeltaSign = macro.healthcare.vatPurchasesDeltaMld >= 0 ? "+" : "−";
  const b2cExciseSharePct = Math.round(MACRO_2026.exciseNonDeductibleShare * 100);
  const euMinExciseDropMld = MACRO_2026.exciseEuMinMld - MACRO_2026.exciseCurrentMld;
  const euMinVatBaseDropMld = Math.abs(euMinExciseDropMld) * MACRO_2026.exciseNonDeductibleShare;

  const getDisplayDiff = (h: HouseholdImpactResult): number | null => {
    if (h.isNonComparableSteadyStatePensioner) return null;
    if (!showRealAfterVat) {
      if (h.diffNominalMonthly === null) return null;
      return includePrivateSaving && isSteadyState
        ? h.diffNominalMonthly - h.privateSavingMonthly
        : h.diffNominalMonthly;
    }
    return includePrivateSaving && isSteadyState ? h.diffRealAfterSavingMonthly : h.diffRealMonthly;
  };

  const combinedBalanceDisplayMld = Number(macro.combinedRow1Row2RealBalanceMidMld.toFixed(0));
  const combinedRow1Row2Status =
    combinedBalanceDisplayMld > BALANCE_NEUTRAL_BAND_MLD
      ? "pos"
      : combinedBalanceDisplayMld >= -BALANCE_NEUTRAL_BAND_MLD
        ? "blue"
        : "neg";

  const zpBalanceDisplayMld = Number(
    macro.healthcare.systemBalanceVsTodayVatAdjustedMld.toFixed(0),
  );
  const zpStatus =
    zpBalanceDisplayMld > BALANCE_NEUTRAL_BAND_MLD
      ? "pos"
      : zpBalanceDisplayMld >= -BALANCE_NEUTRAL_BAND_MLD
        ? "blue"
        : "neg";

  const totalDeltaMid = macro.totalConsolidatedMidMld - macro.todayConsolidatedMld;
  const vatSelfMld = macro.row1VatPublicPurchasesMld + macro.healthcare.vatPurchasesDeltaMld;
  const benefitsVatMld = macro.row1VatDisabilitySocialValorizationMld;
  const pensionsNetChangeMld =
    macro.oldAgePensionsTotalMld -
    macro.healthcare.oldAgePensionersFromRow3Mld -
    macro.todayRow3Mld;
  const returnedToPeopleMld =
    pensionsNetChangeMld + benefitsVatMld + macro.row1SteadySeniorSafetyNetMld;
  const returnedToPeopleRounded = Math.round(returnedToPeopleMld);
  const privDeltaRounded = Math.round(macro.privateTaxExtractionDeltaMidMld);
  const esaInternalZpDeltaMld =
    macro.healthcare.stateNonOldAgeFromRow1Mld +
    macro.healthcare.oldAgePensionersFromRow3Mld -
    MACRO_2026.zpStateTransferTodayMld;
  const indirectGdpDeltaMld =
    macro.vatRevenueMld +
    macro.exciseMld -
    MACRO_2026.revenuesCash.vatMld -
    MACRO_2026.revenuesCash.exciseMld;
  const gdpMarketPriceAdjMld = MACRO_2026.gdpNominalMld + indirectGdpDeltaMld;
  const taxToGdpWithoutNewCircularZpPct =
    (((MACRO_2026.todayTaxToGdpEsaPct / 100) * MACRO_2026.gdpNominalMld + totalDeltaMid) /
      gdpMarketPriceAdjMld) *
    100;
  const totalDeltaQuotaPp = (totalDeltaMid / gdpMarketPriceAdjMld) * 100;
  const circularZpQuotaPp = (esaInternalZpDeltaMld / gdpMarketPriceAdjMld) * 100;
  const gdpAdjQuotaPp =
    (((MACRO_2026.todayTaxToGdpEsaPct / 100) * MACRO_2026.gdpNominalMld) / gdpMarketPriceAdjMld) *
      100 -
    MACRO_2026.todayTaxToGdpEsaPct;
  const todayPubVatPct = (MACRO_2026.todayPublicPurchasesVatMld / MACRO_2026.gdpNominalMld) * 100;
  const todayZpTransferPct = (MACRO_2026.zpStateTransferTodayMld / MACRO_2026.gdpNominalMld) * 100;

  const effectiveVatDisplay = `${Math.round(config.vatRate * 100)}${NBSP}%`;

  const sliderDefs: readonly SliderDef[] = [
    {
      key: "xw",
      id: "calc-xw",
      label: "Minimum X",
      chipLabel: "X",
      valueText: `${fmtInt(config.xWorkerYearly / 1000)}${NBSP}tis.`,
      chipValue: `${fmtInt(config.xWorkerYearly / 1000)}${NBSP}tis.`,
      valueUnit: "amount",
      ariaLabel: "Nezdanitelné minimum X na pracujícího za rok",
      ariaValueText: `${fmtInt(config.xWorkerYearly / 1000)} tisíc Kč ročně`,
      min: 0,
      max: 400_000,
      step: 10_000,
      value: config.xWorkerYearly,
      onChange: (raw) => {
        const parsed = XWorkerYearly.fromUnknown(raw);
        if (parsed.ok) updateConfig({ xWorkerYearly: parsed.value });
      },
    },
    {
      key: "y",
      id: "calc-y",
      label: "Daň Y",
      chipLabel: "Y",
      valueText: `${yPct}${NBSP}%`,
      chipValue: `${yPct}${NBSP}%`,
      valueUnit: "pct",
      ariaLabel: "Daň Y – pracující (nad X), OSVČ i firmy",
      ariaValueText: `${yPct} %`,
      min: 0,
      max: 60,
      step: 1,
      value: yPct,
      onChange: (raw) => {
        const parsed = YRate.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ yRate: parsed.value });
      },
    },
    {
      key: "vat",
      id: "calc-vat",
      label: "Jednotná DPH",
      chipLabel: "DPH",
      valueText: effectiveVatDisplay,
      chipValue: effectiveVatDisplay,
      valueUnit: "pct",
      ariaLabel: "Jednotná DPH (minimum EU 15 %)",
      ariaValueText: `${vatPct} %`,
      min: 15,
      max: 30,
      step: 1,
      value: vatPct,
      onChange: (raw) => {
        const parsed = VatRate.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ vatRate: parsed.value });
      },
    },
    {
      key: "pen",
      id: "calc-pen",
      label: "Důchodová daň",
      chipLabel: "Důch.",
      valueText: `${penPct}${NBSP}%`,
      chipValue: `${penPct}${NBSP}%`,
      valueUnit: "pct",
      ariaLabel: "Důchodová daň nad X pracujícího (0 % = cílový stav)",
      ariaValueText: isSteadyState ? "0 % (cílový stav)" : `${penPct} %`,
      min: 0,
      max: 35,
      step: 1,
      value: penPct,
      onChange: (raw) => {
        const parsed = PensionTaxRate.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ pensionTaxRate: parsed.value });
      },
    },
    {
      key: "xc",
      id: "calc-xc",
      label: `X na${NBSP}dítě`,
      chipLabel: `X${NBSP}dítě`,
      valueText: `${fmtInt(config.xChildYearly / 1000)}${NBSP}tis.`,
      chipValue: `${fmtInt(config.xChildYearly / 1000)}${NBSP}tis.`,
      valueUnit: "amount",
      ariaLabel: "Odpočet X na každé dítě za rok (jen pro daň Y)",
      ariaValueText: `${fmtInt(config.xChildYearly / 1000)} tisíc Kč ročně za dítě`,
      min: 0,
      max: 400_000,
      step: 10_000,
      value: config.xChildYearly,
      onChange: (raw) => {
        const parsed = XChildYearly.fromUnknown(raw);
        if (parsed.ok) updateConfig({ xChildYearly: parsed.value });
      },
    },
    {
      key: "zp",
      id: "calc-zp",
      label: "Zdravotnictví",
      chipLabel: "Zdrav.",
      valueText: fmtKc(config.healthAdultMonthly),
      chipValue: fmtInt(config.healthAdultMonthly),
      valueUnit: "amount",
      ariaLabel: "Pevná měsíční platba za zdravotnictví dospělého",
      ariaValueText: `${fmtKc(config.healthAdultMonthly)} měsíčně`,
      min: 0,
      max: 8_000,
      step: 250,
      value: config.healthAdultMonthly,
      onChange: (raw) => {
        const parsed = HealthAdultMonthly.fromUnknown(raw);
        if (parsed.ok) updateConfig({ healthAdultMonthly: parsed.value });
      },
    },
    {
      key: "zpc",
      id: "calc-zpc",
      label: `Zdrav.${NBSP}dítěte`,
      chipLabel: `Zdrav.${NBSP}dítě`,
      valueText: fmtKc(macro.healthcare.childMonthlyCzk),
      chipValue: fmtInt(macro.healthcare.childMonthlyCzk),
      valueUnit: "amount",
      ariaLabel: "Měsíční platba za zdravotnictví dítěte",
      ariaValueText: `${fmtKc(macro.healthcare.childMonthlyCzk)} měsíčně (${Math.round(config.healthChildWeight * 100)} % platby dospělého)`,
      min: 0,
      max: 100,
      step: 5,
      value: Math.round(config.healthChildWeight * 100),
      onChange: (raw) => {
        const parsed = HealthChildWeight.fromUnknown(raw / 100);
        if (parsed.ok) updateConfig({ healthChildWeight: parsed.value });
      },
    },
  ];

  const activeMobileSliderDef =
    sliderDefs.find((s) => s.key === activeMobileSlider) ?? sliderDefs[0];

  const balanceStatusClass =
    combinedRow1Row2Status === "pos"
      ? "ds-calc__pos"
      : combinedRow1Row2Status === "blue"
        ? "ds-calc__blue"
        : "ds-calc__neg";

  const handleRoleChange = (kind: HouseholdGroup) => {
    setCustom((prev) => {
      let nextAmount = prev.monthlyAmount;
      if (kind === "pensioner" && prev.kind !== "pensioner") {
        nextAmount = LAW_2026.pensionAvgOldAgeMonthly;
      } else if (kind === "sro_owner" && prev.kind !== "sro_owner") {
        nextAmount = 125_000;
      } else if (
        (kind === "osvc_pausal" || kind === "osvc_expenses") &&
        prev.kind !== "osvc_pausal" &&
        prev.kind !== "osvc_expenses"
      ) {
        nextAmount = 90_000;
      } else if (kind === "employee" && prev.kind !== "employee") {
        nextAmount = 65_000;
      }
      return {
        ...prev,
        kind,
        monthlyAmount: nextAmount,
      };
    });
  };

  const quotaPostCommunistRows = useMemo(
    () => withLiveQuotaRow(POST_COMMUNIST_WITH_CZ2026, macro.taxToGdpEsaMidPct),
    [macro.taxToGdpEsaMidPct],
  );
  const quotaWesternRows = useMemo(
    () => withLiveQuotaRow(EU_TAX_QUOTA_2025.western, macro.taxToGdpEsaMidPct),
    [macro.taxToGdpEsaMidPct],
  );
  const liveQuotaLabel = `~${fmtPct(macro.taxToGdpEsaMidPct, 1)}${NBSP}HDP`;
  const pensionerAvgRow = households.find((h) => h.id === "pensioner_avg");
  const pensionerRealDiffMonthly =
    pensionerAvgRow && !pensionerAvgRow.isNonComparableSteadyStatePensioner
      ? pensionerAvgRow.diffRealMonthly
      : null;
  const pensionerRealLabel = isEuMin ? "po DPH a spotř." : "po DPH";
  const nextKpiAnnouncement = `Rozpočet proti dnešku ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}${combinedRow1Row2Status === "blue" ? " (zhruba jako dnes)" : ""}, od lidí a firem ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, důchod ${isSteadyState ? "z úspor" : `na účet ${fmtKc(macro.pensionerNetLivingMonthly)}${pensionerRealDiffMonthly !== null ? ` (${pensionerRealLabel} ${fmtSignedKc(pensionerRealDiffMonthly)})` : ""}`}.`;

  const meNominalTone = signedCardTone(
    customResult.diffNominalMonthly,
    customResult.isNonComparableSteadyStatePensioner,
  );
  const meYear1Tone = signedCardTone(
    customResult.sroYear1DiffMonthly ?? customResult.diffNominalMonthly ?? 0,
  );
  const meRealTone = signedCardTone(
    customResult.diffRealMonthly,
    customResult.isNonComparableSteadyStatePensioner,
  );

  const householdColumnHeaders = (
    <>
      <th scope="col">Domácnost / profese</th>
      <th
        scope="col"
        className="num"
        title={`${
          showRealAfterVat
            ? isEuMin
              ? "Rozdíl čisté částky na účtu proti dnešku po započtení změny DPH a spotřebních daní v nákupním koši"
              : "Rozdíl čisté částky na účtu proti dnešku po započtení změny DPH v nákupním koši"
            : "Rozdíl čisté částky na účtu proti dnešku, bez započtení DPH z nákupů"
        }${isSteadyState && includePrivateSaving ? ", u zaměstnanců a OSVČ minus 10 % na vlastní spoření na stáří (majitel s. r. o. na dividendách nemá státní důchod ani dnes)" : ""}`}
      >
        {showRealAfterVat
          ? isEuMin
            ? staticNbsp("Reálně celkem")
            : "Rozdíl po DPH"
          : "Rozdíl na účet"}
      </th>
      <th scope="col" className="num">
        Dnes čistě
      </th>
      <th scope="col" className="num">
        Nově na účet
      </th>
      <th
        scope="col"
        className="num"
        title={
          showRealAfterVat
            ? isEuMin
              ? "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). Dopad DPH a spotřebních daní z nákupů je ve sloupci Reálně celkem."
              : "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). DPH z nákupů je jen ve sloupci Rozdíl po DPH."
            : isEuMin
              ? "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). Dopad DPH a spotřebních daní z nákupů se zobrazí po přepnutí na Reálně po DPH a spotř."
              : "Daně, odvody a platba za zdravotnictví v % z ceny práce (u podnikatelů ze zisku). DPH z nákupů se zobrazí po přepnutí na Reálně po DPH."
        }
      >
        Státu bez DPH
      </th>
      <th
        scope="col"
        className="num"
        title="Kolik procent z každé další vydělané koruny (ceny práce / zisku) si vezme stát: dnes → nově."
      >
        Mezní sazba
      </th>
    </>
  );

  return (
    <section id="kalkulacka" aria-labelledby="kalkulacka-nadpis" className="ds-calc">
      <span id="okruh-07" className="ds-section-anchor" aria-hidden="true" />
      <div className="ds-impl-section-head">
        <h2 id="kalkulacka-nadpis" className="ds-h2">
          Kalkulačka daňové reformy
        </h2>
        <span className="ds-meta">
          {staticNbsp(`ČR${NBSP}2026 · stav k ${modelMeta.modelDate}`)}
        </span>
      </div>
      <div className="ds-calc__guide">
        <p className="ds-body ds-calc__guide-p">
          {staticNbsp("A nyní si můžete zahrát na politiky a nastavit všech ")}
          <a href="#sedm-cisel" className="ds-link">
            {staticNbsp("sedm čísel")}
          </a>
          {staticNbsp(
            ". Vlastní hodnoty si nastavíte táhly a všechna čísla v kalkulačce včetně pohlednic se hned přepočítají. Výchozí pětadvacítky nejsou návrhem ",
          )}
          <em>{staticNbsp("Dekonstrukce státu")}</em>
          {staticNbsp(" – jsou to prostě jen ")}
          <strong>{staticNbsp("vtipná, snadno zapamatovatelná")}</strong>
          {staticNbsp(" čísla.")}
        </p>
        <div className="ds-calc__guide-actions no-print">
          <button
            type="button"
            className="ds-btn-sm ds-btn-sm--elevated"
            onClick={() => {
              void handleCopyShareUrl();
            }}
          >
            {copiedShareUrl ? "Odkaz zkopírován" : "Kopírovat odkaz"}
          </button>
        </div>
      </div>

      {/* Živá zóna kalkulačky: jediný přichycený ovládací panel jede až po Problém politické reality */}
      <div className="ds-calc__live-scope">
        <div
          ref={deckRef}
          className={`ds-calc__deck${mobilePickerOpen ? " ds-calc__deck--open" : ""}`}
          role="region"
          aria-label="Nastavení sedmi čísel daňové reformy"
        >
          <KpiLiveAnnouncer
            announcement={nextKpiAnnouncement}
            config={config}
            initialHydratedQueryRef={initialHydratedQueryRef}
          />
          <output className="sr-only" aria-live="polite" aria-atomic="true">
            {copiedShareUrl ? "Odkaz s nastavením kalkulačky byl zkopírován do schránky." : ""}
          </output>
          {/* Řádek 1: živá bilance rozpočtu, důchod a daňová kvóta */}
          <div className="ds-calc__dock-status">
            <div className="ds-calc__dock-metrics">
              <span
                className="ds-calc__dock-metric"
                title="Rozdíl proti dnešnímu rozpočtu (stát + zdravotnictví)"
              >
                <span>Rozpočet</span>{" "}
                <strong className={balanceStatusClass}>
                  {fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}
                  {combinedRow1Row2Status === "blue" && (
                    <span className="sr-only"> (zhruba jako dnes)</span>
                  )}
                </strong>
              </span>
              <span className="ds-calc__dock-sep ds-calc__dock-private-sep" aria-hidden="true">
                ·
              </span>
              <span
                className="ds-calc__dock-metric ds-calc__dock-private"
                title={czechNbsp(
                  `Změna výběru daní a odvodů od lidí a firem proti dnešku bez DPH veřejných nákupů (střed ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, rozptyl ${fmtSignedRangeMld(macro.privateTaxExtractionDeltaConsMld, macro.privateTaxExtractionDeltaHrMld, 0)}).`,
                )}
              >
                <span>{`Od lidí a${NBSP}firem`}</span>{" "}
                <strong>{fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}</strong>
              </span>
              <span className="ds-calc__dock-sep" aria-hidden="true">
                ·
              </span>
              <span
                className="ds-calc__dock-metric"
                title={
                  isSteadyState
                    ? "Cílový stav: senioři žijí z vlastních úspor"
                    : hasPensionHealthShortfall
                      ? `Důchod ${fmtKc(macro.pensionMonthlyGross)} nepokryje platbu za zdravotnictví ${fmtKc(config.healthAdultMonthly)}, zbytek doplácí z úspor`
                      : `Nominálně na účet po zdravotnictví (hrubý důchod ${fmtKc(macro.pensionMonthlyGross)} minus ${fmtKc(config.healthAdultMonthly)} za zdravotnictví)${pensionerRealDiffMonthly !== null ? `; reálně ${pensionerRealLabel} ${fmtSignedKc(pensionerRealDiffMonthly)} proti dnešním ${fmtKc(LAW_2026.pensionAvgOldAgeMonthly)}` : ""}`
                }
              >
                <span>
                  Důchod
                  <span className="ds-calc__dock-long">
                    {isSteadyState ? ` na${NBSP}život` : ` na${NBSP}účet`}
                  </span>
                </span>{" "}
                <strong>
                  {isSteadyState ? `z${NBSP}úspor` : fmtKc(macro.pensionerNetLivingMonthly)}
                </strong>
              </span>
            </div>
            <span
              className="ds-calc__dock-marginal"
              title={czechNbsp(
                `Z každé další koruny nad X jde ${Math.round(directMarginalRate * 100)} % přímo státu a ze zbytku při plně zdaněné spotřebě ${vatPct} % DPH – celkem ${fmtCleanDec(totalMarginalWithVatPct)} % (ne naivní součet ${naiveTaxSumPct} %).`,
              )}
            >
              {staticNbsp("mezní nad X s DPH: ")}
              <strong>{marginalWithVatLabel}</strong>
              {` (ne${NBSP}${naiveTaxSumPct}${NBSP}%)`}
            </span>
          </div>

          {/* Desktop (>= 48em): 4 × 2 kompaktní mřížka (7 táhel + akce) */}
          <div className="ds-calc__deck-desktop">
            {sliderDefs.map((s) => (
              <div key={s.key} className="ds-calc__slider">
                <div className="ds-calc__slider-head">
                  <label htmlFor={s.id} className="ds-calc__slider-title" title={s.ariaLabel}>
                    {s.label}
                  </label>
                  <span className="ds-calc__slider-val">{s.valueText}</span>
                </div>
                <input
                  id={s.id}
                  type="range"
                  className="ds-range"
                  min={s.min}
                  max={s.max}
                  step={s.step}
                  autoComplete="off"
                  value={s.value}
                  aria-label={s.ariaLabel}
                  aria-valuetext={s.ariaValueText}
                  onChange={(e) => s.onChange(Number(e.target.value))}
                />
              </div>
            ))}

            <div className="ds-calc__deck-actions no-print">
              <button
                type="button"
                className="ds-calc__deck-btn"
                onClick={() => setConfig(DEFAULT_PETADVACITKY_CONFIG)}
              >
                Obnovit pětadvacítky
              </button>
              <button
                type="button"
                className="ds-calc__deck-btn"
                onClick={() => {
                  void handleCopyShareUrl();
                }}
              >
                {copiedShareUrl ? "Odkaz zkopírován" : "Kopírovat odkaz"}
              </button>
            </div>
          </div>

          {/* Mobil (< 48em): kompaktní lišta 2rlh (přepínač aktivního parametru + táhlo) s rozbalovacím výběrem 4 × 2 */}
          <div className="ds-calc__deck-mobile no-print">
            <div className="ds-calc__mobile-slider">
              <button
                ref={mobileParamBtnRef}
                type="button"
                className="ds-calc__mobile-param-btn"
                aria-expanded={mobilePickerOpen}
                aria-controls="calc-mobile-picker"
                onClick={() => setMobilePickerOpen((open) => !open)}
              >
                <span className="ds-calc__mobile-param-label">{activeMobileSliderDef.label}</span>
                <span className="ds-calc__mobile-param-sep" aria-hidden="true">
                  ·
                </span>
                <span
                  className={`ds-calc__mobile-param-val ds-calc__mobile-param-val--${activeMobileSliderDef.valueUnit}`}
                >
                  {activeMobileSliderDef.valueText}
                </span>
                <span className="ds-calc__mobile-param-chev" aria-hidden="true">
                  {mobilePickerOpen ? "▴" : "▾"}
                </span>
              </button>
              <input
                id="calc-mobile-range"
                type="range"
                className="ds-range"
                min={activeMobileSliderDef.min}
                max={activeMobileSliderDef.max}
                step={activeMobileSliderDef.step}
                autoComplete="off"
                value={activeMobileSliderDef.value}
                aria-label={activeMobileSliderDef.ariaLabel}
                aria-valuetext={activeMobileSliderDef.ariaValueText}
                onChange={(e) => activeMobileSliderDef.onChange(Number(e.target.value))}
              />
            </div>

            <div
              id="calc-mobile-picker"
              className="ds-calc__mobile-chips"
              role="group"
              aria-label="Výběr parametru"
              hidden={!mobilePickerOpen}
            >
              {sliderDefs.map((s) => {
                const isActive = s.key === activeMobileSliderDef.key;
                return (
                  <button
                    key={s.key}
                    type="button"
                    className={`ds-calc__mobile-chip${isActive ? " ds-calc__mobile-chip--active" : ""}`}
                    aria-pressed={isActive}
                    onClick={() => {
                      setActiveMobileSlider(s.key);
                      setMobilePickerOpen(false);
                      window.requestAnimationFrame(() => {
                        mobileParamBtnRef.current?.focus();
                      });
                    }}
                  >
                    <span className="ds-calc__mobile-chip-label">{s.chipLabel}</span>
                    <span className="ds-calc__mobile-chip-val">{s.chipValue}</span>
                  </button>
                );
              })}
              <button
                type="button"
                className="ds-calc__mobile-chip ds-calc__mobile-chip--reset"
                aria-label="Obnovit výchozí pětadvacítky"
                title="Obnovit výchozí pětadvacítky"
                onClick={() => {
                  setConfig(DEFAULT_PETADVACITKY_CONFIG);
                  setMobilePickerOpen(false);
                }}
              >
                <span className="ds-calc__mobile-chip-label">Obnovit</span>
                <span className="ds-calc__mobile-chip-val">25</span>
              </button>
            </div>
          </div>
        </div>

        {/* 4 klíčové KPI dlaždice */}
        <div className="ds-calc__kpis">
          <div className="ds-calc__kpi ds-calc__kpi--blue">
            <span className="ds-calc__kpi-label">{staticNbsp("Od lidí a firem")}</span>
            <span className="ds-calc__kpi-val">
              {fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}
              <span className="sr-only"> (rozdíl proti dnešku bez DPH veřejných nákupů)</span>
            </span>
            <span className="ds-calc__kpi-sub">
              {czechNbsp(
                isSteadyState
                  ? `${returnedToPeopleRounded < 0 ? `o ${fmtMld(Math.abs(returnedToPeopleMld), 0)} méně lidem` : `${fmtSignedMld(returnedToPeopleMld, 0)} lidem`} (důchody ${fmtSignedShort(pensionsNetChangeMld)}, síť ${fmtSignedShort(macro.row1SteadySeniorSafetyNetMld)}, dávky ${fmtSignedShort(benefitsVatMld)}) · rozptyl ${fmtSignedRangeMld(macro.privateTaxExtractionDeltaConsMld, macro.privateTaxExtractionDeltaHrMld, 0).replace(`${NBSP}mld.`, "")} · výběr ${fmtMld(macro.totalConsolidatedMidMld, 0)} (${fmtSignedShort(totalDeltaMid)}; DPH státu ${fmtSignedShort(vatSelfMld)}; vč. až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} zdrav. z úspor)`
                  : `${
                      returnedToPeopleRounded > 0
                        ? privDeltaRounded > 0
                          ? `${fmtMld(returnedToPeopleMld, 0)} zpět lidem`
                          : `${fmtSignedMld(returnedToPeopleMld, 0)} lidem navíc`
                        : returnedToPeopleRounded < 0
                          ? `o ${fmtMld(Math.abs(returnedToPeopleMld), 0)} méně lidem`
                          : "0 mld. změna lidem"
                    } (důchody ${fmtSignedShort(pensionsNetChangeMld)}, dávky ${fmtSignedShort(benefitsVatMld)}) · rozptyl ${fmtSignedRangeMld(macro.privateTaxExtractionDeltaConsMld, macro.privateTaxExtractionDeltaHrMld, 0).replace(`${NBSP}mld.`, "")} · výběr ${fmtMld(macro.totalConsolidatedMidMld, 0)} (${fmtSignedShort(totalDeltaMid)}; DPH státu ${fmtSignedShort(vatSelfMld)})${hasPensionHealthShortfall ? ` · z úspor až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)}` : ""}`,
              )}
            </span>
          </div>

          <div className={`ds-calc__kpi ds-calc__kpi--${combinedRow1Row2Status}`}>
            <span className="ds-calc__kpi-label">Rozpočet</span>
            <span
              className={`ds-calc__kpi-val ${combinedRow1Row2Status === "pos" ? "ds-calc__pos" : combinedRow1Row2Status === "blue" ? "ds-calc__blue" : "ds-calc__neg"}`}
            >
              {fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 0)}
              {combinedRow1Row2Status === "blue" && (
                <span className="sr-only"> (zhruba jako dnes)</span>
              )}
            </span>
            <span className="ds-calc__kpi-sub">
              {czechNbsp(
                `${combinedRow1Row2Status === "blue" ? `zhruba jako dnes (±15 mld.)${NBSP}· ` : `proti dnešku${NBSP}· `}stát + zdravotnictví${NBSP}· rozptyl ${fmtSignedRangeMld(macro.combinedRow1Row2RealBalanceConsMld, macro.combinedRow1Row2RealBalanceHrMld, 0)}`,
              )}
            </span>
          </div>

          <div className={`ds-calc__kpi ds-calc__kpi--${zpStatus}`}>
            <span className="ds-calc__kpi-label">Zdravotnictví</span>
            <span
              className={`ds-calc__kpi-val ${zpStatus === "pos" ? "ds-calc__pos" : zpStatus === "blue" ? "ds-calc__blue" : "ds-calc__neg"}`}
            >
              {fmtSignedMld(macro.healthcare.systemBalanceVsTodayVatAdjustedMld, 0)}
              <span className="sr-only"> (rozdíl proti dnešku)</span>
            </span>
            <span className="ds-calc__kpi-sub">
              {czechNbsp(
                `vybere ${fmtNumDec(macro.healthcare.totalSystemFundingMld, 1)} z ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)} (dnes ${fmtNumDec(macro.healthcare.todaySystemFundingMld, 1)}${NBSP}${vatDeltaSign}${NBSP}${vatDeltaAbs} za DPH)${hasSeniorDirectZpUpperBound ? `${NBSP}· horní odhad` : ""}${NBSP}· už započteno v Rozpočtu`,
              )}
            </span>
          </div>

          <div className="ds-calc__kpi ds-calc__kpi--blue">
            <span className="ds-calc__kpi-label">Důchod na život</span>
            <span className="ds-calc__kpi-val">
              {isSteadyState ? `0${NBSP}Kč` : fmtKc(macro.pensionerNetLivingMonthly)}
            </span>
            <span className="ds-calc__kpi-sub">
              {isSteadyState
                ? `cílový stav po doběhu průběžných důchodů${NBSP}· vlastní úspory`
                : hasPensionHealthShortfall
                  ? czechNbsp(
                      `0 Kč na život${NBSP}· zdravotnictví doplácí z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)}${NBSP}· srážka z výplaty zisku ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`,
                    )
                  : czechNbsp(
                      `${pensionerRealDiffMonthly !== null ? `${pensionerRealLabel} ${fmtSignedKc(pensionerRealDiffMonthly)} vs. dnes · ` : ""}hrubě ${fmtKc(macro.pensionMonthlyGross)} (−${fmtKc(config.healthAdultMonthly)} zdrav.) · srážka s.${NBSP}r.${NBSP}o. ${fmtPct(macro.sroNeutralWithholdingRate * 100)}`,
                    )}
            </span>
          </div>
        </div>

        {/* Srovnání daňové kvóty (% HDP) napříč EU27 – bez čísel v zavřené hlavičce */}
        <details id="danova-kvota" className="ds-calc__details ds-calc__quota">
          <summary className="ds-calc__summary">
            <span>{staticNbsp("Daňová kvóta a srovnání s EU (metodika Eurostat ESA 2010)")}</span>
            <Chevron />
          </summary>
          <div className="ds-calc__details-body">
            <p className="ds-calc__quota-lead">
              <strong>{staticNbsp("Evropská daňová kvóta je jen orientační srovnání.")}</strong>{" "}
              {staticNbsp(
                `Eurostat (ESA 2010) do ní počítá i peníze, které stát platí sám sobě nebo hned vrací lidem – v Česku platbu státu za státní pojištěnce (${fmtMld(MACRO_2026.zpStateTransferTodayMld, 1)}, ${fmtNumDec(todayZpTransferPct, 1)} % HDP) i DPH z nákupů státu a nemocnic (${fmtMld(MACRO_2026.todayPublicPurchasesVatMld, 0)}, ${fmtNumDec(todayPubVatPct, 1)} % HDP), v Německu a Rakousku zdravotní odvody strhávané přímo z důchodů.`,
              )}
            </p>
            <p className="ds-calc__quota-lead">
              <strong>{staticNbsp("Při vašem nastavení")}</strong>{" "}
              {czechNbsp(
                `vychází kvóta podle pravidel Eurostatu na ${liveQuotaLabel} proti dnešním ${fmtPct(MACRO_2026.todayTaxToGdpEsaPct, 1)}. Rozdíl tvoří tři položky: změna celkového výběru ${fmtSignedMld(totalDeltaMid, 0)} (od lidí a firem ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, DPH veřejných nákupů ${fmtSignedMld(vatSelfMld, 0)} → ${fmtSignedPp(totalDeltaQuotaPp)}), ${
                  esaInternalZpDeltaMld > 0.5
                    ? `nová kruhová platba za zdravotnictví ${fmtSignedMld(esaInternalZpDeltaMld, 0)} (${fmtSignedPp(circularZpQuotaPp)} – důchodci platí zdravotnictví z důchodu ${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)} a stát za nepracující ${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)} místo dnešních ${fmtMld(MACRO_2026.zpStateTransferTodayMld, 1)}, takže stát peníze vyplatí v důchodu a hned z nich započte povinnou platbu za zdravotnictví)`
                    : `změna vnitřních plateb za zdravotnictví ${fmtSignedMld(esaInternalZpDeltaMld, 0)} (${fmtSignedPp(circularZpQuotaPp)} – stát za nepracující ${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)} a důchodci z důchodu ${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)} místo dnešních ${fmtMld(MACRO_2026.zpStateTransferTodayMld, 1)})`
                } a změna tržního HDP vlivem DPH a spotřebních daní ${fmtSignedMld(indirectGdpDeltaMld, 0)} (${fmtSignedPp(gdpAdjQuotaPp)}).${
                  esaInternalZpDeltaMld > 0.5
                    ? ` Při zachování dnešní výše těchto plateb by kvóta vyšla na ~${fmtPct(taxToGdpWithoutNewCircularZpPct, 1)} HDP.`
                    : isSteadyState
                      ? " Jde o horní odhad: počítá s tím, že senioři platí celé zdravotnictví ze svých úspor."
                      : ""
                }`,
              )}
            </p>
            <p className="ds-calc__quota-lead">
              {staticNbsp(
                `Srovnávejme srovnatelné: průměr 11${NBSP}postkomunistických zemí EU je `,
              )}
              <strong>
                {staticNbsp(`${fmtPct(EU_TAX_QUOTA_2025.postCommunistAvgPct, 1)}${NBSP}HDP`)}
              </strong>
              {" a "}
              <strong>{staticNbsp(`Česko (${fmtPct(CZ_QUOTA_2025.pct, 1)})`)}</strong>
              {staticNbsp(` ${CZ_VS_POST_COMM_TEXT}. Vážený průměr celé EU (`)}
              <strong>
                {staticNbsp(`${fmtPct(EU_TAX_QUOTA_2025.eu27WeightedPct, 1)}${NBSP}HDP`)}
              </strong>
              {staticNbsp(
                ") táhnou západní země bez 40 let komunismu a s generacemi nahromaděného bohatství.",
              )}
            </p>
            <div className="ds-calc__breakdown-grid">
              <div>
                <p className="ds-eyebrow ds-eyebrow--muted ds-calc__quota-head">
                  {staticNbsp("Postkomunistické země EU (11)")}
                </p>
                <div className="ds-calc__kv-list">
                  {quotaPostCommunistRows.map((row) =>
                    row.kind === "live" ? (
                      <div key="live-postcomm" className="ds-calc__kv ds-calc__quota-live">
                        <span>Vaše nastavení</span>
                        <span className="ds-calc__kv-val ds-calc__blue">~{fmtPct(row.pct, 1)}</span>
                      </div>
                    ) : (
                      <div
                        key={row.country.code}
                        className={`ds-calc__kv${row.country.isCzechia ? " ds-calc__quota-cz" : ""}`}
                      >
                        <span>{staticNbsp(row.country.name)}</span>
                        <span className="ds-calc__kv-val">{fmtPct(row.country.pct, 1)}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>

              <div>
                <p className="ds-eyebrow ds-eyebrow--muted ds-calc__quota-head">
                  {staticNbsp("Západní a jižní země EU (16)")}
                </p>
                <div className="ds-calc__kv-list">
                  {quotaWesternRows.map((row) =>
                    row.kind === "live" ? (
                      <div key="live-west" className="ds-calc__kv ds-calc__quota-live">
                        <span>Vaše nastavení</span>
                        <span className="ds-calc__kv-val ds-calc__blue">~{fmtPct(row.pct, 1)}</span>
                      </div>
                    ) : (
                      <div key={row.country.code} className="ds-calc__kv">
                        <span>
                          {row.country.name}
                          {row.country.note ?? ""}
                        </span>
                        <span className="ds-calc__kv-val">{fmtPct(row.country.pct, 1)}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
            <p className="ds-calc__me-note">
              {czechNbsp(
                `Zdroj srovnání EU: Eurostat gov_10a_taxag (${EU_TAX_QUOTA_2025.year}, metodika ESA 2010: celkové daně a povinné sociální a zdravotní odvody vč. plateb státu za státní pojištěnce v${NBSP}%${NBSP}HDP); výchozí Česko 2026 bez reformy (${fmtPct(MACRO_2026.todayTaxToGdpEsaPct, 1)}${NBSP}HDP) vychází z Fiskálního výhledu MF${NBSP}ČR XI/2026, HDP ${fmtInt(MACRO_2026.gdpNominalMld)} mld. Kč z predikce VIII/2026 (upraveno o změnu DPH a spotřebních daní ${fmtSignedMld(indirectGdpDeltaMld, 0)}).${hasPensionHealthShortfall ? " Odhad ESA je horní hranicí: počítá s tím, že důchodci doplatí z úspor zdravotnictví, které jim důchod nepokryje." : ""} *${NBSP}Irsku (${fmtPct(IE_QUOTA_2025.pct, 1)}) nafukují HDP zisky, které tam účetně přesouvají nadnárodní firmy, takže kvóta vychází uměle nízko.`,
              )}
            </p>
          </div>
        </details>

        {/* Živé daňové přiznání na dvě pohlednice – hned pod táhly a KPI */}
        <InteractivePostcards
          config={config}
          macro={macro}
          childrenCount={custom.children}
          onChildrenChange={(children) =>
            setCustom((prev) => ({
              ...prev,
              children: Math.min(MAX_CHILDREN, Math.max(0, Math.round(children))),
            }))
          }
          introContent={postcardsIntro}
          bridgeContent={postcardsBridge}
        />

        {/* Tabulka 15 typických případů */}
        <div className="ds-calc__block">
          <div className="ds-calc__block-head">
            <h3 className="ds-h3">Dopad na konkrétní domácnosti</h3>
          </div>

          <p className="ds-body ds-calc__intro">
            {staticNbsp("Až budete koukat na čísla, mějte na paměti:")}
          </p>

          <ul className="ds-body ds-calc__guide-list ds-calc__guide-list--table">
            <li>
              <strong>{staticNbsp("Výpočet je statický:")}</strong>{" "}
              {staticNbsp(
                "v režimu „Reálně po DPH“ hned promítne změnu DPH do cen, ale nepočítá reakce ekonomiky (například růst mezd díky okamžitému 100% odpisu investic). Při výchozích pětadvacítkách tak po DPH zčervenají i domácnosti, kterým na účtu zbude víc – samoživitelka, rodina s 1 dítětem i starobní důchodce.",
              )}
            </li>
            <li>
              <strong>{staticNbsp("Tabulka nepočítá zrušené daně")}</strong>
              {staticNbsp(
                ", například daň z nemovitostí (asi 24 miliard ročně) ani z úroků a akcií (včetně dividend drobných akcionářů) – a nepočítá ani dávky. Superdávka s testem příjmu i majetku zůstává a stát ji zvedne o dopad DPH.",
              )}
            </li>
            <li>
              <strong>{staticNbsp("OSVČ ze zisku i majitel s. r. o. při výplatě")}</strong>{" "}
              {staticNbsp(
                "zaplatí přesně tolik jako zaměstnanec se stejným příjmem – to není chyba, ale záměr (viz ",
              )}
              <a
                href="/blog/milionarska-dan-chudym-nepomaha-co-tedy#proc-kalkulacka-zvedla-dane-osvc-a-jednoclennym-s-r-o"
                className="ds-link"
              >
                {staticNbsp("Proč kalkulačka zvedla daně OSVČ a jednočlenným s. r. o.")}
              </a>
              {staticNbsp("). Zisk ponechaný ve firmě tabulka nepočítá – spočítáte si ho v ")}
              <a href="#calc-me-heading" className="ds-link">
                {staticNbsp("„Jak to vyjde mně?“")}
              </a>
              .
            </li>
            <li>
              <strong>
                {staticNbsp(
                  "Při výchozích pětadvacítkách jsou mzdy od mediánu výš červené i bez DPH.",
                )}
              </strong>{" "}
              {staticNbsp(
                `Z každé koruny ceny práce nad X${NBSP}jde 25 % na daň Y${NBSP}a 25 % na důchodovou daň, a ta nemá strop. Dnešní sociální odvody končí na stropu ${fmtInt(LAW_2026.spCapMonthly)} Kč hrubého měsíčně – proto ředitel s milionem měsíčně ztrácí nejvíc.`,
              )}
            </li>
          </ul>

          <div className="ds-calc__politician-guide">
            <h4 className="ds-eyebrow ds-eyebrow--muted">Scénáře podle politických priorit</h4>
            <p className="ds-calc__guide-intro">
              {staticNbsp(
                "Každý scénář vychází z pětadvacítek a popisuje posun od nich – ostatní táhla i spotřební daně vrátí na výchozí hodnoty. Tabulka pod ním dál ukazuje rozdíl proti dnešku.",
              )}
            </p>
            <ul className="ds-calc__guide-scenarios">
              {politicianGuideItems.map((item) => {
                const isActive = isSameConfig(config, item.scenario.config);
                const scenarioName = item.title.replace(/:$/, "");
                return (
                  <li key={item.scenario.id} className="ds-calc__guide-scenario">
                    <span className="ds-calc__guide-scenario-text">
                      <strong>{staticNbsp(item.title)}</strong>{" "}
                      {typeof item.body === "string" ? staticNbsp(item.body) : item.body}
                    </span>
                    <button
                      type="button"
                      className={`ds-calc__scenario-btn${isActive ? " ds-calc__scenario-btn--active" : ""}`}
                      aria-pressed={isActive}
                      aria-label={
                        isActive ? `Nastaveno – ${scenarioName}` : `Ukázat scénář: ${scenarioName}`
                      }
                      onClick={() => {
                        setConfig(item.scenario.config);
                        window.requestAnimationFrame(() => {
                          tableSegRef.current?.scrollIntoView({
                            block: "start",
                            behavior: prefersReducedMotion() ? "auto" : "smooth",
                          });
                        });
                      }}
                    >
                      {isActive ? "Nastaveno" : "Ukázat"}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          <div
            ref={tableSegRef}
            className="ds-calc__seg ds-calc__table-seg"
            role="group"
            aria-label="Zobrazení rozdílu"
          >
            <button
              type="button"
              className={`ds-calc__seg-btn${showRealAfterVat ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={showRealAfterVat}
              onClick={() => setShowRealAfterVat(true)}
            >
              {isEuMin ? staticNbsp("Reálně po DPH a spotř.") : "Reálně po DPH"}
            </button>
            <button
              type="button"
              className={`ds-calc__seg-btn${!showRealAfterVat ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={!showRealAfterVat}
              onClick={() => setShowRealAfterVat(false)}
            >
              Nominálně na účet
            </button>
            {isSteadyState && (
              <button
                type="button"
                className={`ds-calc__seg-btn ds-calc__seg-btn--blue${includePrivateSaving ? " ds-calc__seg-btn--active" : ""}`}
                aria-pressed={includePrivateSaving}
                onClick={() => setIncludePrivateSaving((v) => !v)}
              >
                −10{NBSP}% vlastní spoření
              </button>
            )}
          </div>

          <div className="ds-calc__table-wrap">
            <table className="ds-calc__table ds-calc__table--households">
              <caption className="sr-only">
                Dopad nastavených sedmi čísel na {households.length} typových domácností měsíčně
              </caption>
              <thead>
                <tr>{householdColumnHeaders}</tr>
              </thead>
              {householdGroups.map((group, groupIdx) => (
                <tbody key={group.key}>
                  <tr className="ds-calc__group-row">
                    <th colSpan={6} scope="rowgroup" className="ds-calc__group-heading">
                      <span className="ds-calc__group-heading-text">{staticNbsp(group.label)}</span>
                    </th>
                  </tr>
                  {groupIdx > 0 && (
                    <tr className="ds-calc__subhead-row">{householdColumnHeaders}</tr>
                  )}
                  {group.items.map((h) => {
                    const isOpen = expandedRows.has(h.id);
                    const isNonComparable = h.isNonComparableSteadyStatePensioner;
                    const diff = getDisplayDiff(h);
                    const roundedDiff = diff !== null ? Math.round(diff) : null;
                    const diffPillClass =
                      roundedDiff === null || roundedDiff === 0
                        ? "ds-calc__diff-pill--neutral"
                        : roundedDiff > 0
                          ? "ds-calc__diff-pill--pos"
                          : "ds-calc__diff-pill--neg";
                    return (
                      <Fragment key={h.id}>
                        <tr>
                          <th scope="row">
                            <button
                              type="button"
                              className="ds-calc__row-btn"
                              aria-expanded={isOpen}
                              onClick={() => toggleRow(h.id)}
                            >
                              <span className="ds-calc__row-expand-icon" aria-hidden="true">
                                {isOpen ? "−" : "+"}
                              </span>
                              <span>
                                {staticNbsp(h.label)}
                                <span className="ds-calc__row-note">{staticNbsp(h.shortNote)}</span>
                              </span>
                            </button>
                          </th>
                          <td className="num">
                            {isNonComparable || diff === null ? (
                              <>
                                <span className="ds-calc__diff-pill ds-calc__diff-pill--neutral">
                                  nelze určit
                                </span>{" "}
                                <span className="ds-calc__row-note">bez znalosti úspor</span>
                              </>
                            ) : (
                              <span className={`ds-calc__diff-pill ${diffPillClass}`}>
                                {fmtSignedKc(diff)}
                              </span>
                            )}
                          </td>
                          <td className="num">{fmtKc(h.todayNetMonthly)}</td>
                          <td className="num">
                            {isNonComparable || h.newNetNominalMonthly === null
                              ? `z${NBSP}úspor`
                              : fmtKc(h.newNetNominalMonthly)}
                          </td>
                          <td className="num">
                            {isNonComparable ||
                            h.group === "pensioner" ||
                            h.newEffectiveDirectPct === null ? (
                              "—"
                            ) : (
                              <>
                                {fmtPct(h.todayEffectivePct)} →{" "}
                                <strong>{fmtPct(h.newEffectiveDirectPct)}</strong>
                              </>
                            )}
                          </td>
                          <td className="num">
                            {h.group === "pensioner" ? (
                              "—"
                            ) : (
                              <>
                                {fmtPct(h.todayMarginalRatePct)} →{" "}
                                <strong>{fmtPct(h.localMarginalRatePct)}</strong>
                              </>
                            )}
                          </td>
                        </tr>
                        {isOpen && (
                          <tr className="ds-calc__row-detail">
                            <td colSpan={6}>
                              <div className="ds-calc__steps">
                                {h.formulaSteps.map((step, stepIdx) => (
                                  <div key={`${h.id}-step-${String(stepIdx)}`}>
                                    {czechNbsp(step)}
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        )}
                      </Fragment>
                    );
                  })}
                </tbody>
              ))}
            </table>
          </div>

          <p className="ds-body ds-calc__table-note">
            {staticNbsp(
              "Tabulka je seřazená podle principu, na kterém se (aspoň slovně) shodne naprostá většina: pokud už tu stát máme, má nejvíc pomáhat těm, kdo to nejvíc potřebují. Proto začíná rodinami s dětmi a důchodci. Dnešní pravidla to často obracejí: ředitel s milionem měsíčně odvede státu menší díl než mediánová mzda, dokonce menší než skladník s minimální mzdou. OSVČ s paušálem odvede ani ne polovinu toho, co mediánová mzda – viz sloupec „Státu bez DPH“.",
            )}
          </p>
        </div>

        {/* Osobní kalkulačka: Jak to vyjde mně – hned pod 15 případy */}
        <div className="ds-calc__me" aria-labelledby="calc-me-heading">
          <div className="ds-calc__block-head">
            <h3 id="calc-me-heading" className="ds-h3">
              Jak to vyjde mně?
            </h3>
          </div>

          <div className="ds-calc__seg" role="group" aria-label="Typ vašeho příjmu">
            {ROLE_OPTIONS.map((r) => (
              <button
                key={r.kind}
                type="button"
                className={`ds-calc__seg-btn ds-calc__seg-btn--blue${custom.kind === r.kind ? " ds-calc__seg-btn--active" : ""}`}
                aria-pressed={custom.kind === r.kind}
                onClick={() => handleRoleChange(r.kind)}
              >
                {r.label}
              </button>
            ))}
          </div>

          <div className="ds-calc__me-inputs">
            <div className="ds-calc__field">
              <label htmlFor="me-amount" className="ds-calc__field-label">
                {custom.kind === "employee"
                  ? "Hrubá měsíční mzda (Kč)"
                  : custom.kind === "osvc_pausal" || custom.kind === "osvc_expenses"
                    ? "Průměrné měsíční tržby (Kč)"
                    : custom.kind === "sro_owner"
                      ? custom.sroRetainInFirm
                        ? staticNbsp("Měsíční zisk před odpisy a daní (Kč)")
                        : "Měsíční zisk firmy před daní (Kč)"
                      : "Dnešní hrubý měsíční důchod (Kč)"}
              </label>
              <MoneyInput
                id="me-amount"
                className="ds-calc__input"
                max={5_000_000}
                step={1_000}
                value={custom.monthlyAmount}
                onChange={(next) =>
                  setCustom((p) => ({
                    ...p,
                    monthlyAmount: next,
                  }))
                }
              />
            </div>

            {custom.kind === "employee" && (
              <div className="ds-calc__field">
                <label htmlFor="me-second" className="ds-calc__field-label">
                  Mzda partnera (0 = sám)
                </label>
                <MoneyInput
                  id="me-second"
                  className="ds-calc__input"
                  max={5_000_000}
                  step={1_000}
                  value={custom.secondEarnerGrossMonthly}
                  onChange={(next) =>
                    setCustom((p) => ({
                      ...p,
                      secondEarnerGrossMonthly: next,
                    }))
                  }
                />
              </div>
            )}

            {(custom.kind === "osvc_pausal" || custom.kind === "osvc_expenses") && (
              <div className="ds-calc__field">
                <label htmlFor="me-real-exp" className="ds-calc__field-label">
                  Reálné náklady (% z{NBSP}tržeb)
                </label>
                <MoneyInput
                  id="me-real-exp"
                  className="ds-calc__input"
                  max={85}
                  step={5}
                  value={Math.round(custom.realExpenseRatio * 100)}
                  onChange={(next) =>
                    setCustom((p) => ({
                      ...p,
                      realExpenseRatio: Math.min(85, Math.max(0, next)) / 100,
                    }))
                  }
                />
              </div>
            )}

            {(custom.kind === "osvc_expenses" || custom.kind === "osvc_pausal") && (
              <div className="ds-calc__field">
                <label
                  htmlFor="me-stat-exp"
                  className="ds-calc__field-label"
                  title={
                    custom.kind === "osvc_pausal"
                      ? "Do 1 mil. Kč tržeb platí vždy 1. pásmo; nad 1 mil. rozhoduje podíl ≥ 75 % příjmů v dané skupině (§ 2a odst. 5 ZDP, 60% a 80% příjmy se sčítají)."
                      : undefined
                  }
                >
                  {custom.kind === "osvc_pausal"
                    ? staticNbsp("Hlavní činnost (pásmo nad 1 mil.)")
                    : staticNbsp("Dnešní výdaje v daňovém přiznání")}
                </label>
                <select
                  id="me-stat-exp"
                  className="ds-calc__input"
                  value={
                    custom.kind === "osvc_pausal"
                      ? String(pausalActivityRate)
                      : custom.statutoryExpenseRate === null
                        ? "actual"
                        : String(custom.statutoryExpenseRate)
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (custom.kind === "osvc_pausal") {
                      const nextActivity: OsvcLumpSumRate =
                        val === "0.4" ? 0.4 : val === "0.8" ? 0.8 : 0.6;
                      setPausalActivityRate(nextActivity);
                      return;
                    }
                    const nextRate: OsvcLumpSumRate | null =
                      val === "0.4" ? 0.4 : val === "0.6" ? 0.6 : val === "0.8" ? 0.8 : null;
                    setCustom((p) => ({
                      ...p,
                      statutoryExpenseRate: nextRate,
                    }));
                  }}
                >
                  {custom.kind === "osvc_pausal" ? (
                    <>
                      <option value="0.4">{staticNbsp("40 % svobodné povolání")}</option>
                      <option value="0.6">{staticNbsp("60 % živnost")}</option>
                      <option value="0.8">{staticNbsp("80 % řemeslo")}</option>
                    </>
                  ) : (
                    <>
                      <option value="actual">Skutečné výdaje (evidence)</option>
                      <option value="0.4">{staticNbsp("40 % výdajový paušál")}</option>
                      <option value="0.6">{staticNbsp("60 % výdajový paušál")}</option>
                      <option value="0.8">{staticNbsp("80 % výdajový paušál")}</option>
                    </>
                  )}
                </select>
              </div>
            )}

            {custom.kind === "sro_owner" && (
              <div className="ds-calc__field">
                <span className="ds-calc__field-label">Co děláte se ziskem?</span>
                <div className="ds-calc__seg">
                  <button
                    type="button"
                    className={`ds-calc__seg-btn${!custom.sroRetainInFirm ? " ds-calc__seg-btn--active" : ""}`}
                    aria-pressed={!custom.sroRetainInFirm}
                    onClick={() => setCustom((p) => ({ ...p, sroRetainInFirm: false }))}
                  >
                    Vyplácím si
                  </button>
                  <button
                    type="button"
                    className={`ds-calc__seg-btn${custom.sroRetainInFirm ? " ds-calc__seg-btn--active" : ""}`}
                    aria-pressed={custom.sroRetainInFirm}
                    onClick={() => setCustom((p) => ({ ...p, sroRetainInFirm: true }))}
                  >
                    Nechávám ve firmě
                  </button>
                </div>
              </div>
            )}

            {custom.kind === "sro_owner" && custom.sroRetainInFirm && (
              <div className="ds-calc__field">
                <label htmlFor="me-sro-inv" className="ds-calc__field-label">
                  {staticNbsp("Investuji ročně (Kč)")}
                </label>
                <MoneyInput
                  id="me-sro-inv"
                  className="ds-calc__input"
                  max={50_000_000}
                  step={50_000}
                  value={custom.sroAnnualInvestment}
                  onChange={(next) =>
                    setCustom((p) => ({
                      ...p,
                      sroAnnualInvestment: next,
                    }))
                  }
                />
              </div>
            )}

            {custom.kind !== "pensioner" &&
              !(custom.kind === "sro_owner" && custom.sroRetainInFirm) && (
                <div className="ds-calc__field">
                  <span className="ds-calc__field-label">
                    {staticNbsp("Vyživované děti (do 18 let)")}
                  </span>
                  <div
                    className="ds-calc__seg"
                    role="group"
                    aria-label="Počet vyživovaných dětí do 18 let"
                  >
                    {CHILDREN_OPTIONS.map((n) => (
                      <button
                        key={n}
                        type="button"
                        className={`ds-calc__seg-btn${custom.children === n ? " ds-calc__seg-btn--active" : ""}`}
                        aria-pressed={custom.children === n}
                        onClick={() => setCustom((p) => ({ ...p, children: n }))}
                      >
                        {n}
                      </button>
                    ))}
                  </div>
                </div>
              )}
          </div>

          {custom.kind === "employee" && (
            <p className="ds-calc__me-note">
              {czechNbsp(
                custom.secondEarnerGrossMonthly > 0
                  ? `Počítá se z celé ceny práce obou – hrubé mzdy i skryté odvody firem (${fmtKc(custom.monthlyAmount + custom.secondEarnerGrossMonthly)} → ${fmtKc(customResult.laborCostMonthly)}).`
                  : `Počítá se z celé ceny práce – hrubá mzda i skryté odvody firmy (${fmtKc(custom.monthlyAmount)} → ${fmtKc(customResult.laborCostMonthly)}).`,
              )}
            </p>
          )}

          {custom.kind === "sro_owner" && custom.sroRetainInFirm && (
            <p className="ds-calc__me-note">
              {czechNbsp(
                custom.sroAnnualInvestment > 0
                  ? `Srovnává čistě firemní daň ze zisku před odpisy: dnes 21 % DPPO s odpisem rozloženým do 5 let (2.${NBSP}odpisová skupina, nový stroj v 1.${NBSP}roce 30 % zrychleně) vs. ${yPct} % na Pohlednici 02 se 100% odpisem hned. Počítá s majetkem nad 80 000 Kč – levnější věci jdou do nákladů už dnes. Bez platby majitele za zdravotnictví.${isSteadyState ? "" : " Důchodovou daň z ponechaného zisku zaplatí majitel až při výplatě zisku, prodeji podílu nebo likvidaci firmy."} Úroky z úvěrů si firma dnes odečte, na Pohlednici 02 ne. Kalkulačka bere zadaný zisk už po úrocích a na Pohlednici 02 je nepřičítá, takže skutečný rozdíl vyjde firmě s úvěrem o ${yPct} % zaplacených úroků horší než zobrazený.`
                  : `Srovnává čistě firemní zdanění nerozděleného zisku (21 % DPPO vs. ${yPct} % na Pohlednici 02; 100% odpis se projeví až při zadání roční investice). Bez platby majitele za zdravotnictví.${isSteadyState ? "" : " Důchodovou daň z ponechaného zisku zaplatí majitel až při výplatě zisku, prodeji podílu nebo likvidaci firmy."} Úroky z úvěrů si firma dnes odečte, na Pohlednici 02 ne. Kalkulačka bere zadaný zisk už po úrocích a na Pohlednici 02 je nepřičítá, takže skutečný rozdíl vyjde firmě s úvěrem o ${yPct} % zaplacených úroků horší než zobrazený.`,
              )}
            </p>
          )}

          {custom.kind === "osvc_pausal" && custom.monthlyAmount * 12 > 2_000_000 && (
            <p className="ds-calc__me-note">
              Roční tržby ({fmtKc(custom.monthlyAmount * 12)}) přesahují limit 2{NBSP}mil.{NBSP}Kč
              pro paušální daň{NBSP}– dnešní základna je proto spočítána s{NBSP}
              {Math.round(pausalActivityRate * 100)}% výdajovým paušálem.
            </p>
          )}

          {/* Výsledné dlaždice osobního výpočtu */}
          <div
            className={`ds-calc__me-results${custom.kind === "sro_owner" && custom.sroRetainInFirm && custom.sroAnnualInvestment <= 0 ? " ds-calc__me-results--3" : ""}`}
          >
            <div className="ds-calc__me-card">
              <span className="ds-calc__kpi-label">Dnes čistě (2026)</span>
              <span className="ds-calc__kpi-val">{fmtKc(customResult.todayNetMonthly)}</span>
              <span className="ds-calc__kpi-sub">
                {custom.kind === "employee"
                  ? czechNbsp(
                      `státu ${fmtKc(customResult.todayTotalTaxMonthly)} (${fmtPct(customResult.todayEffectivePct)} z ceny práce ${fmtKc(customResult.laborCostMonthly)})`,
                    )
                  : `státu ${fmtKc(customResult.todayTotalTaxMonthly)} (${fmtPct(customResult.todayEffectivePct)})`}
              </span>
            </div>

            <div className="ds-calc__me-card">
              <span className="ds-calc__kpi-label">Dvě pohlednice čistě</span>
              <span className="ds-calc__kpi-val">
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.newNetNominalMonthly === null
                  ? `z${NBSP}úspor`
                  : fmtKc(customResult.newNetNominalMonthly)}
              </span>
              <span className="ds-calc__kpi-sub">
                {customResult.isNonComparableSteadyStatePensioner
                  ? isSteadyState
                    ? `průběžný důchod 0${NBSP}Kč${NBSP}· vlastní úspory`
                    : czechNbsp(
                        `důchod ${fmtKc(macro.pensionMonthlyGross)} nepokryje zdravotnictví ${fmtKc(config.healthAdultMonthly)}`,
                      )
                  : custom.kind === "sro_owner" && custom.sroRetainInFirm
                    ? custom.sroAnnualInvestment > 0
                      ? `Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}Kč${NBSP}· 100% odpis hned`
                      : `Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}Kč${NBSP}· bez investice`
                    : custom.kind === "employee"
                      ? `z${NBSP}ceny práce ${fmtKc(customResult.laborCostMonthly)}: Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}· důch.${NBSP}${fmtInt(customResult.newPensionTaxMonthly)}${NBSP}· zdrav.${NBSP}${fmtInt(customResult.newHealthTotalMonthly)}${NBSP}Kč`
                      : `Y${NBSP}${fmtInt(customResult.newTaxYMonthly)}${NBSP}· důch.${NBSP}${fmtInt(customResult.newPensionTaxMonthly)}${NBSP}· zdrav.${NBSP}${fmtInt(customResult.newHealthTotalMonthly)}${NBSP}Kč`}
              </span>
            </div>

            <div className={`ds-calc__me-card ${meNominalTone.card}`}>
              <span className="ds-calc__kpi-label">
                {custom.kind === "sro_owner" && custom.sroRetainInFirm
                  ? staticNbsp("Rozdíl ve firmě / měs.")
                  : "Rozdíl na účet / měs."}
              </span>
              <span className={`ds-calc__kpi-val ${meNominalTone.val}`}>
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.diffNominalMonthly === null
                  ? "nelze určit"
                  : fmtSignedKc(customResult.diffNominalMonthly)}
              </span>{" "}
              <span className="ds-calc__kpi-sub">
                {customResult.isNonComparableSteadyStatePensioner ||
                customResult.diffNominalMonthly === null
                  ? isSteadyState
                    ? staticNbsp(`bez znalosti úspor${NBSP}· záchranná síť 50 mld.`)
                    : czechNbsp(
                        `bez znalosti úspor${NBSP}· doplatek zdravotnictví ${fmtKc(macro.pensionerHealthShortfallMonthly)}`,
                      )
                  : custom.kind === "sro_owner" &&
                      custom.sroRetainInFirm &&
                      custom.sroAnnualInvestment > 0
                    ? `stejná investice každý rok${NBSP}· ročně ${fmtSignedKc(customResult.diffNominalMonthly * 12)}`
                    : `ročně ${fmtSignedKc(customResult.diffNominalMonthly * 12)}${
                        isSteadyState && !(custom.kind === "sro_owner" && custom.sroRetainInFirm)
                          ? " (před vlastním spořením na stáří)"
                          : ""
                      }`}
              </span>
            </div>

            {custom.kind === "sro_owner" && custom.sroRetainInFirm ? (
              custom.sroAnnualInvestment > 0 ? (
                <div className={`ds-calc__me-card ${meYear1Tone.card}`}>
                  <span className="ds-calc__kpi-label">{`1.${NBSP}rok investice${NBSP}/ měs.`}</span>
                  <span className={`ds-calc__kpi-val ${meYear1Tone.val}`}>
                    {fmtSignedKc(
                      customResult.sroYear1DiffMonthly ?? customResult.diffNominalMonthly ?? 0,
                    )}
                  </span>{" "}
                  <span className="ds-calc__kpi-sub">
                    {`ročně ${fmtSignedKc((customResult.sroYear1DiffMonthly ?? 0) * 12)}${NBSP}· 1.${NBSP}rok: zrychlený odpis 30${NBSP}% vs. 100${NBSP}%`}
                  </span>
                </div>
              ) : null
            ) : (
              <div className={`ds-calc__me-card ${meRealTone.card}`}>
                <span className="ds-calc__kpi-label">
                  {isEuMin
                    ? staticNbsp("Reálně po DPH a spotř.")
                    : staticNbsp("Reálně po DPH / měs.")}
                </span>
                <span className={`ds-calc__kpi-val ${meRealTone.val}`}>
                  {customResult.isNonComparableSteadyStatePensioner ||
                  customResult.diffRealMonthly === null
                    ? "nelze určit"
                    : fmtSignedKc(customResult.diffRealMonthly)}
                </span>{" "}
                <span className="ds-calc__kpi-sub">
                  {customResult.isNonComparableSteadyStatePensioner ||
                  customResult.vatHitMonthly === null ? (
                    czechNbsp(
                      isSteadyState
                        ? `bez znalosti úspor${NBSP}· důchodová daň 0 %`
                        : `bez znalosti úspor${NBSP}· důchodová daň ${penPct} %`,
                    )
                  ) : (
                    <>
                      {isEuMin &&
                      customResult.exciseSavingMonthly !== null &&
                      customResult.exciseSavingMonthly > 0.5
                        ? `DPH ${fmtPct(customResult.vatShockPct)} (${fmtSignedKc(-customResult.vatHitMonthly)})${NBSP}· spotř. +${fmtKc(customResult.exciseSavingMonthly)}`
                        : `koš DPH ${fmtPct(customResult.vatShockPct)} (${fmtSignedKc(-customResult.vatHitMonthly)})`}
                      {isSteadyState && custom.kind !== "pensioner"
                        ? `${NBSP}· před vlastním spořením`
                        : ""}
                    </>
                  )}
                </span>
              </div>
            )}
          </div>

          <details className="ds-calc__details">
            <summary className="ds-calc__summary">
              <span>Rozpis vašeho výpočtu krok za krokem</span>
              <Chevron />
            </summary>
            <div className="ds-calc__details-body">
              <div className="ds-calc__steps">
                {customResult.formulaSteps.map((step, stepIdx) => (
                  <div key={`custom-step-${String(stepIdx)}`}>{czechNbsp(step)}</div>
                ))}
              </div>
            </div>
          </details>
        </div>

        {/* Makro-tabulka (1:1 s tabulkou v článku) */}
        <div className="ds-calc__block">
          <div className="ds-calc__block-head">
            <h3 className="ds-h3">Tři řádky veřejných financí</h3>
          </div>

          <p className="ds-body ds-calc__intro">
            {staticNbsp(
              `Kalkulačka nemodeluje jen příjmy státního rozpočtu (~2,0 bil. Kč bez dotací z EU), ale celý výběr daní veřejných financí (${fmtMld(MACRO_2026.totalCashGfsMld, 0)} Kč pro stát, obce, kraje i zdravotní pojišťovny; bez dotací z EU a bez schodku).`,
            )}
          </p>

          <div className="ds-calc__seg ds-calc__table-seg" role="group" aria-label="Spotřební daně">
            <button
              type="button"
              className={`ds-calc__seg-btn${config.exciseMode === "current" ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={config.exciseMode === "current"}
              onClick={() => updateConfig({ exciseMode: "current" })}
            >
              {staticNbsp(`Dnešní spotřební (${fmtMld(MACRO_2026.exciseCurrentMld, 1)})`)}
            </button>
            <button
              type="button"
              className={`ds-calc__seg-btn${config.exciseMode === "eu_min" ? " ds-calc__seg-btn--active" : ""}`}
              aria-pressed={config.exciseMode === "eu_min"}
              onClick={() => updateConfig({ exciseMode: "eu_min" })}
            >
              {staticNbsp(`Minimum EU (${fmtMld(MACRO_2026.exciseEuMinMld, 0)})`)}
            </button>
          </div>

          <div className="ds-calc__table-wrap">
            <table className="ds-calc__table">
              <caption className="sr-only">
                Příjmy a výdaje veřejných rozpočtů v miliardách Kč: dnes (2026) oproti vašemu
                nastavení
              </caption>
              <thead>
                <tr>
                  <th scope="col">Položka</th>
                  <th scope="col" className="num">
                    Dnes (2026)
                  </th>
                  <th scope="col" className="num">
                    Vaše nastavení
                  </th>
                  <th scope="col" className="num">
                    Poznámka / bilance
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">
                    <strong>Daně do rozpočtu</strong>
                    <span className="ds-calc__row-note">
                      {czechNbsp(
                        `stát, obce a kraje: Y${NBSP}${yPct} %, DPH ${effectiveVatDisplay}, spotřební ${fmtCleanDec(macro.exciseMld)} a poplatky ${fmtInt(macro.otherFeesMld)} mld.`,
                      )}
                    </span>
                  </th>
                  <td className="num">{fmtMld(macro.todayRow1Mld)}</td>
                  <td className="num">
                    <strong>
                      {fmtUnsignedRangeMld(macro.row1RevenueConsMld, macro.row1RevenueHrMld)}
                    </strong>
                  </td>
                  <td className="num">
                    potřeba {fmtMld(macro.row1NeedTotalMld)} (
                    <span
                      className={
                        macro.row1BalanceMidMld > 25
                          ? "ds-calc__pos"
                          : macro.row1BalanceMidMld >= -25
                            ? "ds-calc__blue"
                            : "ds-calc__neg"
                      }
                    >
                      {fmtSignedMld(macro.row1BalanceMidMld)}
                    </span>
                    )
                    <span className="ds-calc__row-note">
                      opatrně {fmtSignedMld(macro.row1BalanceConsMld, 1)} (vč. DPH státu{" "}
                      {fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)})
                    </span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <strong>Zdravotnictví (přímo)</strong>
                    <span className="ds-calc__row-note">
                      {czechNbsp(
                        isSteadyState
                          ? `horní odhad: pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} důchodci z úspor (část za nemajetné kryje záchranná síť 50 mld. v řádku 1); stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`
                          : hasPartialSeniorZpTopUp
                            ? `horní odhad: pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}); důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)}) + až ${fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld)} doplatek z úspor + stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`
                            : `pracující (${fmtMld(macro.healthcare.activeAdultsMld)}) + děti (${fmtMld(macro.healthcare.childrenDirectMld)}); důchodci z důchodů (${fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld)}) + stát z rozpočtu (${fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld)})`,
                      )}
                    </span>
                  </th>
                  <td className="num">{fmtMld(macro.todayRow2Mld)}</td>
                  <td className="num">
                    <strong>{fmtMld(macro.healthcare.directHouseholdRow2Mld)}</strong>
                    {hasSeniorDirectZpUpperBound && (
                      <span className="ds-calc__row-note">horní odhad</span>
                    )}
                  </td>
                  <td className="num">
                    celkem {fmtMld(macro.healthcare.totalSystemFundingMld, 1)} vs.{" "}
                    {fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)}
                    <span className="ds-calc__row-note">
                      {fmtNumDec(MACRO_2026.zpPublicFundedTodayMld, 1)}{" "}
                      {fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)} DPH ·{" "}
                      <span
                        className={
                          zpStatus === "pos"
                            ? "ds-calc__pos"
                            : zpStatus === "blue"
                              ? "ds-calc__blue"
                              : "ds-calc__neg"
                        }
                      >
                        {fmtSignedMld(macro.healthcare.systemBalanceVsTodayVatAdjustedMld, 1)}
                      </span>
                    </span>
                  </td>
                </tr>
                <tr>
                  <th scope="row">
                    <strong>Starobní důchody</strong>
                    <span className="ds-calc__row-note">
                      {isSteadyState
                        ? `cílový stav: důchodová daň 0${NBSP}%, záchranná síť 50${NBSP}mld. v${NBSP}rozpočtu`
                        : `důchodová daň ${Math.round(config.pensionTaxRate * 100)}${NBSP}% nad X → 2,396${NBSP}mil. důchodců × ${fmtKc(macro.pensionMonthlyGross)}/měs.`}
                    </span>
                  </th>
                  <td className="num">{fmtMld(macro.todayRow3Mld)}</td>
                  <td className="num">
                    <strong>{fmtMld(macro.oldAgePensionsTotalMld)}</strong>
                  </td>
                  <td className="num">základna {fmtMld(macro.pensionTaxBaseMld)}</td>
                </tr>
                <tr className="ds-calc__row-total">
                  <th scope="row">
                    {hasSeniorDirectZpUpperBound
                      ? "Celkem (horní odhad, bez dvojího započtení)"
                      : "Celkem (bez dvojího započtení)"}
                  </th>
                  <td className="num">{fmtMld(macro.todayConsolidatedMld)}</td>
                  <td className="num">
                    {fmtUnsignedRangeMld(
                      macro.totalConsolidatedConsMld,
                      macro.totalConsolidatedHrMld,
                    )}
                  </td>
                  <td className="num">
                    střed {fmtSignedMld(macro.totalConsolidatedMidMld - macro.todayConsolidatedMld)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="ds-body ds-calc__intro">
            {staticNbsp(
              "Kalkulačka počítá náhradu dnešního výběru daní při dnešním schodku (MF ČR: 2,8 % HDP), ne vyrovnaný rozpočet.",
            )}
          </p>

          {/* Detailní rozpad příjmů a výdajů */}
          <details className="ds-calc__details">
            <summary className="ds-calc__summary">
              <span>Detailní rozpad miliard (základna Y, DPH, výdaje obecného rozpočtu)</span>
              <Chevron />
            </summary>
            <div className="ds-calc__details-body">
              <div className="ds-calc__breakdown-grid">
                <div>
                  <p className="ds-eyebrow ds-eyebrow--muted ds-calc__quota-head">
                    Příjmy obecného rozpočtu
                  </p>
                  <div className="ds-calc__kv-list">
                    <div className="ds-calc__kv">
                      <span>Daň Y (konzervativní základna)</span>
                      <span className="ds-calc__kv-val">{fmtMld(macro.yRevenueConsMld, 1)}</span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        {staticNbsp(
                          `Daň Y (rozšířená domácí základna Hall–Rabushka, horní odhad +${fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld., bez čistého exportu NX ≈ +436 mld.)`,
                        )}
                      </span>
                      <span className="ds-calc__kv-val">{fmtMld(macro.yRevenueHrMld, 1)}</span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        {staticNbsp(
                          "Odpočet X ze základny Y (už odečten v řádcích daně Y výše · mimo součet)",
                        )}
                      </span>
                      <span className="ds-calc__kv-val ds-calc__muted">
                        {fmtMld(macro.xDeductedMacroMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>Výnos DPH (základ {fmtMld(macro.vatBaseEffectiveMld, 1)})</span>
                      <span className="ds-calc__kv-val">{fmtMld(macro.vatRevenueMld, 1)}</span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>Spotřební daně + ostatní poplatky</span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.exciseMld + macro.otherFeesMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        Rezerva z{NBSP}nevyčerpaného X{NBSP}na{NBSP}děti (mimo součet ·
                        konzervativní rezerva)
                      </span>
                      <span className="ds-calc__kv-val ds-calc__muted">
                        {fmtSignedMld(macro.nonRefundableChildXBufferMld, 1)}
                      </span>
                    </div>
                  </div>
                </div>

                <div>
                  <p className="ds-eyebrow ds-eyebrow--muted ds-calc__quota-head">
                    Výdajová potřeba obecného rozpočtu
                  </p>
                  <div className="ds-calc__kv-list">
                    <div className="ds-calc__kv">
                      <span>Jádro státu (obrana, školy, obce, dluh, dávky)</span>
                      <span className="ds-calc__kv-val">{fmtMld(macro.row1CoreStateMld, 1)}</span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>Nemocenská, mateřská a{NBSP}politika zaměstnanosti</span>
                      <span className="ds-calc__kv-val">{fmtMld(macro.row1SicknessSpzMld, 1)}</span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>Invalidní a{NBSP}pozůstalostní důchody</span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1DisabilitySurvivorMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>
                        Stát za zdravotnictví (studenti, rodičovská, nezaměstnaní, invalidní
                        důchodci, OBZP)
                      </span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1StateZpNonOldAgeMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>Navýšení invalidních důchodů a{NBSP}dávek kvůli DPH</span>
                      <span className="ds-calc__kv-val">
                        {fmtMld(macro.row1VatDisabilitySocialValorizationMld, 1)}
                      </span>
                    </div>
                    <div className="ds-calc__kv">
                      <span>{staticNbsp("Neodečitatelná DPH nákupů státu a obcí (S.13)")}</span>
                      <span className="ds-calc__kv-val">
                        {fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}
                      </span>
                    </div>
                    {macro.row1SteadySeniorSafetyNetMld > 0 && (
                      <div className="ds-calc__kv">
                        <span>Záchranná síť pro seniory (cílový stav)</span>
                        <span className="ds-calc__kv-val">
                          {fmtMld(macro.row1SteadySeniorSafetyNetMld, 1)}
                        </span>
                      </div>
                    )}
                    <div className="ds-calc__kv">
                      <span>
                        {staticNbsp(
                          "Mimo obecný rozpočet: neodečitatelná DPH nákupů zdravotnictví (7 zdravotních pojišťoven)",
                        )}
                      </span>
                      <span className="ds-calc__kv-val ds-calc__muted">
                        {fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              <p className="ds-calc__me-note">
                {czechNbsp(
                  `Rozklad změny celkového výběru (${fmtSignedMld(totalDeltaMid, 0)}): od lidí a firem ${fmtSignedMld(macro.privateTaxExtractionDeltaMidMld, 0)}, změna DPH veřejných nákupů ${fmtSignedMld(vatSelfMld, 0)} → starobní důchody ${fmtSignedMld(pensionsNetChangeMld, 0)}, valorizace dávek a invalidních důchodů ${fmtSignedMld(benefitsVatMld, 0)}${isSteadyState ? `, záchranná síť ${fmtSignedMld(macro.row1SteadySeniorSafetyNetMld, 0)}` : ""}, bilance stát${NBSP}+${NBSP}zdravotnictví ${fmtSignedMld(macro.combinedRow1Row2RealBalanceMidMld, 1)} (rozptyl ${fmtSignedRangeMld(macro.combinedRow1Row2RealBalanceConsMld, macro.combinedRow1Row2RealBalanceHrMld, 1)}).`,
                )}
              </p>
            </div>
          </details>
        </div>
      </div>

      {politicalRealityNote && (
        <div id="politicka-realita" className="ds-calc__block ds-section-anchor">
          <span id="okruh-06" className="ds-section-anchor" aria-hidden="true" />
          <div className="ds-calc__block-head">
            <h3 className="ds-h3">{politicalRealityHeading ?? "Problém politické reality"}</h3>
          </div>
          <div className="ds-calc__reality">{politicalRealityNote}</div>
        </div>
      )}

      {/* Úplná průhlednost: živé vzorce + reálný TypeScript kód */}
      <div id="overeni-vypoctu" className="ds-calc__block ds-section-anchor">
        <div className="ds-calc__block-head">
          <h3 className="ds-h3">Nevěřte mi, přepočítejte si to</h3>
        </div>
        <p className="ds-body ds-calc__intro">
          Každé číslo v{NBSP}kalkulačce běží přímo ve vašem prohlížeči z{NBSP}
          veřejných dat ČSÚ, MF ČR, Eurostatu, ČSSZ a{NBSP}VZP{NBSP}– žádný skrytý backend.
          Rozklikněte živé vzorce, přesný zdrojový kód níže nebo libovolný řádek v{NBSP}tabulce
          domácností (prameny dat jsou ve{" "}
          <a href="/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla" className="ds-link">
            studii 03
          </a>
          ).
        </p>

        <details className="ds-calc__details">
          <summary className="ds-calc__summary">
            <span>Živé vzorce s{NBSP}právě dosazenými čísly</span>
            <Chevron />
          </summary>
          <div className="ds-calc__details-body">
            <div className="ds-calc__formula-list">
              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">1. Daň Y na obou pohlednicích</span>
                <span className="ds-calc__formula-expr">
                  {czechNbsp(
                    `Předdaňová základna konzervativní = ${fmtInt(MACRO_2026.conservativeBasePreIndirectMld)} − dnešní DPH (${fmtNumDec(MACRO_2026.revenuesCash.vatMld, 1)}) − dnešní spotřební (${fmtNumDec(MACRO_2026.revenuesCash.exciseMld, 1)}) = ${fmtMld(macro.preIndirectFactorBaseConsMld, 1)} (invariantní vůči sazbě DPH i spotřebním daním). Po odečtu X${NBSP}(${fmtMld(macro.xDeductedMacroMld, 1)}) × ${yPct} % = `,
                  )}
                  <strong>{fmtMld(macro.yRevenueConsMld, 1)}</strong>
                  {czechNbsp(
                    ` (rozšířená domácí základna Hall–Rabushka, horní odhad +${fmtInt(MACRO_2026.exactHrBaseAddonMld)} mld., bez čistého exportu NX ≈ +436 mld., pak `,
                  )}
                  <strong>{fmtMld(macro.yRevenueHrMld, 1)}</strong>
                  {")."}
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  {staticNbsp("2. Výnos DPH a neodečitatelná DPH veřejného sektoru")}
                </span>
                <span className="ds-calc__formula-expr">
                  {czechNbsp(
                    isEuMin
                      ? `Základ DPH = ${fmtNumDec(MACRO_2026.vatTaxableBaseNetMld, 1)} − ${fmtNumDec(Math.abs(macro.vatExciseDeltaMld), 1)} mld. (§ 36 odst. 1 a odst. 3 písm. a) ZDPH, empirický B2C podíl ${b2cExciseSharePct} % z poklesu spotřebních daní ${fmtSignedMld(euMinExciseDropMld, 1)}) = ${fmtMld(macro.vatBaseEffectiveMld, 1)} × ${vatPct} % = ${fmtMld(macro.vatRevenueMld, 1)} `
                      : `Základ DPH = ${fmtMld(MACRO_2026.vatTaxableBaseNetMld, 1)} × ${vatPct} % = ${fmtMld(macro.vatRevenueMld, 1)} (při snížení spotřebních daní na minimum EU klesne základ dle § 36 odst. 1 a odst. 3 písm. a) ZDPH o ${fmtMld(euMinVatBaseDropMld, 1)} při empirickém B2C podílu ${b2cExciseSharePct} %). `,
                  )}
                  {czechNbsp(
                    `Na výdajové straně se přičítá změna neodečitatelné DPH nákupů státu a obcí S.13 (${fmtSignedMld(macro.row1VatPublicPurchasesMld, 1)}) a 7 zdravotních pojišťoven (${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)}; primární data Eurostat naio_10_cp16 / gov_10a_exp / hlth_sha11_hchf).`,
                  )}
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  {staticNbsp(
                    "3. Zdravotnictví (rozpad 10,804 mil. pojištěnců s dopočtem aktivních dospělých do celku)",
                  )}
                </span>
                <span className="ds-calc__formula-expr">
                  Pracující ({fmtInt(HEALTH_DISJOINT_GROUPS_2026.activeAdultsNonOldAge)} ×{" "}
                  {fmtKc(config.healthAdultMonthly)} × 12 ={" "}
                  {fmtMld(macro.healthcare.activeAdultsMld, 1)}) + děti (
                  {fmtInt(HEALTH_DISJOINT_GROUPS_2026.children0To17)} ×{" "}
                  {fmtKc(macro.healthcare.childMonthlyCzk)} × 12 ={" "}
                  {fmtMld(macro.healthcare.childrenDirectMld, 1)}) +{" "}
                  {isSteadyState ? (
                    <>
                      starobní důchodci z{NBSP}vlastních úspor – horní odhad (
                      {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                      {fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld, 1)})
                    </>
                  ) : hasPartialSeniorZpTopUp ? (
                    <>
                      starobní důchodci ({fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                      {fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)} z{NBSP}důchodů +
                      doplatek z{NBSP}úspor{" "}
                      {fmtMld(macro.healthcare.oldAgePensionersDirectRow2Mld, 1)})
                    </>
                  ) : (
                    <>
                      starobní důchodci z{NBSP}důchodů (
                      {fmtInt(HEALTH_DISJOINT_GROUPS_2026.oldAgePensioners)} →{" "}
                      {fmtMld(macro.healthcare.oldAgePensionersFromRow3Mld, 1)})
                    </>
                  )}{" "}
                  + stát za zbylé nepracující dospělé z{NBSP}rozpočtu (
                  {fmtInt(HEALTH_DISJOINT_GROUPS_2026.stateAdultsNonOldAge)} →{" "}
                  {fmtMld(macro.healthcare.stateNonOldAgeFromRow1Mld, 1)}) ={" "}
                  <strong>{fmtMld(macro.healthcare.totalSystemFundingMld, 1)}</strong>{" "}
                  {czechNbsp(
                    `(potřeba po DPH ${fmtMld(macro.healthcare.todaySystemFundingVatAdjustedMld, 1)} = dnešní výběr ${fmtMld(MACRO_2026.zpPublicFundedTodayMld, 1)} ${fmtSignedMld(macro.healthcare.vatPurchasesDeltaMld, 1)} DPH; plánované výdaje zdravotních pojišťoven 2026 ~563–571 mld. se schodkem z rezerv).`,
                  )}
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  4. Důchodová daň a{NBSP}vyrovnávací srážka na dividendy vlastních firem
                </span>
                <span className="ds-calc__formula-expr">
                  {czechNbsp(
                    isSteadyState
                      ? "Cílový stav: důchodová daň = 0 %, srážka na dividendy = 0 %, v rozpočtu zůstává záchranná síť 50 mld."
                      : `Základna nad X pracujících = ${fmtNumDec(MACRO_2026.pensionTaxBaseBroadMld, 1)} − vyčerpané X pracujících (${fmtMld(macro.xExhaustion.usedWorkerXMld, 1)}) = ${fmtMld(macro.pensionTaxBaseMld, 1)} × ${Math.round(config.pensionTaxRate * 100)} % = ${fmtMld(macro.oldAgePensionsTotalMld, 1)} ÷ (${fmtInt(DEMOGRAPHY_2026.oldAgePensionersTotal)} × 12) = ${fmtKc(macro.pensionMonthlyGross)}/měs. (${
                          hasPensionHealthShortfall
                            ? `0 Kč na život · zdravotnictví doplácí z úspor ${fmtKc(macro.pensionerHealthShortfallMonthly)}/měs.`
                            : `${fmtKc(macro.pensionerNetLivingMonthly)} na život + ${fmtKc(config.healthAdultMonthly)} zdravotnictví`
                        }). Vyrovnávací srážka na vyplácené zisky vlastních firem d* = t / (1 − Y) = ${fmtPct(macro.sroNeutralWithholdingRate * 100, 2)} → celkové zdanění výplaty nad X přesně Y + t = ${fmtPct(macro.combinedMarginalRateAboveXPct, 1)}.`,
                  )}
                </span>
              </div>

              <div className="ds-calc__formula-item">
                <span className="ds-calc__formula-title">
                  {staticNbsp("5. Metodické poznámky a datové kotvy")}
                </span>
                <span className="ds-calc__formula-expr">
                  {czechNbsp(
                    `Zákonná průměrná mzda 2026 je 48 967 Kč (NV č. 365/2025 Sb., určuje prahy 23 % DPFO a strop SP; skutečná mzda ČSÚ Q1–Q3 2026 byla 50 383 Kč). Průměrný sólo starobní důchod je 21 803 Kč (ČSSZ VI/2026; k IX/2026 21 814 Kč). Výpočet mezd používá plynulý roční model (§ 16 ZDP bez měsíčního zaokrouhlování záloh § 38h). ${
                      isSteadyState
                        ? "Při 0 % důchodové dani je srážka z dividend vlastních s. r. o. 0 %; případný čistý export (NX ≈ +436 mld.) makromodel do příjmů nezapočítává – slouží jako konzervativní rezerva."
                        : `Výnos přechodové ${sroWithholdingPctText}% srážky z dividend vlastních s. r. o. ani případný čistý export (NX ≈ +436 mld.) makromodel do příjmů nezapočítává – slouží jako konzervativní rezerva.`
                    }`,
                  )}
                </span>
              </div>
            </div>
          </div>
        </details>

        <LazyModelSourceDetails
          src="/danova-reforma/implementace/model-source/engine.json"
          githubHref="https://github.com/steida/dekonstrukcestatu/blob/main/lib/tax-reform-model/engine.ts"
          ariaLabel="Zdrojový kód výpočetního enginu kalkulačky (TypeScript)"
          summary={`Přesný zdrojový kód výpočtu · TypeScript (engine.ts · ${fmtInt(modelMeta.engineLineCount)}${NBSP}řádků)`}
        />

        <LazyModelSourceDetails
          src="/danova-reforma/implementace/model-source/data.json"
          githubHref="https://github.com/steida/dekonstrukcestatu/blob/main/lib/tax-reform-model/data.ts"
          ariaLabel="Vstupní data a modelové předpoklady České republiky 2026 pro kalkulačku (TypeScript)"
          summary={`Vstupní data a${NBSP}modelové předpoklady ČR${NBSP}2026 · TypeScript (data.ts · ${modelMeta.dataLineCount}${NBSP}řádků)`}
        />

        <div className="ds-calc__audit-copy">
          <p className="ds-body ds-calc__audit-copy-text">
            {staticNbsp(
              "Výpočet je statický: nepočítá, jak lidé a firmy změní chování – kolik utratí, kolik nakoupí v zahraničí, kolik investují nebo kolik se přesune do šedé ekonomiky. Některé změny by výběr zvýšily, jiné snížily.",
            )}
          </p>
          <p className="ds-body ds-calc__audit-copy-text">
            {staticNbsp("Celý zdrojový kód modelu je veřejný na")}
            {NBSP}
            <ExternalLink
              href="https://github.com/steida/dekonstrukcestatu/tree/main/lib/tax-reform-model"
              className="ds-link"
            >
              GitHubu
            </ExternalLink>
            {staticNbsp(" – můžete ho kdykoli předat vlastní AI nebo přepočítat ručně.")}
          </p>
        </div>
      </div>
    </section>
  );
};
