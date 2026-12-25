# Hall–Rabushka Flat Tax: Přesná mechanika, okrajové případy a moderní varianty

> **Co text zkoumá:** Originální technickou mechaniku modelu _Hall–Rabushka Flat Tax_ (Roberta Halla a Alvina Rabushky, 1981–2007), jeho šest nejcitlivějších okrajových okruhů (banky a pojišťovny, ztráty, půda, benefity, zvláštní případy a přechodový šok) a srovnání s moderními spotřebními modely (Bradford X-Tax, Auerbach–Devereux DBCFT, estonská DPT, DPH).\
> **Hlavní závěr:** Dvě pohlednice se stejnou sazbou netvoří daň z příjmu, ale přímou spotřební `R-base` cash-flow daň s 0% mezním zdaněním normální návratnosti kapitálu – její praktická funkčnost však vyžaduje ošetření bankovního spreadu, úročeného přenosu ztrát, nepeněžních benefitů a přechodových pravidel.  
> **Kde pokračovat:** Hlavní návrh [Daňová reforma podle Dekonstrukce státu](/danova-reforma), empirické zkušenosti v [Praxe ve světě a historie](/danova-reforma/vyzkum/06-hr-praxe-ve-svete-a-historie) a český propočet sazeb v [Česko, EU a makroekonomické propočty](/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla); převod na sedm čísel pro dnešní Česko v eseji [Milionářská daň chudým nepomáhá. Co tedy?](/blog/milionarska-dan-chudym-nepomaha-co-tedy) a živá [kalkulačka](/danova-reforma/implementace#kalkulacka).

---

## Hlavní zjištění

1. **Matematicky jde o přímou spotřební daň (`R-base`), nikoli daň z příjmu:** Protože Form 1 (mzdy nad nezdanitelným minimem $X$) a Form 2 (podnikatelské cash flow se 100% okamžitým odpisem investic včetně budov a pozemků) sdílejí totožnou sazbu $t$, mzdy $W$ se v agregátu vykrátí a celkový základ činí v uzavřené ekonomice $C + G - X$ – soukromá a vládní spotřeba minus nezdanitelná minima (v otevřené ekonomice u _origin-based_ originálu $Y - I - X = C + G + EX - IM - X$; odčítací DPH s osobním nezdanitelným minimem).
2. **Nulová mezní daň z normálního kapitálu (Cary-Brownova věta, 1948):** Okamžitý 100% odpis činí stát „tichým společníkem“ na nákladu i výnosu investice, takže normální návratnost kapitálu má efektivní mezní sazbu **0 %**, zatímco nadnormální zisky (ekonomické renty) jsou plně zdaněny u zdroje na Form 2.
3. **Šest okruhů technických detailů rozhoduje o fungování v praxi:** K zachování neutrality a prevenci arbitráže vyžaduje model zvláštní pravidla pro úrokové rozpětí bank (imputace ze spreadu nebo `R+F`), neomezený **úročený** přenos daňových ztrát, zákaz odpočtu nepeněžních benefitů (plus jejich 19% zdanění přes upravený Form 2 u státu a neziskovek) a přechodový režim pro starý majetek a úvěry (doodepsání a „pravidlo 90 %“).
4. **Rozdíl oproti návrhu pro Česko a moderním nástupcům:** Originální americký návrh (19 %) nenahrazoval sociální odvody ani DPH; při sloučení celého českého výběru do jedné _origin-based_ sazby roste tlak na _transfer pricing_ a šedou ekonomiku. Moderní akademické varianty a praxe (Bradford X-Tax, Auerbach–Devereux DBCFT, estonská DPT) řeší dílčí otázky za cenu vlastních kompromisů s WTO, právem EU nebo ztrátou obecnosti sazby a mzdově-ziskovou arbitráží.

---

## 1. Přesný originální design Halla & Rabushky

### 1.1 Historická evoluce návrhu (1981 → 1983 → 1985 → 1995 → 2007)

Návrh Roberta E. Halla a Alvina Rabushky (Hoover Institution, Stanford University) vznikl jako radikální odpověď na přebujelý americký federální zákoník daně z příjmu (Internal Revenue Code). Přestože se jeho filozofické jádro – jednotná sazba **19 %** a dvě formulářové „pohlednice“ – po celou dobu nezměnilo, parametry (zejména osobní a rodinná nezdanitelná minima) i technické řešení okrajových případů procházely postupným zpřesňováním a zvyšováním:

| Rok      | Milník / publikace                                                                  |  Sazba   | Osobní nezdanitelné minimum (_Personal Allowance_)                                                                                                                                                                                                          | Klíčový posun                                                                                                                                                                                                                                                                         |
| :------- | :---------------------------------------------------------------------------------- | :------: | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **1981** | _The Wall Street Journal_ (10. 12. 1981): _„A Proposal to Simplify Our Tax System“_ | **19 %** | Raný koncept (knižní verze 1983 uvádí 6 200 USD manželé / 3 800 USD jednotlivec / 5 600 USD samoživitel)                                                                                                                                                    | První veřejné představení konceptu dvou daňových přiznání velikosti pohlednice.                                                                                                                                                                                                       |
| **1983** | Kniha _Low Tax, Simple Tax, Flat Tax_ (McGraw-Hill)                                 | **19 %** | 6 200 USD manželé / 3 800 USD jednotlivec / 5 600 USD samoživitel (+ přídavek na vyživované osoby)                                                                                                                                                          | Knižní rozpracování ekonomických efektů, daňové základny a zrušení odpočtů.                                                                                                                                                                                                           |
| **1985** | 1. vydání _The Flat Tax_ (Hoover Institution Press)                                 | **19 %** | 9 000 USD manželé / 4 500 USD jednotlivec / 1 800 USD na vyživovanou osobu (4členná rodina: **12 600 USD**)                                                                                                                                                 | Klasická formulace modelu včetně návrhu zákonného znění (_A Flat Tax Law_), přenosu ztrát a pravidel přechodu.                                                                                                                                                                        |
| **1995** | 2. přepracované vydání _The Flat Tax_ (Hoover Institution Press)                    | **19 %** | 16 500 USD manželé / 9 500 USD jednotlivec / 14 000 USD samoživitel / 4 500 USD na vyživovanou osobu (4členná rodina: **25 500 USD**)                                                                                                                       | Výrazné reálné zvýšení nezdanitelných minim (4členná rodina +102 % oproti r. 1985 při růstu cen CPI-U jen o ~42 %) pro projednávání v americkém Kongresu (inspirace pro návrh Armey–Shelby); detailnější rozpracování přechodových pravidel (doodepsání a „pravidlo 90 %“ pro úvěry). |
| **2007** | Aktualizované „Silver Anniversary“ vydání _The Flat Tax_ (Hoover Institution Press) | **19 %** | Zachování konstrukce 19 % a osobního nezdanitelného minima (v literatuře a analýzách Congressional Research Service – CRS – s referenční hodnotou 25 500 USD v dolarech roku 1995, s pravidlem každoroční indexace podle indexu spotřebitelských cen (CPI)) | Reflexe 25 let celosvětového dopadu modelu, zejména v postkomunistické střední a východní Evropě (přičemž reálné reformy v Estonsku či na Slovensku převzaly jen plochou sazbu, nikoli čistý spotřební cash-flow design).                                                             |

> **Důležitý detail k rozsahu daně, který v odborné diskusi často zaniká:**
> Originální Hall–Rabushka Flat Tax v USA nahrazuje **pouze** federální daň z příjmu fyzických osob, federální daň z příjmu právnických osob a federální daň z dědictví a darů. **Nenahrazuje federální mzdové odvody (Social Security a Medicare, souhrnně FICA)** ani státní a lokální daně (majetkové daně a lokální prodejní daně). Právě proto jim v USA pro rozpočtovou neutralitu stačila sazba **19 %** (srov. kapitola 4 – kontrast s hlavním návrhem [Daňová reforma podle Dekonstrukce státu](/danova-reforma)).

_Zdroje:_ Hall & Rabushka, _The Flat Tax_ (2007): [úvodní esej A. Rabushky „The Flat Tax's Silver Anniversary“ (PDF, 6 s.)](https://www.hoover.org/sites/default/files/flat_tax_silver_anniversary.pdf) a [plný text po kapitolách (Hoover Institution)](https://www.hoover.org/research/flat-tax); [Tax Policy Center – _What is a flat tax?_](https://www.taxpolicycenter.org/briefing-book/what-flat-tax).

---

### 1.2 Přesná struktura původních pohlednic (Form 1 & Form 2)

V originální podobě (např. _The Flat Tax_, 2. vydání 1995, Hoover Institution Press) mají obě „pohlednice“ přesně definovanou strukturu řádků:

#### Form 1 – Individual Wage Tax (Daň ze mzdy jednotlivce / domácnosti)

Určeno výhradně pro peněžní pracovní a penzijní příjmy. Kapitálové příjmy (úroky, dividendy, kapitálové zisky, výnosy z podnikání) se sem vůbec nepíší.

|    Řádek    | Originální název (_The Flat Tax_, 1995)      | Český význam a výpočet                                                                                                                                                                      |
| :---------: | :------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Line 1**  | _Wages and salary_                           | Hrubé peněžní mzdy a platy                                                                                                                                                                  |
| **Line 2**  | _Pension and retirement benefits_            | Vyplacené soukromé penze a důchodové dávky _(neplatí pro státní Social Security – viz oddíl 2.5)_                                                                                           |
| **Line 3**  | _Total compensation_                         | Celkové odměny (`Line 1 + Line 2`)                                                                                                                                                          |
| **Line 4**  | _Personal allowance_                         | Základní nezdanitelné minimum podle typu domácnosti:<br>• **(a)** _Married filing jointly:_ 16 500 USD<br>• **(b)** _Single:_ 9 500 USD<br>• **(c)** _Single head of household:_ 14 000 USD |
| **Line 5**  | _Number of dependents, not including spouse_ | Počet vyživovaných osob (kromě manžela/manželky)                                                                                                                                            |
| **Line 6**  | _Personal allowances for dependents_         | Nezdanitelná částka na vyživované osoby (`Line 5 × 4 500 USD`)                                                                                                                              |
| **Line 7**  | _Total personal allowances_                  | Celkové nezdanitelné minimum (`Line 4 + Line 6`)                                                                                                                                            |
| **Line 8**  | _Taxable compensation_                       | Zdanitelný základ (`Line 3 − Line 7`, pokud kladné; jinak `0`)                                                                                                                              |
| **Line 9**  | _Tax_                                        | Vypočtená daň (`19 % × Line 8`)                                                                                                                                                             |
| **Line 10** | _Tax withheld by employer_                   | Zálohy sražené zaměstnavatelem během roku                                                                                                                                                   |
| **Line 11** | _Tax due_                                    | Doplatek daně (`Line 9 − Line 10`, pokud kladné)                                                                                                                                            |
| **Line 12** | _Refund due_                                 | Přeplatek k vrácení (`Line 10 − Line 9`, pokud kladné)                                                                                                                                      |

#### Form 2 – Business Tax (Podnikatelská cash-flow daň)

Povinná pro všechny podnikatelské subjekty bez rozdílu právní formy – korporace, osobní společnosti, OSVČ (_sole proprietorships_), pronajímatele nemovitostí i zemědělce.

|     Řádek     | Originální název (_The Flat Tax_, 1995)                | Český význam a výpočet                                                                                                                                                                           |
| :-----------: | :----------------------------------------------------- | :----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
|  **Line 1**   | _Gross revenue from sales_                             | Hrubé tržby z prodeje zboží, služeb **včetně exportů** a celých prodejních cen prodaného majetku (strojů, budov i pozemků)                                                                       |
|  **Line 2**   | _Allowable costs:_                                     | Uznatelné reálné výdaje:                                                                                                                                                                         |
| **Line 2(a)** | _Purchases of goods, services, and materials_          | Nákupy zboží, služeb, energií, materiálu a zásob od jiných firem (**včetně importů**)                                                                                                            |
| **Line 2(b)** | _Wages, salaries, and pensions_                        | Skutečně vyplacené peněžní mzdy, platy a penze zaměstnancům i bývalým zaměstnancům (**nikoli** nepeněžní benefity _fringe benefits_; k napětí kolem příspěvků do penzijních plánů viz oddíl 2.5) |
| **Line 2(c)** | _Purchases of capital equipment, structures, and land_ | **100% okamžitý odpis** nákupů strojů, zařízení, budov **a pozemků (půdy)** v roce nákupu                                                                                                        |
|  **Line 3**   | _Total allowable costs_                                | Celkové uznatelné výdaje (`Line 2a + Line 2b + Line 2c`)                                                                                                                                         |
|  **Line 4**   | _Taxable income_                                       | Daňový základ (`Line 1 − Line 3`; **může být záporný**)                                                                                                                                          |
|  **Line 5**   | _Tax_                                                  | Daň před zápočtem přenosu (`19 % × Line 4`; **pokud je Line 4 záporný, je záporný i Line 5**)                                                                                                    |
|  **Line 6**   | _Carry-forward from previous year_                     | Přenesený nevyužitý daňový štít (záporná daň) z předchozího roku                                                                                                                                 |
|  **Line 7**   | _Interest on carry-forward_                            | Úrok z přenesené ztráty (průměrný denní výnos tříměsíčních státních pokladničních poukázek, T-Bills, za předchozí rok – _A Flat-Tax Law_, Sec. 203(d); v ukázce 1995 `6 % × Line 6`)             |
|  **Line 8**   | _Carry-forward into current year_                      | Celkový disponibilní daňový štít v běžném roce (`Line 6 + Line 7`)                                                                                                                               |
|  **Line 9**   | _Tax due_                                              | Daň k úhradě (`Line 5 − Line 8`, pokud kladné; jinak `0`)                                                                                                                                        |
|  **Line 10**  | _Carry-forward to next year_                           | Daňový štít přenášený do dalšího roku (`Line 8 − Line 5`, pokud kladné)                                                                                                                          |

> **Pozor na algebraickou eleganci řádků 5–10 na Form 2:**
> Všimněte si, jak Form 2 zachází s novou ztrátou bez jediné podmíněné větvicí instrukce navíc: má-li firma v roce 1 základ `Line 4 = −10 000 000 Kč` (nakoupila stroje) a nulový předchozí přenos (`Line 6 = 0`, `Line 8 = 0`), pak `Line 5 = −1 900 000 Kč`. Na Řádku 9 (`Line 5 − Line 8`) vyjde záporné číslo → daň k úhradě = **0 Kč**. Na Řádku 10 (`Line 8 − Line 5 = 0 − (−1 900 000)`) automaticky vyjde **+1 900 000 Kč**, které se jako kladný kredit přenesou do dalšího roku a na Řádku 7 se zúročí.

---

### 1.3 Proč je Hall–Rabushka matematicky daň ze spotřeby (`R-base` cash flow tax = odčítací DPH s minimem)

Navzdory tomu, že se Form 1 jmenuje „Individual Wage Tax“ a Form 2 „Business Tax“, v součtu **nejde o daň z příjmu, ale o přímou daň ze spotřeby**.

#### 1. Makroekonomické odvození (uzavřená ekonomika, pro jednoduchost bez státu)

Nechť v ekonomice značí:

- $Y$ = hrubý domácí produkt (součet přidané hodnoty všech firem $\sum (R_i - M_i)$, tj. tržeb $R_i$ minus nákupů mezispotřeby $M_i$ od jiných firem),
- $W$ = celkový objem vyplacených mezd a penzí,
- $I$ = celkové hrubé soukromé investice (stroje, budovy, změna zásob),
- $C$ = soukromá spotřeba,
- $X$ = součet uplatněných nezdanitelných osobních minim na Form 1,
- $t$ = jednotná daňová sazba (v originále 19 %).

Agregovaná daňová základna **Form 2** ($B_{P2}$) za celou podnikovou sféru činí:

$$
B_{P2} = \sum (R_i - M_i) - W - I = Y - W - I
$$

Agregovaná daňová základna **Form 1** ($B_{P1}$) za všechny domácnosti činí:

$$
B_{P1} = W - X
$$

Sečteme-li obě základny (protože mají **identickou sazbu $t$**), mzdy $W$ se dokonale vykrátí:

$$
B_{\text{celkem}} = B_{P1} + B_{P2} = (W - X) + (Y - W - I) = (Y - I) - X = C - X
$$

Hall–Rabushka Flat Tax je tedy matematicky totožný s **odčítací daní z přidané hodnoty (subtraction-method VAT)** na spotřební bázi ($Y - I = C$; se státem $Y - I = C + G$, protože nákupy státu jsou tržbou na Form 2 a platy úředníků se daní na Form 1), od níž je odečteno osobní nezdanitelné minimum $X$. Rozdělení na dvě přiznání přitom umožňuje nejen vázat $X$ na konkrétní osobu a domácnost a srážet daň u zaměstnavatele, ale také vybírat daň z kapitálových příjmů u zdroje na firemní pohlednici a jednou ročně každému poplatníkovi ukázat skutečnou cenu státu (_The Flat Tax_, vyd. 2007, s. 91, 181–182).

#### 2. Klasifikace podle Meadeho komise (1978): `R-base` cash flow tax

V přelomové zprávě britského Institute for Fiscal Studies _The Structure and Reform of Direct Taxation_ ([Meade Committee, 1978](https://www.ifs.org.uk/publications/structure-and-reform-direct-taxation)) rozlišil nositel Nobelovy ceny James Meade tři základní architektury podnikových cash-flow daní:

1. **`R-base` (Real base):** Zdaňují se výhradně _reálné_ peněžní toky (tržby za zboží/služby a reálná aktiva minus nákupy vstupů, investic a mezd). Veškeré finanční toky (půjčky, splátky jistiny, úroky, emise akcií, dividendy) se ignorují. **Hall–Rabushka Form 2 je čistá `R-base` cash flow daň.**
2. **`R+F base` (Real + Financial base):** Do základu vstupují reálné toky i veškeré _dluhové_ finanční toky (přijaté úvěry a přijaté úroky jsou příjmem; poskytnuté úvěry, splátky dluhu a placené úroky jsou výdajem).
3. **`S-base` (Share / Shareholder base):** Zdaňují se čisté peněžní toky od firmy k akcionářům (vyplacené dividendy a zpětné odkupy akcií minus nové vklady vlastního kapitálu). Účetní identitou platí, že `S-base` je ekonomicky ekvivalentní `R+F base` (viz estonský model v sekci 3).

#### 3. Proč 100% okamžitý odpis znamená nulovou efektivní daň z normálního výnosu kapitálu (Cary-Brownova věta, 1948)

Častá námitka laiků zní: _„Vždyť Form 2 daní firemní zisk 19 %, tak jak to, že nedaní kapitál?“_ Odpověď dává klasická **Cary-Brownova věta** (1948): okamžitý 100% odpis investice je v současné hodnotě přesně ekvivalentní **0% mezní efektivní daňové sazbě (METR = 0 %)** u normální návratnosti kapitálu – daň dopadá pouze na **ekonomickou rentu** (nadnormální zisk) a starý kapitál.

**Jednoduchý číselný důkaz (sazba $t = 20\ \%$, tržní úrok $r = 10\ \%$):**

- Investor koupí přes firmu stroj za **100 Kč**. Okamžitý 100% odpis na Form 2 mu ihned sníží daň o **20 Kč**. Jeho čistý hotovostní vklad je tedy jen **80 Kč** (stát se fakticky stal tichým společníkem s 20% podílem na nákladu i výnosu).
- Za rok stroj vygeneruje normální 10% hrubý výnos: tržbu **110 Kč** (a odepíše se / zanikne).
- Firma z tržby 110 Kč zaplatí 20% daň = **22 Kč**. Investorovi zůstane čistých **88 Kč**.
- Zhodnocení investorova vlastního vkladu: $(88 - 80) / 80 = \mathbf{10\ \%}$. **Efektivní zdanění normální návratnosti = přesně 0 %.**
- Pokud by ale stroj díky jedinečné inovaci přinesl nadnormální výnos 50 % (tržba **150 Kč**), firma zaplatí daň 30 Kč, investorovi zbývá 120 Kč (zisk 40 Kč na vkladu 80 Kč = 50 %; normální zisk 8 Kč nebyl zdaněn, nadnormální ekonomická renta 40 Kč hrubého byla zdaněna 20 %, tj. 8 Kč pro stát). Nejlépe je to vidět na celém 100korunovém rozpočtu investora: bez daně by jedinečný stroj za 100 Kč vynesl 50 Kč. S daní do něj investor vloží jen 80 Kč (zisk 40 Kč) a zbylých 20 Kč uloží s normálním 10% výnosem (2 Kč) – celkem **42 vs. 50 Kč**. Rozdíl 8 Kč je přesně 20 % ze 40korunové renty; normální výnos zůstal nedotčený.
- **Nutná podmínka stability sazby:** Cary-Brownova neutralita (stejně jako daňová neutralita prodeje aktiv a rovnost režimů TEE = EET níže) předpokládá **stabilní sazbu $t$** mezi okamžikem investice a jejím výnosem. Prudké a časté výkyvy sazby by otevíraly časovou arbitráž (nákup a 100% odpis při vysoké sazbě, tržby a prodej po jejím poklesu) – i proto patří k modelu ústavní brzda a omezení rychlosti změn sazby (např. s předstihem k 1. lednu a stropem ročního posunu).

#### 4. Kritický rozdíl oproti evropské DPH: Origin-based (princip původu)

V otevřené ekonomice rozhoduje rozdíl mezi:

- **Principem určení (_destination-based_ – klasická DPH, DBCFT):** Exporty jsou osvobozeny (0 %), importy jsou zdaněny na hranici (nelze je odečíst). Základ daně = domácí spotřeba ($Y - I - EX + IM = C + G$, kde $EX$ jsou exporty a $IM$ importy).
- **Principem původu (_origin-based_ – originální Hall–Rabushka):** Exporty jsou **zahrnuty** v tržbách na Řádku 1 Form 2 (zdaněny doma), zatímco importy vstupů a strojů jsou **odečitatelné** na Řádku 2a/2c (nezdaněny doma). Základ daně v otevřené ekonomice = domácí produkce minus investice ($Y - I = C + G + EX - IM$).

Hall a Rabushka navrhli svůj systém jako **teritoriální (origin-based)** bez hraničního vyrovnání (_border tax adjustment_): zdaňují jen činnost na území USA a tvrdí, že s dovozem a vývozem se zachází stejně jako za dnešní daně z příjmů, takže kurz dolaru se z tohoto titulu nepohne (_The Flat Tax_, 2007, s. 117–118 a 180). Že rozdíl mezi principem původu a určení časem srovná směnný kurz nebo cenová hladina, je standardní argument literatury v čele s Feldsteinem a Krugmanem (1990). V reálném světě nadnárodních korporací má ale _origin-based_ princip slabinu: `R-base` bez odpočtu úroků sice přesouvání zisků přes vnitroskupinové úvěry odstraní (byť ekonomicky obdobný vnitroskupinový pronájem či leasing majetku zůstává v kategorii převodních cen služeb), motivaci manipulovat s převodními cenami (_transfer pricing_) však nechává živou – a čím vyšší sazba (u českého `Y %` mnohem víc než u amerických 19 %), tím silnější. Firma může podhodnotit exportní cenu pro zahraniční dceru v nízkodaňové jurisdikci a nadhodnotit cenu importované licence či součástky (viz [Auerbach & Devereux, NBER WP 19579](https://www.nber.org/papers/w19579); [Bradford, NBER WP 10676](https://www.nber.org/papers/w10676)).

---

## 2. Klíčové a nejméně známé technické detaily (kde se debaty lámou)

Zatímco slogan „dvě pohlednice“ působí dokonale čistě, skutečné ekonomické a legislativní výzvy Halla & Rabushky leží v šesti okrajových oblastech. Právě zde obhájci rovné daně v odborných polemikách nejčastěji narazí.

### 2.1 Úroky, půjčky, banky a pojišťovny (Achillova pata `R-base`)

#### Proč úroky u běžných firem a lidí mizí z obou pohlednic

V originálním H&R si nefinanční firma **nemůže odečíst zaplacené úroky** na Form 2 a fyzická osoba (ani firma) **nedaní přijaté úroky** na Form 1 ani Form 2. Důvod je čistě ekonomický:

- Úrok je pouze přerozdělením výnosu z reálného aktiva mezi vlastníka a věřitele. Protože celý peněžní tok z reálného aktiva už podléhá 19% dani na Form 2 u dlužníka (který aktivum provozuje), úrokový tok je už „zdaněn u zdroje“.
- Tím zcela mizí **daňové zvýhodnění dluhu oproti vlastnímu kapitálu (_debt bias_)**, které v současných systémech (kde jsou úroky nákladem a dividendy nikoli) motivuje firmy k nadměrnému zadlužování.
- Hall a Rabushka argumentují, že zrušení daně z úroků u věřitelů a odečitatelnosti u dlužníků okamžitě **stlačí tržní úrokové sazby dolů** (věřitel nepotřebuje kompenzaci za daň z úroku, dlužník nedostává daňové zvýhodnění dluhu – úrokový štít).

#### Kde se čistá `R-base` láme: Banky a finanční zprostředkovatelé

Běžná fabrika prodá zboží za jasnou cenu na faktuře. Komerční banka ale většinu svých služeb (vedení běžného účtu, platební styk, likvidita, vyhodnocení úvěrového rizika) nefakturuje explicitními poplatky – schovává jejich cenu do **úrokového rozpětí (_interest spread_)**, tj. rozdílu mezi úrokem z poskytnutých úvěrů (např. 7 %) a úrokem placeným vkladatelům (např. 2 %). Rozpětí 5 procentních bodů v sobě skrývá implicitně účtovanou cenu finanční služby spolu s rizikovou prémií (Hall & Rabushka ji měří vůči sazbě státních pokladničních poukázek – v jejich ilustraci po 3 p. b. na straně vkladů i úvěrů; _The Flat Tax_, vyd. 2007, s. 114).

Pokud by na banku dopadla čistá `R-base` bez úprav (ignorující všechny úroky), pak by:

1. Banka zdanila jen explicitní poplatky (Řádek 1), ale odečetla by si všechny své budovy, IT, pronájmy a mzdy bankéřů (Řádky 2a–2c) → vykazovala by permanentní obří **daňovou ztrátu**, přestože by byla vysoce zisková.
2. Spotřeba bankovních služeb financovaných ze spreadu by z daňové základny zcela unikla.

**Jak to řeší Hall & Rabushka (a jaká je alternativa):**

- **Přístup Halla & Rabushky (imputace služeb ze spreadu):** V _The Flat Tax_ (a v návrzích vycházejících z jejich zákona) vyžadují pro finanční instituce **zvláštní pravidlo na Form 2**: banka musí odhadnout hodnotu přibalených finančních služeb skrytých v úrokovém rozpětí (např. rozdíl mezi úroky z úvěrů a referenční čistou tržní / státní úrokovou sazbou na straně úvěrů a rozdíl mezi referenční sazbou a úrokem na vkladech na straně depozit, případně čisté úrokové rozpětí snížené o náklady rizika) a tuto imputovanou hodnotu zahrnout do tržeb na Řádku 1.
- **Kritika Davida Bradforda (1996) a Meadeho alternativa `R+F`:** Jak ukázal David Bradford (_Treatment of Financial Services under Income and Consumption Taxes_, in H. J. Aaron & W. G. Gale, eds., _Economic Effects of Fundamental Tax Reform_, Brookings Institution Press, 1996), administrativní hledání „správné referenční sazby“ pro každý typ úvěru a rizikovou prémii přináší do jednoduché pohlednice značnou složitost. Alternativou je buď ponechat u finančních institucí **`R+F base`** (započítávat všechny úvěrové a vkladové peněžní toky včetně jistin a úroků přímo do cash flow banky – pak se úrokový spread zdaní automaticky bez referenční sazby, jak rozpracovávají i [Auerbach, Devereux, Keen & Vella, Oxford CBT WP 17/01](https://oxfordtax.sbs.ox.ac.uk/files/wp17-01pdf)), nebo se smířit s částečným osvobozením finančních služeb podobně jako v evropské DPH (kde jsou finanční služby osvobozeny bez nároku na odpočet na vstupu).

#### Pojišťovny (riziko vs. spoření)

Pojišťovnictví klade podobnou strukturální past:

- **Neživotní pojištění (majetek, auta, odpovědnost):** Přidanou hodnotou pojišťovny (cenou služby sdílení rizika) je rozdíl mezi **přijatými platbami klientů a vyplacenými náhradami škod** (plus explicitní poplatky). Pokud platby klientů vstupují na Řádek 1 a vyplacené škody (spolu s náklady pojišťovny) na Řádek 2, je reálná služba pojišťovny zdaněna správně (u B2B pojištění se odečte na straně pojištěné firmy).
- **Životní a investiční pojištění:** Kombinuje službu krytí rizika se spořicím produktem. Čistá spořicí složka (vklad a zhodnocení rezervy pojištěnce) musí být z obchodních tržeb pojišťovny vyloučena, jinak by byla dvojitě zdaněna jako spotřeba – oddělení obou složek vyžaduje specializovaná účetní pravidla pro pojišťovny.

---

### 2.2 Ztráty a jejich úročený přenos (_Loss Carryforward with Interest_)

Při 100% okamžitém odpisu investic bude záporný daňový základ na Form 2 zcela běžným jevem – zažije ho každý nový startup, každá firma stavějící halu, kupující flotilu kamionů nebo investující roky do vývoje softwaru/léků před prvními tržbami.

- **Proč stát neposílá okamžitou vratku (cash refund):** V čisté teorii (a v klasické DPH u nadměrného odpočtu) by stát poslal firmě 19 % ze záporného základu rovnou na účet. Hall a Rabushka to **vědomě odmítají** kvůli riziku daňových podvodů – podle jejich slov kdykoli stát vyplácí šeky, „chytří lidé“ té příležitosti zneužijí (_The Flat Tax_, vyd. 2007, s. 97; např. zakládáním účelových schránek s fiktivními fakturami za „investice“ k vysátí hotovosti ze státní pokladny). Vedlejším fiskálním efektem (nikoli jejich vlastním argumentem v knize) pak je, že stát v recesi nemusí vyplácet firmám hotovost a čelit prudkým výkyvům příjmů.
- **Řešení Halla & Rabushky:** Neomezený časový přenos záporné daně (_unlimited carry-forward_, Řádky 6–10 Form 2), **navýšený každý rok o tržní úrokovou sazbu** (navázanou na průměrný denní výnos tříměsíčních státních pokladničních poukázek – T-Bills – za předchozí rok podle _A Flat-Tax Law_, Sec. 203(d); v ilustrativním formuláři z roku 1995 použili příklad 6 %).
- **Proč úročení potřebují hlavně startupy a nové investice:**
  - Představte si startup, který v roce 0 investuje 100 mil. Kč a zisk začne generovat až v roce 6.
  - **Bez úročení přenosu** (jako u dnešní české daňové ztráty, kterou lze uplatnit jen 5 let dopředu a zpětně nanejvýš 2 roky do 30 mil. Kč) reálná hodnota 19milionového daňového štítu při 8% diskontní sazbě klesne za 6 let na $19 / 1{,}08^6 \approx 12{,}0$ mil. Kč. Velký zavedený koncern si naopak 100 mil. Kč odečte okamžitě proti ziskům jiných divizí a uplatní plný 19milionový daňový štít (zaplatí o 19 mil. Kč nižší daň) hned v roce 0. **Bez úročení přenosu by 100% odpis zvýhodňoval zavedené koncerny na úkor startupů a porušil by Cary-Brownovu neutralitu (METR > 0 %).**
  - **S úročením přenosu** se hodnota daňového štítu v čase zachovává v současné hodnotě ($19 \times (1+r)^6$ diskontováno zpět dává opět 19 mil. Kč).
- **Zbývající okrajový problém (krach a riziková prémie):** Ani úročený přenos nevyřeší případ, kdy startup **úplně zkrachuje** a nikdy nevykáže kladný daňový základ – jeho daňový štít propadne, pokud zákon nedovolí vratku při likvidaci nebo volný převod daňové ztráty při prodeji/fúzi firmy. Navíc stát úročí bezrizikovou sazbou krátkodobých státních pokladničních poukázek, zatímco náklad kapitálu rizikového startupu je podstatně vyšší.

---

### 2.3 Půda, nemovitosti, nájemné a hypotéky

Toto je jedna z oblastí s největším množstvím mýtů v českých i amerických debatách.

#### 1. Půda (pozemky) se v originálním Hall–Rabushka odepisuje 100 % hned

Na rozdíl od současných daní z příjmů (kde se pozemky vůbec neodepisují, protože nemají dobu životnosti), **Řádek 2(c) na Form 2 výslovně zní: _„Purchases of capital equipment, structures, and land.“_**

- Koupí-li podnik pozemek za 20 mil. Kč, odečte celých 20 mil. Kč okamžitě v roce nákupu.
- **Proč nejde o „daňový dárek“ ani o trvalé osvobození:** V okamžiku, kdy podnik pozemek prodá (třeba za 35 mil. Kč), vstupuje **celá hrubá prodejní cena (35 mil. Kč)** jako zdanitelný příjem na Řádek 1 Form 2.
- **Praktická výhoda:** Zcela odpadá umělé účetní a znalecké rozdělování kupní ceny na „hodnotu stavby“ (odepisovatelné) a „hodnotu holého pozemku pod stavbou“ (neodepisovatelného). Právě nemožnost zjistit tržní cenu holého pozemku pod domem je důležitým argumentem v českých debatách o dani z hodnoty půdy.

#### 2. Nájemní a komerční nemovitosti

Všichni vlastníci komerčních i rezidenčních **nájemních** nemovitostí podléhají Form 2 jako podnikatelé:

- Přijaté nájemné jde na Řádek 1.
- Nákup bytu/domu/pozemku, rekonstrukce, údržba a provozní náklady jdou na Řádek 2 (okamžitě 100 %).
- Prodej nájemní nemovitosti znamená zdanění celé prodejní ceny na Řádku 1 (žádné oddělené časové testy ani evidence historické pořizovací ceny).

#### 3. Vlastní bydlení (_owner-occupied housing_), hypotéky a imputované nájemné

- **Konec odpočtu úroků z hypotéky:** Hall & Rabushka ruší veškeré položkové odpočty na Form 1 – včetně odpočtu úroků z hypoték (_mortgage interest deduction_) a odpočtu místní daně z nemovitosti.
- **Žádné danění imputovaného nájemného ani prodeje vlastního bytu/domu:** Soukromá osoba bydlící ve vlastním domě na Form 1 nedaní ani fiktivní „imputované nájemné“, ani kapitálový zisk při případném prodeji svého obydlí.
- **Proč je to z hlediska spotřební daně konzistentní (_tax-prepaid method_):** Když developer postaví nový dům a prodá jej domácnosti za 10 mil. Kč, zahrne celou prodejní cenu do tržeb na Form 2; po odečtení nákupů a mezd ji tak 19 % zdaní celý řetězec dohromady (Form 2 dodavatelů a developera a Form 1 pracovníků nad minimem $X$). Protože cena nového domu představuje současnou hodnotu všech budoucích „služeb bydlení“, které dům poskytne, je spotřeba bydlení **zdaněna předem jednorázově při výstavbě a prvním prodeji** (_tax prepayment_). Není proto ekonomicky nutné ani žádoucí každý rok odhadovat a danit imputované nájemné. Hall a Rabushka navíc dodávají, že kapitálové zisky z dlouhodobě držených domů jsou z velké části inflační a nemovitosti již podléhají lokálním majetkovým daním.

#### 4. Skrytý okrajový případ: Nákup půdy/bytu firmou od soukromé osoby (nepodnikatele)

Co se stane, pokud si soukromá osoba (která nepodává Form 2) koupila před 20 lety pozemek nebo rodinný dům a dnes ho prodá firmě za 20 mil. Kč?

- Kdyby firma automaticky odečetla 20 mil. Kč na Řádku 2c (daňová úspora 3,8 mil. Kč) a soukromý prodávající zaplatil 0 Kč na Form 1, vznikla by snadná arbitráž (lidé by prodávali své soukromé pozemky vlastním s. r. o. a čerpali fiktivní daňové štíty).
- Legislativní implementace Hall–Rabushka proto musí zavést **symetrii převodu** mezi soukromou a podnikovou sférou: buď je odpis na Řádku 2c možný **jen při nákupu od subjektu, který prodej zdaní na Form 2** (případně prodej nebydlící/investiční půdy je ze zákona vždy podnikatelskou transakcí na Form 2), nebo se u převodu soukromého obydlí do podnikání odpis nepovolí (a následně se zdaní až čistý rozdíl / nájemné).

---

### 2.4 Zaměstnanecké benefity (_Fringe Benefits_)

V každém daňovém systému, kde jsou mzdy zdaněny a firemní náklady odečitatelné, hrozí únik: firma místo vyšší mzdy poskytne zaměstnanci luxusní služební auto k soukromému užití, firemní byt, soukromou zdravotní péči, stravenky, školné pro děti nebo „pracovní“ dovolenou.

**Elegantní pojistka Halla & Rabushky:**

- Řádek 2(b) na Form 2 povoluje podniku odečíst **výhradně skutečně vyplacené peněžní mzdy, platy a penze** (_Wages, salaries, and pensions_ – v knize výslovně hotovost vyplacená současným i bývalým pracovníkům, _The Flat Tax_, vyd. 2007, s. 96–97; k nejednoznačnosti textu knihy ohledně příspěvků zaměstnavatele do penzijních fondů mezi s. 88 a s. 103 viz oddíl 2.5).
- **Žádné nepeněžní zaměstnanecké benefity (_fringe benefits_) nejsou pro firmu daňově odečitatelné.**
- **Důsledek:** Koupí-li firma zaměstnanci soukromé zdravotní pojištění nebo mu poskytne auto k soukromému užití za 200 000 Kč ročně, **nesmí** si tento výdaj odečíst na Form 2. Tím z něj sama firma zaplatí 19 % (38 000 Kč) přímo u zdroje. Zaměstnanec nic nehlásí na Form 1 a stát nemusí vést složité spory o tržní ocenění benefitu u milionů jednotlivců.

**Tři vedlejší efekty:**

1. **Penalizace benefitů u nízkopříjmových pracovníků:** Pokud zaměstnanec vydělává pod nezdanitelným minimem $X$, jeho mezní sazba na Form 1 je **0 %**. Pokud mu firma dá 10 000 Kč v hotovosti na mzdě, celková daň je **0 Kč**. Pokud mu dá benefit za 10 000 Kč, firma z něj zaplatí 19 % (**1 900 Kč**). Systém tak přirozeně tlačí trh k vyplácení čistých peněz místo firemních benefitů (což v USA narušuje historický model zdravotního pojištění vázaného na zaměstnavatele).
2. **Neziskovky a státní zaměstnavatelé:** Protože hlavní činnost státu a neziskových organizací je od daně osvobozena, samotný zákaz odpočtu benefitů by u nich měl nulový účinek a úřady či neziskovky by mohly přelít část odměn do nezdaněných benefitů. Hall & Rabushka (_The Flat Tax_, vyd. 2007, s. 180) to proto řeší přímo v rámci pohlednic: **státní a neziskoví zaměstnavatelé jsou povinni podávat upravený Form 2**, který osvobozuje všechny jejich příjmy s jedinou výjimkou hodnoty nepeněžních benefitů poskytovaných zaměstnancům, z nichž odvádějí 19 % (výjimku pro penzijní příspěvky zdaněné až při výplatě důchodu na Form 1 výslovně upravovaly pozdější kongresové návrhy rozebírané zprávami Congressional Research Service, např. ze 112. Kongresu).
3. **Hraniční šedá zóna „pracovní vs. soukromý výdaj“:** Zákaz odpočtu benefitů samozřejmě nevylučuje nutnost kontrolovat hranici mezi oprávněným pracovním vstupem (řádek 2a – např. služební cesta, pracovní notebook) a skrytou soukromou spotřebou majitele či zaměstnance (rodinná dovolená, osobní vůz). Kontrola této jediné hranice je však nesrovnatelně užší než dnešní daňový zákoník.

---

### 2.5 Prodej firmy, zásoby, penze, neziskovky, státní zaměstnanci, dědictví a dary

#### Prodej firmy: _Asset sale_ vs. _Stock sale_

V Hall–Rabushkově modelu existuje čisté a bezarbitrážní oddělení obou typů transakcí:

- **Prodej akcií / obchodního podílu (_Stock sale_):** Jde o finanční transakci s majetkovým cenným papírem, která stojí mimo `R-base`. Prodávající zakladatel/akcionář platí **0 %** (neuvádí se na Form 1). Kupující si kupní cenu akcií **nemůže odečíst** na Form 2. Proč to sedí? Protože firma pod akciemi pokračuje dál a všechny její budoucí peněžní toky zůstanou zdaněny 19 % na Form 2 – kupující už tuto budoucí daňovou zátěž promítl do ceny, kterou za akcie zaplatil. _Pojistka pro českou implementaci:_ Dokud běží oddělená důchodová daň a s ní přechodná vyrovnávací srážka na vyplácené zisky vlastních firem (33,3 % při 25% důchodové dani), musí stejná srážka dopadnout i na prodej či likvidaci podílu ovládajícího společníka (například do výše zisku nashromážděného ve firmě během přechodu) a na půjčky firmy majiteli. Jinak by si majitel nechal zisk ve firmě za 25 %, firmu pak prodal za 0 % a srážku obešel – i švédská pravidla 3:12 proto pokrývají kromě dividend také kapitálové zisky z podílů v rodinných firmách.
- **Prodej aktiv / podniku jako celku (_Asset sale_):** Jde o reálnou transakci uvnitř `R-base`. Prodávající firma (nebo OSVČ) zahrne 100 % prodejní ceny strojů, budov, pozemků, zásob a nehmotného majetku na Řádek 1 Form 2 (odvede 19 %). Kupující firma si 100 % zaplacené kupní ceny okamžitě odečte na Řádku 2a/2c Form 2 (ušetří 19 %). **Čistý daňový dopad pro státní rozpočet z celé transakce = 0 Kč** (za předpokladu stabilní daňové sazby $t$) – dojde pouze k přenosu daňového štítu mezi stranami, což se automaticky promítne do sjednané kupní ceny (cena při _asset sale_ je o hodnotu daňového štítu vyšší než při _stock sale_).

#### Zásoby (_Inventory_)

V současném účetnictví představují zásoby (metody FIFO, LIFO, vážený průměr, aktivace nedokončené výroby) zdroj rozsáhlé administrativy a zkreslení při inflaci. V Hall–Rabushkově modelu se **veškeré nákupy zboží, surovin a materiálu odečítají 100 % okamžitě při nákupu** na Řádku 2(a). Skladové účetnictví pro daňové účely mizí. _(Jedinou výjimkou je přechod v den 1 pro zásoby nakoupené ještě za starého systému a dosud neuplatněné v nákladech – viz oddíl 2.6)._

#### Penzijní spoření, důchodové účty IRA / 401(k) a státní důchody (_Social Security_)

- **Zaměstnanecké penzijní plány (zdanění při výplatě a napětí v textu H&R):** Text _The Flat Tax_ (Hoover Institution Press, vyd. 2007) není u příspěvků zaměstnavatele do penzijních plánů zcela konzistentní. Na s. 88 autoři uvádějí, že daň z penze se platí až při výplatě důchodci, nikoli v momentě, kdy zaměstnavatel peníze odkládá stranou, _„a to ani tehdy, platí-li zaměstnavatel do zcela samostatného penzijního fondu“_ – a právě tak (jako jediný odečitatelný zaměstnanecký benefit v režimu EET – _Exempt, Exempt, Taxed_) čte model Halla & Rabushky analýza Congressional Research Service (_CRS 98-529_). Naproti tomu na s. 103 (příklad dr. Krankheita) autoři ruší odpočet příspěvků do vlastního penzijního plánu a na s. 96–97 omezují Řádek 2(b) na skutečně vyplacenou hotovost současným a bývalým pracovníkům. Pro legislativní návrh je rozhodující podmínka zamezení dvojímu zdanění: pokud se vyplacená penze zdaňuje na Řádku 2 Form 1 příjemce (s plným minimem $X$, zatímco zhodnocení uvnitř fondu se nedaní), musí být odpovídající příspěvek (čistý režim EET jako v pozdějších kongresových návrzích) nebo samotná výplata z podniku na Řádku 2(b) právě jednou odečitatelná.
- **Individuální spoření a investice (režim TEE – _Taxed, Exempt, Exempt_):** Jednotlivec spoří ze zdaněné mzdy (Form 1) do akcií, ETF, dluhopisů či vlastních účtů; veškeré budoucí výnosy, dividendy, úroky i výběry mají sazbu **0 %** _(v české implementaci platí po dobu oddělené důchodové daně výjimka pro výplaty z vlastních firem – přechodná vyrovnávací srážka, viz oddíl 4; drobných akcionářů veřejně obchodovaných firem se netýká)_. Matematicky mají režimy EET (zdanění při výplatě) a TEE (zdanění předem) při konstantní daňové sazbě totožnou současnou hodnotu. Celá ekonomika se tak mění v jeden univerzální daňově osvobozený spořicí účet – speciální daňové konstrukce typu 401(k), IRA (americké daňově zvýhodněné důchodové účty) a Keogh (v ČR penzijní připojištění / DIP) ztrácejí svůj daňový důvod existence.
- **Státní důchody (_Social Security_):** V originálním modelu Halla & Rabushky jsou dávky Social Security na Form 1 **zcela osvobozeny (0 %)**, protože ani zaměstnanecká, ani zaměstnavatelská část odvodů FICA není odečitatelná na Form 1 ani na Form 2 (předplacené zdanění).

#### Neziskové organizace, charity a státní zaměstnanci

- **Zrušení odpočtu darů charitám:** Hall & Rabushka zcela ruší odpočet charitativních darů na Form 1. Argumentují, že každý selektivní položkový odpočet komplikuje přiznání, otevírá dveře lobbingu a při fixním objemu státního rozpočtu zužuje daňový základ na úkor vyšší obecné sazby pro ostatní poplatníky (přičemž soukromou filantropii podle nich přirozeněji podpoří nižší obecná sazba a vyšší čisté příjmy než daňové výjimky).
- **Zdanění neziskovek:** Hlavní nezisková činnost a přijaté dary jsou od Form 2 osvobozeny. Pokud ale neziskovka provozuje běžnou komerční činnost (obdoba americké _UBIT_ – daně z nesouvisejícího podnikatelského příjmu neziskových organizací), podléhá Form 2. Z nepeněžních benefitů zaměstnanců odvádí 19 % prostřednictvím upraveného Form 2 (_The Flat Tax_, vyd. 2007, s. 180; viz 2.4).
- **Státní zaměstnanci:** Jejich mzdy jsou standardně zdaněny na Form 1 se stejným nezdanitelným minimem $X$; stát jako zaměstnavatel odvádí 19 % z případných nepeněžních benefitů na upraveném Form 2.

#### Dědictví a dary (_Estate and Gift Taxes_)

Hall & Rabushka navrhují **úplné zrušení dědické a darovací daně (0 %)**. V logice spotřební daně byl předávaný majetek již jednou zdaněn při svém vzniku (jako mzda či podnikatelské cash flow); předání majetku dědicům nepředstavuje novou spotřebu a zdanění při smrti by bylo dvojím zdaněním úspor trestajícím mezigenerační akumulaci kapitálu.

---

### 2.6 Přechodový problém (_Day-1 Transition_): Nejtěžší politická i ekonomická bariéra

Přechod ze stávající daně z příjmu na Hall–Rabushkovu spotřební cash-flow daň vytváří v „Den 1“ tři velké jednorázové přesuny bohatství (_windfall gains & losses_):

#### 1. Starý neodepsaný kapitál (_Unrecovered Depreciation Basis_) a staré zásoby

Představte si firmu, která rok před reformou koupila výrobní linku za 100 mil. Kč (a ze starého zákona ji měla odepisovat 10 let) nebo má na skladě zaplacené zásoby za 50 mil. Kč, které se v dani z příjmu promítnou do nákladů až při prodeji.

- Pokud se v Den 1 přejde „natvrdo“ (_cold turkey_) na Hall–Rabushku, **nové** stroje koupené po reformě dostanou okamžitý 100% odpis, zatímco **starý** stroj ztratí veškeré zbývající budoucí odpisy (90 mil. Kč) – přičemž tržby z jeho výroby budou normálně zdaněny 19 %.
- Totéž platí pro existující skladové zásoby nakoupené před reformou: při prodeji po reformě vstoupí celá tržba na Řádek 1, aniž by firma získala náklad na pořízení zásob.
- Ekonomicky jde o **jednorázovou skrytou kapitálovou daň na starý kapitál (_one-time capital levy_)**.

#### 2. Staré úspory a důchodci (_Generational Windfall Loss_)

Důchodci a starší generace si naspořili majetek ze zdaněných mezd za starého systému. V často citované simulaci životního cyklu s překrývajícími se generacemi (OLG), kalibrované pro fixní výdaje státu bez úspor compliance a publikované v _American Economic Review_ – [Altig, Auerbach, Kotlikoff, Smetters & Walliser (2001; NBER WP 6248)](https://www.nber.org/papers/w6248) – ekonomové vyčíslili dopad přechodu USA na pět modelů včetně Hall–Rabushky _s přechodovou úlevou_ a _bez ní_:

- Přechod na spotřební daň bez přechodových úlev přináší v citované simulaci (_AER_ 2001; pracovní verze _NBER WP 6248_ z r. 1997) nejvyšší dlouhodobý růst u čisté proporcionální spotřební daně bez nezdanitelného minima (**+9,4 % dlouhodobého produktu** v publikované verzi _AER_ 2001; **+11 %** ve starší pracovní verzi WP 6248), protože jednorázová daň na starý kapitál je ekonomicky nedeformační a umožňuje nižší trvalou sazbu pro nové investice a práci. Samotná standardní Hall–Rabushka s nezdanitelným minimem přitom v témže modelu přidává zhruba polovinu (**+4,5 %** bez přechodové úlevy a **+1,9 %** s přechodovou úlevou; ve WP 6248 cca +5,5 % bez úlev), zatímco progresivní **Bradfordova X-Tax** zvedá produkt ještě více (**+6,4 %** v _AER_ 2001; +7,5 % ve WP 6248) a dlouhodobě polepší všem příjmovým skupinám. Důvodem preference čistých dvou pohlednic oproti X-Tax tedy není vyšší růst v učebnicovém neoklasickém modelu, ale politická ekonomie – odolnost vůči lobbingu a mzdově-ziskové arbitráži (teorie veřejné volby, viz kap. 3).
- **Cenou v amerických podmínkách je ale ztráta blahobytu současných starších generací (důchodců)**, které drží většinu existujícího kapitálu a nesou jeho znehodnocení (pokles ceny starého kapitálu vůči novému kapitálu s 100% odpisem, případně cenový skok u nepřímých spotřebních daní).
- Poskytnutí přechodové úlevy (_transition relief_) starší generace ochrání, ale vyžaduje vyšší daňovou sazbu během přechodu a **citelně snižuje dlouhodobý růstový přínos reformy** (u standardní Hall–Rabushky v _AER_ 2001 ze +4,5 % na +1,9 %).
- **Korekce pro Českou republiku:** Simulace Altiga et al. (2001) modeluje **Spojené státy bez federální DPH**, jenže ztráta starších generací v ní nevzniká hlavně cenovým skokem – vzniká skrytou kapitálovou daní na starý kapitál (_implicit capital levy_). Oba kanály je třeba oddělit. **Cenový kanál** závisí na tom, co reforma udělá s DPH. V čistém principu, kde dvě pohlednice nahrazují DPH, DPPO i odvody, nový cenový klín nevzniká – důchodci už dnes nesou v cenách 21% a 12% DPH, 21% DPPO i 33,8% odvody zaměstnavatele (srov. [Kritika a protiargumenty](/danova-reforma/vyzkum/08-hr-kritika-a-protiargumenty)). V praktické implementaci pro Česko v EU ale zůstává jednotná DPH (výchozích 25 %) a snížená 12% sazba mizí, takže spotřební koš důchodce zdraží zhruba o 5,5 %. Model proto počítá s okamžitou valorizací a esej [Milionářská daň chudým nepomáhá. Co tedy?](/blog/milionarska-dan-chudym-nepomaha-co-tedy#petadvacet-oko-bere) ukazuje, že pro zachování kupní síly stačí posunout rovný důchod zhruba na 28 tis. Kč měsíčně. **Kapitálový kanál** ale zůstává – a s výší `Y` sílí: peněžní toky veškerého existujícího firemního kapitálu se místo 21% DPPO zdaní sazbou `Y` bez nároku na odpis. Čeští senioři ho cítí méně, protože jejich majetek tvoří hlavně vlastní bydlení a vklady; dopadne především na vlastníky firem, akcií a pronajímaných nemovitostí. Skutečné české přechodové téma je proto **existující firemní kapitál (nejen neodepsaný) a běžící úvěry**.

#### 3. Existující dluhové smlouvy a hypotéky

Firmy a domácnosti s existujícími dlouholetými úvěry a hypotékami si sjednaly úrokové sazby v prostředí, kde byly úroky daňově odečitatelné pro dlužníka a zdanitelné pro věřitele. Okamžité zrušení odpočtu úroků bez přechodu způsobí prudký jednorázový přesun bohatství od zadlužených firem a majitelů domů s hypotékou směrem k věřitelům (bankám a držitelům dluhopisů).

#### Jak přesně přechod navrhovali řešit samotní Hall & Rabushka (_The Flat Tax_, 2. vyd. 1995, cit. podle vyd. 2007)

1. **Dočasné doodepsání starého kapitálu:** Hall & Rabushka připouštějí jako politicky schůdnou variantu povolit firmám **doodepsat zbývající daňovou zůstatkovou cenu starých fixních aktiv** (_plant and equipment_) podle předchozích pravidel během zhruba 5letého přechodného období (staré zásoby v tomto svém přechodovém pravidle sami neřeší). Spočítali však fiskální cenu: dočasné zúžení základu (nižší inkaso) by vyžadovalo zvýšit sazbu z **19 % na přibližně 20,1 %** do doby, než starý kapitál doodepíše (případně jako alternativu uvádějí omezit v přechodném období okamžitý odpis _nových_ investic zhruba na polovinu, _The Flat Tax_, vyd. 2007, s. 120–122, 173–174), poté by sazba klesla zpět na 19 % a přechodové ustanovení by ze zákona zmizelo (_sunset clause_).
2. **„Pravidlo 90 %“ pro přechod úvěrů a hypoték:** Aby ochránili majitele starých hypoték a zadlužené firmy bez trvalého zaneřádění zákona (a bez nutnosti úředně rozlišovat staré a nové smlouvy), navrhli dobrovolné přechodové pravidlo (_The Flat Tax_, vyd. 2007, s. 122–124):
   - Kterýkoli dlužník se může rozhodnout nadále si odečítat **90 %** zaplacených úroků.
   - Současně ale musí věřitel z takové smlouvy zahrnout **100 %** přijatých úroků do svého zdanitelného základu.
   - Zákon přitom staré a nové úvěry vůbec nerozlišuje – v praxi se však režim týká jen smluv uzavřených před reformou, protože u nových úvěrů věřitelé vždy vyžadují vzdání se odpočtu. Záměrná **10% daňová asymetrie** zároveň vytvoří okamžitou vzájemnou výhodu pro obě strany, aby starý úvěr rychle dobrovolně přefinancovaly na novou smlouvu s nižším úrokem už v čistém bezdaňovém režimu – přechodové pravidlo se tak samo „vypne“ tržní cestou.

---

## 3. Srovnání s příbuznými moderními modely

Od roku 1981 vyvinula moderní daňová teorie a praxe několik klíčových nástupců a příbuzných modelů, z nichž každý řeší jinou slabinu originálního Halla & Rabushky:

1. **Bradford X-Tax** ([David F. Bradford, 1986; NBER WP 10676, 2004](https://www.nber.org/papers/w10676); Carroll & Viard, AEI 2012; [Tax Policy Center](https://www.taxpolicycenter.org/briefing-book/what-x-tax)):
   - Akademická varianta, která zachovává **identickou podnikovou `R-base` cash-flow daň** na Form 2 (100% odpis, bez odpočtu úroků, bez danění kapitálových výnosů jednotlivců), ale na Form 1 (mzdy) nahrazuje jednu rovnou sazbu **progresivními pásmy** (např. 0 % – 15 % – 25 % – 30 %), přičemž **nejvyšší mzdová sazba se rovná podnikové sazbě** (případně s vratným kreditem pro nízkopříjmové). V pozdější práci (NBER WP 10676, 2004) Bradford rozebral jak princip určení (_destination-based_), tak princip původu (_origin-based_); uznal, že princip určení problém převodních cen obchází, ale kvůli menším přechodovým problémům, odpadající kontrole dovozů a tzv. turistickému problému spotřeby se sám přiklonil k principu původu se zvláštními pravidly pro přeshraniční transakce mezi spojenými osobami.
   - **Dvě ceny z pohledu teorie veřejné volby (_Public Choice_):** (1) **ruší zámek obecnosti Jamese Buchanana (_generality principle_)** – politici mohou zvyšovat horní sazbu úzké menšině voličů bez dopadu na mediánového voliče, takže se vrací lobbing za výjimky i inflační posun do vyšších pásem (_bracket creep_); (2) **otevírá arbitráž mezi mzdou a ziskem u rodinných a jednoosobových s. r. o.**, jejichž majitelé mají motivaci přelévat firemní zisk do nižších mzdových pásem Form 1 místo zdanění na Form 2.
   - Arbitráž mezi mzdou a ziskem zná i česká implementace, jen opačným směrem: dokud běží oddělená důchodová daň nad **X**, nese mzda vyšší mezní zátěž (50 %) než zisk ponechaný ve firmě (25 %). Model ji vyrovnává přechodnou srážkou na vyplácené zisky vlastních firem, která se zánikem důchodové daně klesne na 0 % (viz oddíl 4).

2. **Auerbach–Devereux DBCFT (_Destination-Based Cash Flow Tax_)** ([Auerbach & Devereux, NBER WP 19579, 2013](https://www.nber.org/papers/w19579); [Auerbach, Devereux, Keen & Vella, Oxford CBT WP 17/01, 2017](https://oxfordtax.sbs.ox.ac.uk/files/wp17-01pdf)):
   - Firemní cash-flow daň (`R-base` nebo `R+F base`) s odečtem domácích mezd a **hraničním vyrovnáním (_Border Tax Adjustment_, BTA)**: exporty jsou z tržeb vyjmuty (0 %), importy nelze odečíst (efektivně zdaněny na hranici). Model inspiroval republikánský plán _A Better Way_ v USA (2016).
   - **Co řeší:** Kompletně a strukturálně **likviduje přesuny zisků (BEPS), transfer pricing, využívání nízkodaňových jurisdikcí a přesuny duševního vlastnictví** – daň se platí výhradně podle místa konečného zákazníka (který je relativně imobilní).
   - **Klíčové limity:** (a) V teorii je BTA obchodně neutrální díky okamžitému posílení měnového kurzu o $t/(1-t)$, což ale v praxi způsobuje jednorázové velké přecenění zahraničních aktiv/dluhů a nefunguje uvnitř měnové unie (eurozóny); (b) **kritický právní problém s WTO** – protože DBCFT umožňuje odečíst domácí mzdy (na rozdíl od DPH), obchodní právo (GATT / Dohoda o subvencích) ho pravděpodobně klasifikuje jako _přímou daň_, kde je hraniční vyrovnání zakázanou exportní subvencí.

3. **Estonský model (_Distributed Profit Tax_, DPT, zaveden r. 2000)** ([Tax Foundation ITCI 2026](https://taxfoundation.org/research/all/global/2026-international-tax-competitiveness-index/); [Estonian Tax and Customs Board – EMTA](https://www.emta.ee/en/business-client/taxes-and-payment/income-and-social-taxes/tax-rates)):
   - Korporátní daň podle **`S-base` cash-flow logiky**: nerozdělené a reinvestované zisky firem mají sazbu **0 %**; daň **22 %** (počítaná jako `22/78` z čisté vyplacené částky, tj. 28,21 % k čisté dividendě) se platí až při rozdělení zisku akcionářům (dividendy, zpětné odkupy, fiktivní distribuce, nepodnikatelské náklady a benefity).
   - **Častý omyl:** Estonský model **není** Hall–Rabushka. Nahrazuje pouze daň z příjmu právnických osob (DPPO). V letech 2025–2026 má Estonsko vedle DPT současně **24% základní sazbu DPH** (od 1. 7. 2025), **22% rovnou daň z příjmu FO** (od r. 2026 s jednotným osvobozením 700 €/měsíc po zrušení „daňového hrbu“), **33% sociální daň placenou zaměstnavatelem** (20 % důchody + 13 % zdravotnictví) a místní **daň z hodnoty půdy (0,1–2,0 %)** bez roční daně z budov. Díky tomu, že Tax Foundation v metodice _International Tax Competitiveness Index_ (ITCI) boduje kombinaci DPT, široké DPH a daně jen z hodnoty půdy bez budov, drží Estonsko dlouhodobě 1. místo v rámci OECD (k principiálním námitkám proti dani z hodnoty půdy viz hlavní článek [Daňová reforma podle Dekonstrukce státu](/danova-reforma)).

4. **Klasická DPH (_Credit-Invoice VAT_, model EU)** ([Směrnice Rady 2006/112/ES](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32006L0112), ve znění [Směrnice (EU) 2018/912](https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32018L0912)):
   - Nepřímá spotřební daň na principu určení (_destination-based_), vybíraná fakturační metodou (daň na výstupu minus daň na vstupu).
   - Na rozdíl od Hall–Rabushky **neodečítá mzdy** (mzdy jsou zdaněny uvnitř ceny zboží) a **nemá osobní nezdanitelné minimum $X$**. V absolutních korunách sice z vyšší spotřeby vždy vybere násobně více Kč (10× vyšší útrata = 10× vyšší daň), v ročním snímku měřeném **procentním podílem k běžnému příjmu** ale na nízkopříjmové domácnosti dopadá vyšším procentem kvůli nižší míře úspor (v celoživotním pohledu je ovšem jednotná spotřební daň proporcionální).
   - Výhodou je křížová fakturační stopa v B2B, vykoupená ovšem zranitelností vůči karuselovým podvodům na vratkách; právní realitou v EU je čl. 97 směrnice 2006/112/ES (trvale potvrzený směrnicí (EU) 2018/912), který členským státům zakazuje snížit základní sazbu DPH pod **15 %**.

### Přehledná srovnávací tabulka modelů

| Dimenze                                             | Hall–Rabushka Flat Tax (1985/1995/2007)                                                                                                                                                     | Bradford X-Tax (1986/2004)                                                                                                         | Auerbach–Devereux DBCFT (2013/2017)                                                                                          | Estonský model DPT (2000–2026)                                                                                                                                                                                                                                                                                       | Klasická DPH (EU Credit-Invoice VAT)                                                                                                                                                                                       |
| :-------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :--------------------------------------------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Ekonomická báze (Meade 1978)**                    | Spotřební / `R-base` cash flow (P2) + mzdy s minimem (P1)                                                                                                                                   | Spotřební / `R-base` cash flow (P2) + progresivní mzdy (P1)                                                                        | Podniková spotřební / `R-base` (příp. `R+F`) + BTA                                                                           | Pouze CIT: **`S-base`** (zdanění rozděleného zisku)                                                                                                                                                                                                                                                                  | Nepřímá spotřební daň (domácí spotřeba `C + G = Y − I − EX + IM`, vč. mezd)                                                                                                                                                |
| **Zdanění práce (mezd)**                            | Rovná sazba (19 %) nad osobním minimem $X$                                                                                                                                                  | **Progresivní pásma** (0 % až sazba P2) + možný kredit                                                                             | Ponechává samostatnou daň z příjmu FO (mzdy odečitatelné v DBCFT)                                                            | Samostatná PIT 22 % + **33 % sociální daň** zaměstnavatele                                                                                                                                                                                                                                                           | Mzdy nejsou odečitatelné → jsou plně uvnitř základu DPH                                                                                                                                                                    |
| **Progresivita (absolutní částka vs. relativní %)** | Už samotná sazba 19 % (obecně $Y\,\%$) vybírá s příjmem násobně víc v absolutních částkách; minimum $X$ navíc zvedá i _relativní_ efektivní sazbu od 0 % k $Y\,\%$ (konstantní mezní sazba) | Progresivní pásma _procentní_ sazby na mzdách (za cenu ztráty obecnosti a arbitráže v s. r. o.)                                    | Podniková daň – vyšší cash flow/renta platí násobně víc v absolutních částkách, bez procentní progrese (u FO samostatná PIT) | Stejný princip jako H–R: lineární růst v absolutních částkách + rostoucí _relativní_ efektivní sazba přes minimum 700 €/měs. od r. 2026 (důchodci 776 €/měs.) při rovné PIT 22 %                                                                                                                                     | Bez minima $X$: v absolutních částkách roste se spotřebou lineárně (10× vyšší útrata = 10× víc na dani); v _procentech_ běžného ročního příjmu klesá kvůli úsporám („regresivní“ roční snímek), celoživotně proporcionální |
| **Odpisy investic (a půdy)**                        | **100 % okamžitě** (stroje, budovy i půda)                                                                                                                                                  | **100 % okamžitě**                                                                                                                 | **100 % okamžitě**                                                                                                           | **0 % na reinvestice** (odpis není potřeba – daní se až výplata)                                                                                                                                                                                                                                                     | 100 % okamžitý odpočet DPH na vstupu u investic                                                                                                                                                                            |
| **Úroky a dluh (_debt bias_)**                      | Bez odpočtu úroků / bez daně z úroků → **nulový debt bias**                                                                                                                                 | Nulový _debt bias_                                                                                                                 | Nulový _debt bias_ (v `R-base` i `R+F`)                                                                                      | Riziko zneužívání „půjček majiteli“ místo dividend (nutné anti-abuse pravidlo)                                                                                                                                                                                                                                       | Finanční služby z DPH obvykle osvobozeny bez nároku na odpočet                                                                                                                                                             |
| **Finanční sektor (banky)**                         | **Slabina `R-base`:** nutná imputace služeb ze spreadu                                                                                                                                      | Podobně (imputace nebo `R+F` pro finanční sektor)                                                                                  | Navrhováno `R+F` pro finanční sektor                                                                                         | Jednoduché v `S-base`: banky daní až rozdělený zisk (příp. zálohy v EST)                                                                                                                                                                                                                                             | Složitá výjimka: osvobození bez odpočtu (skryté kaskádování u B2B)                                                                                                                                                         |
| **Mezinárodní princip**                             | **Origin-based** (exporty zdaněny, importy odečitatelné)                                                                                                                                    | **Origin-based** (1986 i 2004; v r. 2004 rozbor i _destination-based_ varianty, preference _origin_ + pravidla pro spojené osoby)  | **Destination-based** (BTA: exporty 0 %, importy neodečitatelné)                                                             | Teritoriální (dividendy z dcer mimo EU/EHP osvobozeny při splnění podmínek)                                                                                                                                                                                                                                          | **Destination-based** (exporty 0 %, importy zdaněny na hranici)                                                                                                                                                            |
| **Odolnost vůči transfer pricingu (BEPS)**          | **Nízká–střední** (origin-based láká k přesunu zisků při vysoké sazbě)                                                                                                                      | Nízká–střední (_origin_; Bradford 2004 navrhuje pravidla pro spojené osoby) / **Velmi vysoká** (rozebíraná _destination_ varianta) | **Velmi vysoká** (transfer pricing ztrácí smysl)                                                                             | Střední (nutná pravidla proti fiktivním odlivům a převodním cenám)                                                                                                                                                                                                                                                   | Vysoká u mezinárodního B2B (ale náchylná ke karuselovým podvodům uvnitř EU)                                                                                                                                                |
| **Slučitelnost s právem EU a WTO**                  | Jako náhrada DPH v EU **neslučitelná** se směrnicí 2006/112/ES (min. 15 % DPH); jako náhrada DPFO a DPPO možná                                                                              | Totéž uvnitř EU; rozebíraná _destination_ varianta by narážela na **WTO**                                                          | **Vážný konflikt s WTO** (GATT zakazuje BTA u přímých daní s odpočtem mezd)                                                  | **Kompatibilní pro systémy platné k 1. 7. 2021 či dříve** (Estonsko, Lotyšsko; pro DPT zavedenou po 1. 7. 2021 nelze u skupin s výnosy alespoň 750 mil. EUR uplatnit volbu podle čl. 40 Směrnice (EU) 2022/2523, neboť nesplní čl. 3 bod 42 písm. c, takže jejich nerozdělený zisk podléhá dorovnávací dani do 15 %) | **Povinný standard EU** (směrnice 2006/112/ES, min. 15 %)                                                                                                                                                                  |
| **Jednoduchost administrativy**                     | Velmi vysoká (mimo banky, benefity neziskovek a přechod)                                                                                                                                    | Velmi vysoká (mírně složitější P1 u malých firem)                                                                                  | Vysoká u nadnárodních firem (MNE), složitější hraniční správa služeb/e-commerce                                              | **Nejjednodušší reálně fungující CIT v OECD** (ale vedle ní běží DPH, PIT, soc. daň)                                                                                                                                                                                                                                 | Střední–složitá (více sazeb, výjimky, kontrolní hlášení, přeshraniční režimy)                                                                                                                                              |

---

## 4. Srovnání s hlavním návrhem a technická doplnění

Hlavní text [Daňová reforma podle Dekonstrukce státu](/danova-reforma) vysvětluje ekonomické jádro dvou pohlednic. Pro legislativní a odbornou debatu stačí pět doplnění k předchozím oddílům:

1. **Čistý princip vs. praktická implementace v EU:** Originální Hall–Rabushka (19 %) nenahrazoval mzdové odvody (FICA) ani DPH. Hlavní návrh slévá všechny české daně a odvody do jediné sazby `Y %` jako diagnostický rentgen ceny státu (2 pohlednice, 2 parametry `X` a `Y %`). V pravidlech EU s povinnou DPH a průběžnými důchody pracuje praktická implementace se sedmi čísly: jednotnou DPH (≥ 15 %, výchozí ukázka 25 %), pevnou platbou za zdravotnictví, dětským minimem a oddělenou důchodovou daní nad `X` – pro přesná makročísla a citlivosti viz [studii Česko, EU a makročísla](/danova-reforma/vyzkum/07-hr-cesko-eu-a-makro-cisla) a živou [kalkulačku](/danova-reforma/implementace#kalkulacka).
2. **Půda a budovy:** Okamžitý 100% odpis na Řádku 2(c) a 100% zdanění prodejní ceny na Řádku 1 odstraňují umělé dělení kupní ceny na „cihly a hlínu“. Stačí symetrická pojistka proti fiktivním převodům soukromého majetku do vlastních firem (viz oddíl 2.3).
3. **Banky, pojišťovny, benefity a fiktivní mzdy:** Dvě nejčastější odborné námitky (úrokové rozpětí bank a nepeněžní benefity včetně státu a neziskovek) mají v modelu přímá řešení (oddíly 2.1 a 2.4). Proti umělému rozdělování příjmu (_income splitting_) stačí běžná kontrola fiktivního nákladu – u nepracujícího příbuzného je navíc strop úspory omezen jediným `Y × X`.
4. **Úročený přenos ztrát a Day-1 přechod:** Úročení ztrát chrání startupy před znevýhodněním oproti zavedeným firmám (oddíl 2.2). Přechod starého firemního kapitálu a běžících úvěrů řeší dočasné 5leté doodepsání, „pravidlo 90 %“ a stabilita sazby `Y`; u spotřebního koše důchodců v kalkulačce při 25% DPH pak valorizace důchodu za zrušenou 12% sazbu (oddíl 2.6).
5. **Dvě pohlednice místo Bradfordovy X-Tax:** Progresivní pásma na Pohlednici 1 v X-Tax obětují Buchananův zámek obecnosti a trvale otevírají arbitráž mezi mzdou a ziskem (oddíl 3). Praktická implementace sice během přechodové důchodové daně řeší opačnou mezeru mezi mzdou (50 %) a ponechaným ziskem (25 %) vyrovnávací srážkou u výplat, prodeje podílu i půjček majiteli vlastní firmy (oddíl 2.5), ta ale se zánikem důchodové daně klesá k 0 % a v cílovém stavu arbitráž mizí.

---

## 5. Primární zdroje a doporučená literatura

1. **Hall, R. E., & Rabushka, A. (1985 / 1995 / 2007).** _The Flat Tax._ Hoover Institution Press, Stanford University.
   - Celá kniha po kapitolách včetně přílohy _A Flat-Tax Law_ (Hoover Institution): https://www.hoover.org/research/flat-tax
   - Úvodní esej A. Rabushky „The Flat Tax's Silver Anniversary“ k vydání 2007 (PDF, 6 stran): https://www.hoover.org/sites/default/files/flat_tax_silver_anniversary.pdf
2. **Meade Committee / Institute for Fiscal Studies (1978).** _The Structure and Reform of Direct Taxation._ London: George Allen & Unwin (zavedení taxonomie `R-base`, `R+F base`, `S-base`).
   - IFS publikace: https://www.ifs.org.uk/publications/structure-and-reform-direct-taxation
3. **Altig, D., Auerbach, A. J., Kotlikoff, L. J., Smetters, K. A., & Walliser, J. (2001).** _Simulating Fundamental Tax Reform in the United States._ American Economic Review, 91(3), 574–595 (původně NBER Working Paper No. 6248, 1997).
   - NBER WP 6248: https://www.nber.org/papers/w6248
4. **Bradford, D. F. (2004).** _The X Tax in the World Economy._ NBER Working Paper No. 10676 (a navazující _Progressive Consumption Taxation: The X Tax Revisited_, R. Carroll & A. D. Viard, AEI 2012).
   - NBER WP 10676: https://www.nber.org/papers/w10676
   - Tax Policy Center – _What is an X-tax?_: https://www.taxpolicycenter.org/briefing-book/what-x-tax
5. **Tax Policy Center (Urban-Brookings).** _Briefing Book: What is a flat tax?_
   - URL: https://www.taxpolicycenter.org/briefing-book/what-flat-tax
6. **Auerbach, A. J., & Devereux, M. P. (2013).** _Consumption and Cash-Flow Taxes in an International Setting._ NBER Working Paper No. 19579.
   - NBER WP 19579: https://www.nber.org/papers/w19579
7. **Auerbach, A., Devereux, M. P., Keen, M., & Vella, J. (2017).** _Destination-Based Cash Flow Taxation._ Oxford University Centre for Business Taxation, Working Paper 17/01.
   - PDF (Oxford CBT): https://oxfordtax.sbs.ox.ac.uk/files/wp17-01pdf
8. **Tax Foundation.** _International Tax Competitiveness Index_ (hodnocení Estonska a srovnání zemí OECD).
   - URL: https://taxfoundation.org/research/all/global/2026-international-tax-competitiveness-index/
9. **Estonian Tax and Customs Board (EMTA).** _Tax Rates_ (oficiální sazby Estonska pro roky 2025–2026: DPT 22/78, PIT 22 %, sociální daň 33 %, DPH 24 %).
   - URL: https://www.emta.ee/en/business-client/taxes-and-payment/income-and-social-taxes/tax-rates
10. **Evropská unie – Směrnice o DPH.** _Směrnice Rady 2006/112/ES o společném systému daně z přidané hodnoty_ (čl. 97 – minimální základní sazba 15 %, trvale zakotvená _Směrnicí Rady (EU) 2018/912_).
    - EUR-Lex 2006/112/ES: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=celex%3A32006L0112
    - EUR-Lex (EU) 2018/912: https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX%3A32018L0912
