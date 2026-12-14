export interface UpcomingTalk {
  id: string;
  label: string;
  whenWhere: string;
  title: string;
  annotation: string;
}

export const UPCOMING_TALKS: UpcomingTalk[] = [
  {
    id: "dekonstrukce-statu",
    label: "Přednáška",
    whenWhere: "Čas a místo upřesníme",
    title: "Dekonstrukce státu",
    annotation:
      "Dekonstrukce státu je návod na to, jak udělat český stát nejjednodušší, nejspravedlivější a nejdemokratičtější, jak jen to lze (ale ne víc). Když už stát nemůžeme zrušit, tak ať alespoň co nejméně škodí. Současný stát je nesmírně složitý a nespravedlivý, a demokracie se tomu neofeudalismu říká jen proto, že ústavní právníci a politologové skutečnou demokracii ještě neviděli. Teorie, proč je současný stát bližší feudalismu než demokracii, bude jen trochu na začátku. Zbytek bude ryze praktický návod.",
  },
];

export interface MediaEntry {
  outlet: string;
  date: string;
  dateIso: string;
  title: string;
  titleLang?: string;
  href: string;
  note?: string;
  /** Optional tighter note shown in the homepage stream (`/`). */
  homeNote?: string;
  featured?: boolean;
  extras?: { label: string; href: string }[];
}

export const CURATED_MEDIA: MediaEntry[] = [
  {
    outlet: "DVTV",
    date: "23. 11. 2026",
    dateIso: "2026-11-23",
    title:
      "Ostrý duel o daních: 30 miliard lze vybrat na nemovitostech, říká Vilím. Dopadne to na chudé, namítá Steigerwald",
    href: "https://www.dvtv.cz/videos/ostry-duel-o-danich-30-miliard-lze-vybrat-na-nemovitostech-rika-vilim-dopadne-to-na-chude-namita-steigerwald",
    note: "Duel s Petrem Vilímem (PAQ Research) o daních z nemovitostí a dvou pohlednicích.",
    homeNote: "Debata s Petrem Vilímem (PAQ Research).",
    featured: true,
    extras: [
      {
        label: "YouTube Short",
        href: "https://www.youtube.com/shorts/GMK17Se8nHQ",
      },
    ],
  },
  {
    outlet: "CryptoByte 2025",
    date: "zveřejněno 5. 6. 2025",
    dateIso: "2025-06-05",
    title: "Daniel Steigerwald – Dekonstrukce státu",
    href: "https://www.youtube.com/watch?v=3HoOah2oke0",
    note: "Konferenční přednáška o složitosti státu a o tom, jak jej postupně dekonstruovat.",
    homeNote:
      "Přednáška o složitosti státu a o tom, jak jej postupně zjednodušovat.",
    featured: true,
  },
  {
    outlet: "Kryptoplebs #1",
    date: "10. 3. 2025",
    dateIso: "2025-03-10",
    title: "Stát nám nepatří a je třeba ho dekonstruovat",
    href: "https://www.youtube.com/watch?v=LgKVYDQW_OE",
    note: "Rozhovor s Janem Ebrem.",
    featured: true,
  },
  {
    outlet: "ChainCamp 2024",
    date: "zveřejněno 24. 10. 2024",
    dateIso: "2024-10-24",
    title: "Emigrace je možnost, ale není to řešení",
    href: "https://www.youtube.com/watch?v=gpHkdjt66J0",
    note: "Proč útěk ze země neřeší příčinu složitosti státu.",
    homeNote: "Přednáška o tom, proč nestačí před složitým státem utéct.",
    featured: true,
  },
  {
    outlet: "BTC Prague 2024 Keynote (EN)",
    date: "zveřejněno 21. 6. 2024",
    dateIso: "2024-06-21",
    title: "Bitcoin: The End Game",
    titleLang: "en",
    href: "https://www.youtube.com/watch?v=PxHpruxr82Y",
    note: "Hlavní přednáška o zdravých penězích a motivacích států.",
    homeNote: "Zdravé peníze a motivace státu.",
    featured: true,
  },
  {
    outlet: "BTC Prague 2023 (CZ)",
    date: "zveřejněno 26. 7. 2023",
    dateIso: "2023-07-26",
    title: "Slabiny a rizika bitcoinu",
    href: "https://www.youtube.com/watch?v=45ympdflZjI",
    note: "Kritický pohled na limity a rizika Bitcoinu.",
  },
  {
    outlet: "Letní škola Občanského institutu",
    date: "zveřejněno 6. 2. 2022",
    dateIso: "2022-02-06",
    title: "Demonopolizace",
    href: "https://www.youtube.com/watch?v=uAfFLU-WvJo",
    note: "Přednáška o demonopolizaci státních agend.",
    featured: true,
  },
  {
    outlet: "ChainCamp 2020",
    date: "zveřejněno 28. 9. 2020",
    dateIso: "2020-09-28",
    title: "Dekonstrukce státu",
    href: "https://www.youtube.com/watch?v=jclUOz9h4rc",
    note: "Úvodní přednáška představující myšlenku dekonstrukce státu.",
  },
];

export const FEATURED_MEDIA: MediaEntry[] = CURATED_MEDIA.filter(
  (item) => item.featured,
);
