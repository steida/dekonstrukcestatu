# Jak spolu souvisí daně, typografie a Malý princ?

Web, na který se právě díváte, jsem navrhl a postavil podle stejných principů, z jakých vychází Dekonstrukce státu.

Abstraktní principy se obtížně vysvětlují – člověk si je musí představit v hlavě. Lidé jsou ale vizuální tvorové a *vědět* často následuje až po *vidět*.

Proto jsem pro vás připravil tento speciální článek: na první pohled tématem vybočuje (typografie?), ale zdání klame. Klikněte na tlačítko:

<!-- GRID_TOGGLE -->

Právě se vám přes celý web rozsvítily vodorovné linky typografické mřížky. Všimněte si, že spodky písmen v běžném textu, spodní řádky nadpisů, obrázky i bloky kódu sedí na nich – v celočíselných násobcích jediné základní výšky řádku (`1rlh`). Mřížku kdykoliv zapnete i vypnete zkratkou **`Shift + G`**.

Slouží jako rentgen pro kontrolu – bez něj drobné odchylky přehlédne lidské oko i AI (stejně jako člověk bez průhledné cenovky přehlédne skutečnou cenu státu).

Vypadá to jako hračka pro typografy a kodéry. Ve skutečnosti se právě díváte na vizuální model toho, o čem jsou Daně na dvě pohlednice.

Pojďme se podívat, jak spolu souvisí daně, typografie a Malý princ.

---

## Pejsek a kočička proti Saint-Exupérymu

Vezměme si dnešní českou debatu o daních. Na jedné straně stojí 224stránková studie [*Chytřejší daně*](/blog/dekonstrukce-statu-vs-chytrejsi-dane) od PAQ Research, CVF a IDEA. Působí, jako kdyby tým prošel všechny myslitelné způsoby zdanění na světě a naházel je do jednoho kotle jako pejsek s kočičkou, když vařili dort. Od oborových paušálů a tří pásem tichého vína přes cenové mapy nemovitostí až po dědickou daň a zvažovanou daň z odchodu ze země.

Každá přísada má v té studii vlastní graf, tabulku i dobrý úmysl. Jenže dohromady z takového dortu bolí břicho. Opačným směrem jdou **[Daně na dvě pohlednice](/danova-reforma)** – neptám se, co ještě do už tak dost komplikovaného systému výběru daní přihodit, ale co všechno z něj jde vyhodit.

Autor *Malého prince* Antoine de Saint-Exupéry to vystihl v knize *Země lidí* (1939):

> „Dokonalosti není dosaženo tehdy, když už není co přidat, ale tehdy, když už není co odebrat.“

Proč jsou Daně na dvě pohlednice právě **dvě** (jedna pro člověka se mzdou a druhá pro podnikání), a ne jen jedna? Stačí myšlenkový experiment: zkusme vyhodit **odečitatelné náklady** a vybírat daň ze všeho, co přijde na účet. Hned narazíte na Saint-Exupéryho zeď. Stát pak topenáři zdaní nejen jeho patnáctitisícový výdělek, ale i kotel za 85 tisíc – a vyrobí kaskádovou daň z obratu, kdy se totéž zboží zdaní při každém přeprodeji, což zničí specializaci i malé firmy.

A když stát naopak dovolí odečíst každou odchozí platbu z účtu, spadne daňový výběr za týden na nulu. Dokonalost neznamená „nula pravidel“ – znamená bod, ze kterého už nemůžete vyndat jediný šroubek, aniž by se konstrukce rozpadla.

### Proč složitost není chytrost, ale drahá chyba

Lidé si často pletou složitost s chytrostí – čím víc pásem, slev a výjimek, tím promyšlenějším se systém jeví. Stát sice není webová stránka, ale pro obojí platí totéž: jakmile pravidel není minimum, úprava na jednom místě rozbije něco jiného.

V zákonech to škodí mnohem víc než v CSS – nejde v nich o pixely, ale o miliony lidí, kteří na každé pravidlo reagují. Zbytečné výjimky pálí miliony hodin účetních, právníků a úředníků, nahrávají korporacím s lobbisty a trestají malé firmy i lidi s nižšími příjmy, kteří si daňového poradce dovolit nemohou.

