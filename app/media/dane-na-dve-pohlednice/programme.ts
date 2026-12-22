// The source edits run at 24 fps. Keep cuts on the original frames.
export const FPS = 24;
export const POSTER_FRAME = 47;

export const chapters = [
  {
    id: "intro",
    title: "Úvod",
    frame: 0,
    focus: 20,
    article: {
      title: "Daňová reforma",
      href: "/danova-reforma",
    },
  },
  {
    id: "financak",
    title: "Chytřejší daně",
    frame: 564,
    focus: 62,
    article: {
      title: "Od šperků a\u00a0zlata po smrt",
      href: "/blog/proc-stat-dani-uz-zdanene#od-sperku-a-zlata-az-po-opusteni-republiky-a-smrt",
    },
  },
  {
    id: "rytiri",
    title: "Rytíři",
    frame: 900,
    focus: 76,
    article: {
      title: "Zjednodušovači a\u00a0komplikátoři",
      href: "/blog/zjednodusovaci-a-komplikatori",
    },
  },
  {
    id: "pravice",
    title: "Pravice",
    frame: 1157,
    focus: 88,
    article: {
      title: "„Spravedlivé“ daně",
      href: "/blog/spravedlive-dane",
    },
  },
  {
    id: "jachty",
    title: "Daň z\u00a0jachet",
    frame: 1517,
    focus: 96,
    article: {
      title: "Milionářská daň chudým nepomáhá",
      href: "/blog/milionarska-dan-chudym-nepomaha-co-tedy#dalsi-typy-bumerangu",
    },
  },
  {
    id: "osvc",
    title: "OSVČ",
    frame: 1751,
    focus: 57,
    article: {
      title: "Útěk OSVČ do s.\u00a0r.\u00a0o.",
      href: "/blog/zjednodusovaci-a-komplikatori/02-zdaneni-prace#utek-osvc-do-sro",
    },
  },
  {
    id: "koruna",
    title: "Táž koruna",
    frame: 2093,
    focus: 57,
    article: {
      title: "Proč stát daní už zdaněné?",
      href: "/blog/proc-stat-dani-uz-zdanene#cesta-jedne-vydelane-koruny",
    },
  },
  {
    id: "odpocet",
    title: "Odpočet a\u00a0sazby",
    frame: 2404,
    focus: 36,
    article: {
      title: "Řešení na dvě pohlednice",
      href: "/danova-reforma#reseni-na-dve-pohlednice",
    },
  },
  {
    id: "finale",
    title: "Finále",
    frame: 3033,
    focus: 38,
    article: {
      title: "Implementace a\u00a0kalkulačka",
      href: "/danova-reforma/implementace#kalkulacka",
    },
  },
];

export type Scene = (typeof chapters)[number];
export const programSeconds = 4032 / FPS;

export function sceneAt(seconds: number) {
  // Chrome truncates currentTime to microseconds, even when seeking exactly to a cut.
  const frame = Math.floor((seconds + 0.000001) * FPS);
  return chapters.findLast((scene) => scene.frame <= frame) ?? chapters[0];
}

export function timecode(seconds: number) {
  const value = Math.round(seconds);
  return Math.floor(value / 60) + ":" + String(value % 60).padStart(2, "0");
}

export function lengthOf(scene: Scene) {
  const next = chapters[chapters.indexOf(scene) + 1];
  return (next ? next.frame / FPS : programSeconds) - scene.frame / FPS;
}