Zákony fungují jako letitý zdrojový kód bez jediného refaktoringu – jen se přilepují záplaty, dokud tomu nerozumí nikdo. Největší škoda složitosti je ale jinde: rozpouští cenovku státu v mlze. Mezi skrytými odvody zaměstnavatele, desítkami nepřímých daní a spletí výjimek nemá občan šanci poznat, kolik mu stát skutečně bere. Bez ní nemůže fungovat ani demokratická zpětná vazba.

---

## Plynulá škála místo daňových pásem

Zkuste teď na počítači pomalu zúžit a zase roztáhnout okno prohlížeče – nebo si tenhle článek otevřete na mobilu vedle notebooku. Velikost písma i nadpisů se plynule mění od malého telefonu `320 px` až po široký monitor `1152 px`. Bez jediného skoku. Škálu řídí jediný vzorec postavený na čtyřech konstantách.

Většina webů to řeší jinak: pro mobil, tablet a monitor se zvlášť nastavují pevné velikosti písma, nadpisů i mezer. Jenže obrazovek je bezpočet – malé i velké mobily, skládací telefony, tablety na výšku i na šířku, notebooky, široké monitory, a k tomu čtenáři se zvětšeným písmem. Jakmile místo jednoho vzorce určíte pevné skoky (třeba při 640, 768 a 1024 px), musíte pro každý nadpis, kartu i okraj přidávat zvláštní pravidla a výjimky. Styly pak bobtnají jako daňový zákon – a na dalším displeji se to stejně rozpadne.

Stejně fungují **Daně na dvě pohlednice**. Mají dva viditelné parametry – nezdanitelné minimum **X** a jedinou sazbu **Y %**. Žádná daňová pásma, žádné magické stropy. Chcete štíhlý stát? Otočíte **Y %** dolů. Chcete velký přerozdělovací stát? Zvednete **X** i **Y %** nahoru – ale cenovku vidí každý. Stejný vzorec obslouží pravici i levici, aniž by stát po každých volbách přepisoval daňový zákoník.

Každý arbitrární skok v zákoně totiž funguje stejně ničivě jako ruční skok v layoutu. Vezměme si magické konstanty typu **1,5 milionu Kč** u pásem paušální daně OSVČ nebo **2 miliony Kč** pro povinnou registraci k DPH. Jakmile stát nakreslí umělý práh, lidé začnou ohýbat práci kolem vymyšleného čísla – v prosinci odmítají zakázky, dělí firmy napůl nebo brzdí růst. Plynulá škála žádné takové skoky nemá.

Základní rovnice přitom neznamenají, že web nesmí dýchat. Designer klidně někde přidá víc bílého prostoru (*whitespace*, vzduchu kolem nadpisu nebo karty), jen pořád v celých násobcích základní jednotky – jinak by ruční výjimky nafoukly CSS zhruba z třiadvaceti kilobajtů klidně na **224 kilobajtů** (stejně jako mají *Chytřejší daně* 224 stran). Stejně má fungovat i „lidský přístup“ ve státu: konkrétním lidem v nouzi pomáhejme adresně a odděleně, ne lepením padesáti výjimek do daňového vzorce, který pak křiví pravidla pro všechny.

<!-- DIAGRAM_SCHODY -->

---

## Když hranice existuje: evoluce proti přepisování reality

Možná namítnete: vždyť i tenhle web nějaké zlomy má! Na mobilu vidíte čtyři sloupce, na desktopu dvanáct; navigace se přepíná ze dvou řádků do jednoho. Ano – a tady leží rozdíl mezi dogmatem „žádné hranice neexistují“ a realitou. Na úzký displej se dva sloupce nevejdou a řádek delší než zhruba 70 znaků se lidskému oku špatně čte.

Rozhodující otázka zní: **odkud se ta hranice bere?** Ne z rozmaru designéra ani z tabulky „úhlopříčka iPadu“. Pravidla typografie nevznikla u jednoho stolu – vytříbila je staletí tisku knih a novin podle toho, jak oko sleduje řádek. Proto tenhle web nepřepíná rozvržení podle pevných pixelů hardwaru, ale podle velikosti písma čtenáře (v jednotkách **`em`**) a délky řádku ve znacích (**`56ch`**).

Když si čtenář v prohlížeči zvětší základní písmo třeba z 16 na 20 pixelů, rozvržení se automaticky přizpůsobí jeho očím, místo aby mu diktovalo, jak velký displej má mít. Web reaguje na realitu lidí – nesnaží se ji shora přepsat.

Stejný princip neplatí jen pro daně, ale pro pravidla státu obecně – třeba na trhu práce. Lidé si za staletí našli různé způsoby spolupráce, kterým by se stát měl přizpůsobovat, ne je násilím tlačit do jediného povinného pracovního vztahu. Opačným směrem jde **PAQ Research** ve své [studii o švarcsystému](/blog/fact-check-svarcsystem): navrhuje plošný test závislé práce „3 z 5“ pod hrozbou až desetimilionové pokuty, aby udělal z lidí na volné noze zaměstnance – i když mnozí klasický pracovní poměr ani nechtějí, ani jim nedává smysl.

A totéž platí pro samotný **zákoník práce** (v přísnosti propouštění stálých smluv nejrigidnější v celém OECD podle jeho vlastního indexu). Klidně může zůstat – jen ať je **dobrovolný**. Kdo chce jeho ochranu a jistotu, podepíše pracovní smlouvu; kdo chce svobodu a flexibilitu, domluví se podle občanského zákoníku. A **Daně na dvě pohlednice** z téhle volby odstraní daňové zkreslení.

A co lidé ve slabém postavení, kteří si práci ani smlouvu moc vybírat nemohou? Novinářka Saša Uhlová si v reportážní sérii *Hrdinové kapitalistické práce* prošla pět nejhůř placených provozů v Česku v režimu zákoníku práce a ukázala, že plošná papírová pravidla ty nejzranitelnější stejně neochrání. Zaměřme pomoc na ně a ostatním dejme volbu – místo aby stát kvůli nim zavíral do jedné klece statisíce dospělých.

Vraťte se očima k linkám mřížky, které přes tuhle stránku možná pořád svítí. Pár parametrů udrží v řádu web a dvě pohlednice celé daně.

<!-- DIAGRAM_REDUKCE -->

---

## Pod kapotou pro webdesignery

A teď technický epilog pro všechny, kdo staví weby a baví je čisté CSS – zdravím Martina Michálka a čtenáře *Vzhůru dolů*. Když tenhle článek vyšel, běžel celý web na vlastním ručně psaném stylopisu, bez Tailwindu a bez CSS frameworku. Chtěl jsem si vyzkoušet, co dnes zvládne samotné CSS. Zvládne skoro všechno, jen mi za necelý měsíc nakynulo z 9 na 22 KB (brotli), z větší části kvůli [kalkulačce](/danova-reforma/implementace) a [filmu](/media/dane-na-dve-pohlednice).

A protože jsem stejně vždycky věděl, že nejlepší je [StyleX](https://stylexjs.com), koncem prosince jsem do něj web přepsal. Styly teď píšu v TypeScriptu, většinou hned u komponent, a StyleX z nich při buildu vyrobí obyčejné CSS. Překlep v názvu barvy i nepoužitý styl odhalí kontrola ještě před nasazením a opakované deklarace se sloučí. Menší to CSS zatím není, má zhruba 23 KB (s pravidly `@font-face` necelých 25 KB). Ukázky kódu níže nechávám v běžném CSS, jsou to zjednodušené výňatky z [poslední ručně psané verze](https://github.com/steida/dekonstrukcestatu/blob/4348a15/app/design.css). Web dál stojí na pěti stavebních kamenech.

### 1. Čtyři konstanty a živá geometrická škála

Místo desítek ručně laděných velikostí definuji jen meze viewportu `320 → 1152 px` a **čtyři typografické konstanty** (v souboru [`tokens.stylex.ts`](https://github.com/steida/dekonstrukcestatu/blob/main/styles/tokens.stylex.ts)): rozsah základního písma `18 → 20 px` a poměr modulární škály `1.15 → 1.22`. Díky běžné funkci `pow()` a nové `progress()` (Baseline 2026: Chrome 138+, Safari 26+, Firefox 155+) se celá osmistupňová škála počítá živě přímo v prohlížeči:

```css
:root {
  --ds-min-w: 20rem;        /* 320px */
  --ds-max-w: 72rem;        /* 1152px */
  --ds-base-min: 1.125rem;  /* 18px */
  --ds-base-max: 1.25rem;   /* 20px */
  --ds-ratio-min: 1.15;
  --ds-ratio-max: 1.22;

  /* Progresivní Utopia clamp() fallback pro starší prohlížeče */
  --ds-step--2: clamp(0.8398rem, 0.8548rem - 0.0208vi, 0.8507rem);
  --ds-step-0: clamp(1.125rem, 1.0769rem + 0.2404vi, 1.25rem);
  --ds-step-4: clamp(1.9676rem, 1.6593rem + 1.5414vi, 2.7692rem);
  --ds-step-5: clamp(2.2628rem, 1.8337rem + 2.1454vi, 3.3784rem);
}

@supports (opacity: progress(100vi, 20rem, 72rem)) {
  :root {
    --ds-t: progress(100vi, var(--ds-min-w), var(--ds-max-w));
    --ds-base: calc(
      var(--ds-base-min) + (var(--ds-base-max) - var(--ds-base-min)) *
        var(--ds-t)
    );
    --ds-ratio: calc(
      var(--ds-ratio-min) + (var(--ds-ratio-max) - var(--ds-ratio-min)) *
        var(--ds-t)
    );

    --ds-step--2: calc(var(--ds-base) * pow(var(--ds-ratio), -2));
    --ds-step--1: calc(var(--ds-base) * pow(var(--ds-ratio), -1));
    --ds-step-0: var(--ds-base);
    --ds-step-1: calc(var(--ds-base) * pow(var(--ds-ratio), 1));
    --ds-step-2: calc(var(--ds-base) * pow(var(--ds-ratio), 2));
    --ds-step-3: calc(var(--ds-base) * pow(var(--ds-ratio), 3));
    --ds-step-4: calc(var(--ds-base) * pow(var(--ds-ratio), 4));
    --ds-step-5: calc(var(--ds-base) * pow(var(--ds-ratio), 5));
  }
}
```

Starší prohlížeče bez podpory funkce `progress()` automaticky použijí záložní hodnoty přes `clamp()` ve stylu generátoru **Utopia** – vizuálně shodný výsledek (rozdíl pod jeden pixel), jen bez živého přepočtu při úpravě konstant.

### 2. Celočíselný rytmus 1rlh

Vertikální rytmus celého webu stojí na jediné jednotce: základní výšce řádku kořenového elementu `1rlh`. Pomocí funkce `round(nearest, ..., 1px)` roste z **30 px** na mobilu po **33 px** na desktopu – záměrně po celých pixelech, aby se v prohlížeči nenasčítaly zlomkové chyby. I když u kompaktního obsahu článku nebo hlavičky tabulky používám párový půlkrok (`0.5rlh + 1.5rlh = 2rlh`), každý blok v součtu drží celočíselný násobek:

```css
:root {
  --ds-rlh-min: 1.875rem; /* 30px */
  --ds-rlh-max: 2.0625rem; /* 33px */
  --ds-rlh: round(
    nearest,
    clamp(var(--ds-rlh-min), 1.8029rem + 0.3606vi, var(--ds-rlh-max)),
    1px
  );

  --v-1: 1rlh;
  --v-2: 2rlh;
  --v-3: 3rlh;
  --v-4: 4rlh;
}

html {
  font-size: 100%;
  line-height: var(--ds-rlh);
}
```

### 3. Písmo usazené na účaří přes text-box-trim

Pokud máte rozsvícenou mřížku, všimněte si, že písmena neplavou „někde uprostřed řádku“, ale spodní hranou sedí na linkách mřížky. Zařizuje to novinka Baseline 2026 – vlastnost `text-box: trim-both cap alphabetic` (Chrome 133+, Safari 18.2+, Firefox 154+). Ořízne prázdné místo nad verzálkami a pod účařím a zbytek dorovná posun `1rlh - 1cap` zaokrouhlený na layoutovou jednotku prohlížeče (`1/64 px`, aby se po desítkách odstavců nenasčítaly zlomkové chyby):

```css
:root {
  --bl-lock: round(nearest, 1rlh - 1cap, 0.015625px);
}

@supports (hanging-punctuation: first) {
  :root {
    --bl-lock: round(up, 1rlh - 1cap, 0.015625px);
  }
}

@supports (text-box-trim: trim-both) {
  .ds-prose p,
  .ds-prose h2,
  .ds-prose h3,
  .ds-prose h4,
  .ds-prose h5,
  .ds-prose li {
    text-box: trim-both cap alphabetic;
    padding-block-start: calc(var(--bl-pad, 0rlh) + var(--bl-lock));
  }
}
```

V knižní typografii přitom na základní mřížce sedí hlavně běžný text – velký nadpis nebo drobný popisek pod obrázkem má mít řádkování podle vlastní velikosti písma (jinak se víceřádkový titulek na mobilu rozpadá), a na linku se vrací až blok pod ním. Nová funkce `calc-size()` tohle konečně umí i v čistém CSS bez JavaScriptu: titulky (`1.15`), popisky i metadata (`1.4`) si vezmou vlastní těsné řádkování, celá výška bloku se zaokrouhlí nahoru na celé `1rlh` a `align-content: unsafe end` u `H1` přicvakne poslední účaří na spodní linku:

```css
@media screen {
  @supports (text-box-trim: trim-both) and (height: calc-size(auto, size)) {
    .ds-h1,
    .ds-h1-hero {
      text-box: trim-both cap alphabetic;
      line-height: 1.15;
      padding-block-start: calc(var(--bl-pad, 0rlh) + 0.5rlh);
      height: calc-size(auto, round(up, size - 0.5px, 1rlh));
      align-content: unsafe end;
    }

    .ds-figure__caption {
      line-height: 1.4;
      height: calc-size(auto, round(up, size - 0.5px, 1rlh));
    }

    :where(.ds-prose :is(p, h2, h3, h4, h5, li)) {
      height: calc-size(auto, round(up, size - 0.5px, 1rlh));
    }
  }
}
```

Stejně se přichytává i každý běžný textový blok. Chrome totiž na displejích s DPR 2 a 3 zaokrouhluje výšku ořezaného textu jinak než na obyčejném displeji a samotné `--bl-lock` by rozdíl nedorovnalo – na dlouhé stránce by mřížka ujela i o víc než pixel. Slůvko `unsafe` zase hlídá, aby titulek nesklouzl pod linku, ani když o zlomek pixelu přeteče.

Funkci `calc-size()` dnes podporují jen prohlížeče na jádru Chromium (Chrome 129+, Edge) – stabilní Safari (včetně iPhonu) ani Firefox ji zatím nemají. Dlouhé titulky `H1` proto v nich dostávají stejné těsné řádkování `1.15`, aby se na mobilu nerozpadaly; jakmile `calc-size()` z návrhu CSS Box Sizing 4 přidají i Safari a Firefox, naskočí tam automaticky i přesné dorovnání celého bloku zpět na mřížku.

### 4. Okraje bez driftu, obrázky na mřížce a em breakpointy

I striktní `1rlh` přitom v praxi naráží na vlastní Saint-Exupéryho zeď: obyčejný `border-bottom: 1px solid` vám během deseti oddělovačů rozhází vertikální rytmus o deset pixelů. Rámečky karet a boxů i vodorovné linky v hlavičce, v tabulkách, v seznamech a nad nadpisy článku proto kreslím přes `box-shadow` (**0 px** výšky). Skutečný `border` zůstal tam, kde rytmus nerozhodí: třeba po stranách tabulek nebo pod lištou s názvem jazyka u ukázek kódu, jejíž pevná výška s ním počítá.

A protože zamknutý text z bodu 3 už má nad verzálkami odsazení `1rlh - 1cap` a pod účařím nic, stačí všem textovým boxům jediné pravidlo `padding-block: 0 var(--v-1)`. Fotky i diagramy sedí v kontejnerech `container-type: inline-size` s výškou zaokrouhlenou na celé řádky přes `round()`, boční okraje stránky držím v pixelech (`clamp(16px, 3vi, 24px)`), rozvržení přepínají typografické breakpointy `40em`, `48em` a `64em` a vodorovné rámečky diagramů vlastní kontejnerový dotaz `@container (min-width: 60rem)`:

```css
:root {
  --ds-measure: calc(var(--ds-step-0) * 33.6); /* 56ch = 56 × 0.6em = 33.6em */
  --rule-under: 0 1px 0 var(--border);
}

:where(.ds-card, .ds-callout, .ds-tile, .ds-postcard) {
  border: 0;
  box-shadow: inset 0 0 0 1px var(--box-border, var(--border));
}

:where(.ds-callout, .ds-tile, .ds-postcard, .ds-card__body) {
  padding-block: 0 var(--v-1);
}

.ds-triptych__img {
  height: round(nearest, 75cqi, 1rlh);
}

.ds-prose p {
  max-width: var(--ds-measure);
}

@media (min-width: 48em) {
  .ds-grid {
    grid-template-columns: repeat(12, minmax(0, 1fr));
  }
}
```

Knižní typografie ale nezná tlačítka ani interaktivní grafy – a právě u nich se mřížka nejčastěji zvrhne v dogma. Proto web rozlišuje čtyři druhy prvků: **otevřený text** sedí účařím přímo na linkách `1rlh`; **orámované textové karty** drží totéž účaří uvnitř a jejich rámečky přes `box-shadow` nezaberou ani pixel; **uzavřené ovládací prvky** (tlačítka, vstupy, přepínače) zamykají na mřížku svoje vnější hrany (`1rlh` nebo `2rlh`) a popisek uvnitř opticky vycentrují; a **vložené desky** (SVG diagramy, fotky či – v prohlížečích s `calc-size()` – dlouhé větné tabulky s těsnějším řádkováním `1.45`) si uvnitř žijí vlastní geometrií pro čitelnost dat, zatímco jejich vnější rám se zaokrouhlí na celé násobky `1rlh`, aby první řádek textu pod nimi seděl zase přesně na lince.

### 5. Kód na řádcích 1rlh, light-dark() bez JS a živá mřížka

Ukázky kódu v tomhle článku nezvýrazňuje žádná JavaScriptová knihovna v prohlížeči. Zvýraznění probíhá jednou při buildu statického webu přes **Shiki** (stejný přístup používám v [Evolu](https://www.evolu.dev/)) s **0 B klientského JS**. Každé slovo kódu má světlou i tmavou barvu zapsanou rovnou v HTML, třeba `light-dark(#023B95, #FFC799)`. I kód sedí na stejných řádcích `1rlh` jako text, takže ho v mřížce zkontrolujete stejně: každý blok zná z buildu svůj počet řádků (`--lines`) a drží pevnou výšku, aby ji případný vodorovný posuvník nenafoukl. A díky nativní funkci `light-dark()` (Baseline 2024: Chrome 123+, Safari 17.5+, Firefox 120+) funguje tmavý režim celého webu – včetně kódu i SVG diagramů – i bez JavaScriptu:

```css
:root {
  color-scheme: light dark;
  --bg: light-dark(#f7f4ed, #141312);
  --ink: light-dark(#171614, #ebe5da);
}

@supports (text-box-trim: trim-both) {
  .ds-code pre {
    height: calc((var(--lines, 1) + 1) * var(--v-1) - 1px);
    padding-block: 0;
    overflow-y: hidden;
  }
}
```

Bez JavaScriptu ale web není: React v prohlížeči obsluhuje třeba kalkulačku, film, ruční přepínač motivu a samotnou mřížku `GridOverlay` (kromě `Shift + G` ji přepnete také kliknutím na tečku `·` v patičce nebo `Shift + klikem` na logo vlevo nahoře a vypnete klávesou `Esc`; sloupce zapíná tlačítko `4 col` / `12 col` v liště vpravo dole).

Za tímhle webem stojí čtveřice inspirací: **mezinárodní švýcarský typografický styl** Josefa Müller-Brockmanna, fluidní typografie **Utopia**, přístup *Intrinsic Web Design* **Jen Simmons** z týmu WebKitu (včetně `text-wrap: balance` a `pretty`) a tip **Namana Goela** na spojení jednotky `lh` s `text-box-trim`. Celý zdrojový kód webu je otevřený na [GitHubu](https://github.com/steida/dekonstrukcestatu) – můžete si ho prohlédnout, rozebrat nebo klidně převzít. Dobrý web i dobrý zákon totiž mají jednu věc společnou: má jít otevřít jejich zdroják a pochopit ho za jedno odpoledne.

<!-- DIAGRAM_VYKRES -->
