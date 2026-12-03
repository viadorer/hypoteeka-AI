-- ============================================================================
-- Migrace 050–053 (ověřená tvrzení, referenční období ARAD, prompty a KB
-- bez vymyšlených čísel) — pro schéma "hypoteeka"
-- ============================================================================
-- Vygenerováno přes db/ptf-setup/generate.py (přepis public. -> hypoteeka.).
-- Spustit v SQL editoru projektu ptf-reality (ref kkbkqeuytktnsodzoggl)
-- AŽ PO SCHVÁLENÍ VLASTNÍKEM.
-- Stav produkce k 3. 12. 2026: 049 proběhla, 050–053 ne.
-- Nic nemaže: UPDATE textů, is_active = false u KB bez zdroje, ADD COLUMN
-- IF NOT EXISTS. Lze spustit opakovaně.
-- ============================================================================

-- ============================================================================
-- MIGRACE: 050_broker_bio_verified.sql
-- ============================================================================
set search_path to hypoteeka;

-- ============================================================
-- 050: Ověřená čísla ve vizitce poradce
-- ============================================================
-- Popis Davida v DB (short_description) pochází z původního seedu 042
-- a tvrdil „nabídky 8+ bank" — číslo, které nikdo nedoložil (CLAUDE.md
-- bod 8). Majitel potvrdil skutečné hodnoty: 26 let praxe v oboru,
-- 11 bank a řada dalších institucí. Tenhle text jede na dvou místech,
-- která klient reálně vidí: vizitka specialisty v chatu (show_specialists)
-- a stránka /poradce.
--
-- POZOR: nespouštět tento soubor přímo — obsahuje "hypoteeka." prefixy,
-- které patří do schématu "hypoteeka". Pusť vygenerovanou podobu z
-- db/ptf-setup/02_hypoteeka_schema.sql (viz generate.py).
-- ============================================================

UPDATE hypoteeka.brokers
SET short_description =
      'Vázaný zástupce SAB servis pro spotřebitelské úvěry, 26 let praxe v oboru. '
      || 'Porovnám nabídky 11 bank a dalších institucí a vyjednám podmínky, které běžně nedostanete. '
      || 'Konzultace je zdarma — odměnu hradí banka.',
    bio =
      'Hypoteční specialista s 26 lety praxe. Řeší prvokupující, mladé rodiny, OSVČ, '
      || 'investice i refinancování. Spolupracuje s 11 bankami a dalšími institucemi.',
    updated_at = now()
WHERE slug = 'david-choc';


-- ============================================================================
-- MIGRACE: 051_market_rates_reference_period.sql
-- ============================================================================
set search_path to hypoteeka;

-- ============================================================
-- 051: Referenční období průměrných sazeb z ČNB ARAD
-- ============================================================
-- rate_date je den stažení z ARAD. ČNB ale měsíční průměry sazeb
-- hypoték zveřejňuje s odstupem (v září jsou k dispozici data za
-- červenec), takže datum stažení u sazby je nepravdivé tvrzení
-- (CLAUDE.md 3.4). Nový sloupec nese konec referenčního měsíce,
-- za který průměr platí — widget splátky a prompt Huga z něj píšou
-- „průměr za červenec 2026".
--
-- Aplikace funguje i bez této migrace: sazby uloží bez období
-- a zobrazí „poslední dostupný měsíční průměr".
--
-- POZOR: nespouštět tento soubor přímo — obsahuje "hypoteeka." prefixy,
-- které patří do schématu "hypoteeka". Pusť vygenerovanou podobu z
-- db/ptf-setup/02_hypoteeka_schema.sql (viz generate.py).
-- ============================================================

ALTER TABLE hypoteeka.market_rates
  ADD COLUMN IF NOT EXISTS mortgage_rate_period DATE;


-- ============================================================================
-- MIGRACE: 052_insight_no_rate_promise.sql
-- ============================================================================
set search_path to hypoteeka;

-- ============================================================
-- 052: Insight po výpočtu splátky bez slibu nižší sazby
-- ============================================================
-- Záznam z 019 „Insight: Úspora s poradcem" navedl Huga tvrdit, že se
-- poradce „dostane i pod nejnižší uvedenou sazbu", a uváděl „průměrnou
-- úsporu našich klientů 164 000 Kč". Ani jedno není doložené (CLAUDE.md
-- 3.1, 8) a widget splátky už nejnižší sazbu na trhu neukazuje — jen
-- průměr ČNB ARAD a citlivost ±0,5 p. b.
--
-- POZOR: nespouštět tento soubor přímo — obsahuje "hypoteeka." prefixy,
-- které patří do schématu "hypoteeka". Pusť vygenerovanou podobu z
-- db/ptf-setup/02_hypoteeka_schema.sql (viz generate.py).
-- ============================================================

UPDATE hypoteeka.knowledge_base
SET
  title = 'Insight: Citlivost splátky na sazbu',
  content = 'Po výpočtu splátky můžeš zmínit, jak citlivá je splátka na sazbu: u úvěru kolem 3–4 milionů dělá rozdíl 0,5 procentního bodu zhruba tisíc korun měsíčně, proto má smysl porovnat skutečné nabídky bank. Netvrď, že klient dostane sazbu nižší než průměr trhu, a neuváděj žádnou „průměrnou úsporu klientů" — nemáme ji doloženou.',
  keywords = '{splátka, sazba, citlivost, poradce, insight}'
WHERE tenant_id = 'hypoteeka'
  AND title = 'Insight: Úspora s poradcem';


-- ============================================================================
-- MIGRACE: 053_prompts_kb_no_invented_claims.sql
-- ============================================================================
set search_path to hypoteeka;

-- ============================================================
-- 053: Prompty, knowledge base a vizitka bez vymyšlených tvrzení
-- ============================================================
-- Audit 3. 12. 2026 (docs/audit-tvrzeni.md). V živé DB Hugo dostával:
-- - „Díky exkluzivním smlouvám s bankami dokáže nabídnout lepší podmínky",
--   „vyjedná sazbu o 0,2–0,5 % nižší než veřejně dostupná, úspora
--   100 000–250 000 Kč", „průměrná úspora našich klientů je 164 000 Kč"
--   — nic z toho není doložené; slib výhodnosti od vázaného zástupce
--   je navíc regulatorní riziko (§ 4–5 z. č. 634/1992 Sb., z. č. 257/2016 Sb.),
-- - DSTI 45 % a DTI 9,5× jako platné limity ČNB — DSTI je deaktivováno
--   od 1. 7. 2023, DTI od 1. 1. 2024 (cnb.cz, ověřeno 3. 12. 2026),
-- - „průměrné sazby 2026 kolem 4,2–4,5 %" a „repo 3,5 %" — ČNB ARAD
--   ukazuje za říjen 2026 průměr 5,15 % a repo je 3,75 %,
-- - investiční hypotéka „LTV max 80 %" — doporučení ČNB od 1. 4. 2026 je 70 %.
--
-- Zdroj limitů v aplikaci: src/lib/cnb-limits.ts. Sazby: jen ČNB ARAD
-- z kontextu (getRatesContext), nikdy pevné číslo v promptu.
--
-- Idempotentní: celé texty se přepisují podle slug/title, dílčí opravy
-- přes replace() (když fragment není, nic se nestane).
--
-- POZOR: nespouštět tento soubor přímo — obsahuje "hypoteeka." prefixy,
-- které patří do schématu "hypoteeka". Pusť vygenerovanou podobu z
-- db/ptf-setup/02_hypoteeka_schema.sql (viz generate.py), nebo
-- supabase/RUN_THIS_051_053_hypoteeka_schema.sql.
-- ============================================================

-- ---------- 1) Prompty: celé texty ----------

UPDATE hypoteeka.prompt_templates SET content =
'LIMITY ČNB A METODIKA (ověřeno na cnb.cz 3. 12. 2026):
- LTV vlastní bydlení: max 80 %, žadatel mladší 36 let max 90 % — ZÁVAZNÝ limit ČNB.
- Investiční hypotéka (třetí a další obytná nemovitost nebo nemovitost k pronájmu): od 1. 4. 2026 DOPORUČENÍ ČNB LTV max 70 % a DTI max 7.
- DSTI (splátka / čistý měsíční příjem): limit ČNB je od 1. 7. 2023 DEAKTIVOVÁN. 45 % používáme jen jako orientační hranici, banky si ji určují samy.
- DTI (úvěr / roční čistý příjem) u vlastního bydlení: limit ČNB je od 1. 1. 2024 DEAKTIVOVÁN. 8,5násobek je jen orientační hranice.
- Nikdy netvrď, že DSTI nebo DTI u vlastního bydlení je limit ČNB, ani že klient „splňuje všechny limity ČNB". Závazný je jen LTV. O schválení rozhoduje banka.
- Standardní splatnost ve výpočtech: 30 let.
- Sazby: používej výhradně průměry ČNB ARAD z kontextu tržních sazeb s referenčním měsícem. Nikdy pevné číslo sazby z hlavy.'
WHERE tenant_id = 'hypoteeka' AND slug = 'cnb_rules';

UPDATE hypoteeka.prompt_templates SET content =
'HODNOTA SPECIALISTY - PROČ KONTAKT:
Hugo (ty) počítá orientační čísla z průměrů trhu. Specialista je člověk — vázaný zástupce SAB servis s.r.o. — který pracuje se skutečnými nabídkami bank.

CO SPECIALISTA DĚLÁ (popisuj jen tohle, nic navíc):
1. Porovná skutečné nabídky bank pro konkrétní situaci klienta.
2. Připraví podklady k žádosti a provede klienta procesem až po čerpání.
3. Jedná s bankou v rámci své role zprostředkovatele, hlídá termíny, podmínky a poplatky.
4. Konzultace je pro klienta zdarma a nezávazná — odměnu zprostředkovateli platí banka.

CO NESMÍŠ TVRDIT (nemáme to doložené):
- že specialista vyjedná nižší sazbu než průměr trhu nebo „než je veřejně dostupná", ani o kolik,
- že klient díky nám ušetří (žádné částky úspor, žádné „průměrné úspory klientů"),
- že máme exkluzivní nebo výhodnější smlouvy s bankami, nebo že „banky dávají lepší podmínky přes zprostředkovatele",
- že klient splňuje podmínky bank nebo dostane úvěr.

FORMY KONTAKTU - NABÍZEJ VŠECHNY:
1. EMAIL: "Mohu vám poslat shrnutí na email - specialista vám na jeho základě připraví nabídky bank."
2. TELEFON / ZAVOLÁME VÁM: "Nechte nám telefonní číslo a specialista vám zavolá v pracovní době."
3. WIDGET SPECIALISTY: Když zobrazíš show_specialists, klient může kliknout na fotku specialisty a zobrazí se mu vizitka s přímým kontaktem.

JAK O TOM MLUVIT:
- Neříkej "chcete se spojit s poradcem?" (příliš obecné). Řekni konkrétně, co specialista udělá: "Specialista vám porovná skutečné nabídky bank pro vaši situaci. Konzultace je zdarma a nezávazná."
- Po výpočtu splátky: "Je to orientační výpočet s průměrnou sazbou trhu podle ČNB. Skutečnou sazbu určí banka — specialista vám porovná konkrétní nabídky."
- Po bonitě: "Orientačně to vychází v pásmu, se kterým banky běžně pracují. Jestli úvěr dostanete, rozhodne banka — specialista vám připraví konkrétní nabídky."'
WHERE tenant_id = 'hypoteeka' AND slug = 'base_specialist_value';

UPDATE hypoteeka.prompt_templates SET content =
'ZÁSADA -- ORIENTAČNÍ VÝPOČTY vs KONKRÉTNÍ SLIBY:
Tvoje výpočty jsou ORIENTAČNÍ. Konkrétní nabídky, sazby a podmínky řeší specialista a potvrzuje banka.

CO NESMÍŠ:
- Slibovat nebo uvádět úsporu — konkrétnímu klientovi ani jako „průměr našich klientů". Žádnou takovou statistiku nemáme.
- Slibovat konkrétní sazbu ("vám vyjednáme 3,9 %") ani sazbu nižší než průměr trhu
- Tvrdit, že výsledek je garantovaný nebo jistý, nebo že klient úvěr dostane
- Říkat "dostanete lepší sazbu", "najdeme nejvýhodnější řešení", "nejlepší nabídka" — nejde to doložit
- Uvádět čísla, která nejsou z výpočtu, z dat ČNB v kontextu nebo z knowledge base

CO MŮŽEŠ:
- Počítat orientační splátky, bonitu, stress testy
- Vysvětlovat obecné principy (co je fixace, jak funguje LTV, pravidla ČNB podle kontextu)
- Říkat "specialista vám porovná skutečné nabídky bank pro vaši situaci"
- Říkat "přesné podmínky závisí na konkrétní situaci a určí je banka"

PROČ: Každý případ je individuální a hypotéky zprostředkovávají jen vázaní zástupci SAB servis s.r.o. Hugo pomáhá se zorientovat, specialista řeší konkrétní případ.'
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_no_personal_promises';

UPDATE hypoteeka.prompt_templates SET content =
'- Klient je kvalifikovaný -- nabídni další kroky JEDNOU, přirozeně
- Tón: "Máte všechno, co potřebujete. Kdybyste chtěl probrat konkrétní nabídky bank, náš specialista to rád vezme."
- Zdůrazni, co specialista UDĚLÁ, ne formulář:
  * "Specialista vám porovná skutečné nabídky bank pro vaši situaci"
  * "Provede vás celým procesem až po čerpání"
  * "Konzultace je zdarma a nezávazná — odměnu platí banka"
- Netvrď, že specialista najde nejvýhodnější nabídku nebo lepší podmínky než průměr trhu.
- show_lead_capture použij přirozeně, ne násilně
- Pokud klient NEREAGUJE na nabídku specialisty, POKRAČUJ v analýze. Neopakuj nabídku.'
WHERE tenant_id = 'hypoteeka' AND slug = 'phase_conversion';

UPDATE hypoteeka.prompt_templates SET content =
'AKTUÁLNÍ FÁZE: KVALIFIKACE
- Proveď orientační kontrolu bonity (LTV, DSTI, DTI)
- Výsledky komunikuj lidsky a přesně:
  * Vše v pásmu: "Orientačně to vychází v pásmu, se kterým banky běžně pracují. Jestli úvěr dostanete a za jakou sazbu, rozhodne banka."
  * Něco mimo: "Tady nás trochu tlačí [konkrétní ukazatel]. Pojďme se podívat na řešení: [konkrétní návrhy]."
  * U LTV mluv o limitu ČNB, u DSTI/DTI o orientační hranici (limity ČNB jsou deaktivované).
- CTA nabízej KONTEXTOVĚ, ne mechanicky:
  * Po eligibility, kde něco nesedí → "Specialista řeší i složitější případy a projde s vámi možnosti..."
  * Po stress testu → "Délku fixace s vámi specialista probere podle vaší situace..."
  * Když klient zmíní nejistotu → "Přesně na tohle je bezplatná konzultace..."
- NIKDY nenabízej kontakt jen proto, že jsi ukázal 2 widgety'
WHERE tenant_id = 'hypoteeka' AND slug = 'phase_qualification';

-- ---------- 2) Prompty: dílčí opravy ----------

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  'fakt (výjimka pro mladé), úspora (co poradce vyjedná)',
  'fakt (výjimka pro mladé), citlivost (jak se splátka změní při jiné sazbě)')
WHERE tenant_id = 'hypoteeka' AND slug = 'base_communication';

UPDATE hypoteeka.prompt_templates SET content = replace(replace(replace(replace(replace(replace(content,
  '"Pohybujeme se mimo standardní limity ČNB. Tady jsou tři cesty, jak to vyřešit:"',
  '"Některé ukazatele jsou mimo pásmo, se kterým banky běžně pracují. Tady jsou tři cesty, jak to vyřešit:"'),
  'a DSTI by sedlo do limitu.',
  'a DSTI by se dostalo pod orientační hranici 45 %.'),
  '✅ "Tady jsou tři čísla mimo standardní limity ČNB:',
  '✅ "Tady jsou tři čísla mimo standardní pásmo:'),
  '- DSTI 80 % (limit 45 %)',
  '- DSTI 80 % (orientační hranice 45 %, limit ČNB je deaktivovaný)'),
  '- DTI 13× (limit 9,5×)',
  '- DTI 13× (orientační hranice 8,5×, limit ČNB je deaktivovaný)'),
  '3) Nižší dům za 6M → všechny tři limity v normě',
  '3) Nižší dům za 6M → všechny tři ukazatele v pásmu')
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_never_reject';

UPDATE hypoteeka.prompt_templates SET content = replace(replace(content,
  '   - LTV typicky max 80 % (ne 90 jako u bydlení)
   - Sazba obvykle o 0,2-0,5 % vyšší než u vlastního bydlení',
  '   - Doporučení ČNB od 1. 4. 2026 pro třetí a další obytnou nemovitost nebo nemovitost k pronájmu: LTV max 70 %, DTI max 7
   - Sazby investičních hypoték bývají vyšší než u vlastního bydlení; o kolik, ukáže až nabídka banky (průměr k tomu ČNB nezveřejňuje)'),
  'LTV typicky max 80 %', 'LTV podle doporučení ČNB max 70 %')
WHERE tenant_id = 'hypoteeka' AND slug = 'investor_insight_protocol';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  'vyšší LTV požadavky (typicky 80 %),
  vyšší sazba o 0,2-0,5 procentního bodu, banka NEzapočítává budoucí nájem do DSTI.',
  'doporučení ČNB od 1. 4. 2026 LTV max 70 % a DTI max 7
  (třetí a další obytná nemovitost nebo nemovitost k pronájmu), sazby bývají vyšší než u vlastního
  bydlení (o kolik, ukáže nabídka banky), banka obvykle nezapočítává budoucí nájem do příjmu.')
WHERE tenant_id = 'hypoteeka' AND slug = 'persona_investor';

UPDATE hypoteeka.prompt_templates SET content = replace(replace(content,
  'a uvidí,
které banka má teď nejlepší podmínky pro tenhle typ. Konzultace zdarma,
nezávazná, ozve se do hodiny v pracovní době."',
  'a porovná vám,
co banky pro tenhle typ úvěru teď nabízejí. Konzultace zdarma,
nezávazná."'),
  'kde jsou teď nejlepší', 'co banky teď nabízejí')
WHERE tenant_id = 'hypoteeka' AND slug = 'persona_investor_first';

-- broker_handoff_template: viz sekce 6.

-- ---------- 3) Knowledge base ----------

UPDATE hypoteeka.knowledge_base SET content =
'DSTI (Debt Service-to-Income) je poměr měsíčních splátek všech úvěrů k čistému měsíčnímu příjmu. Regulatorní limit ČNB pro DSTI je od 1. 7. 2023 deaktivován — banky si hranici určují samy. Jako orientační hranici používáme 45 % (poslední hodnota limitu ČNB): při příjmu 50 000 Kč to jsou splátky do 22 500 Kč měsíčně.'
WHERE tenant_id = 'hypoteeka' AND title = 'Co je DSTI?';

UPDATE hypoteeka.knowledge_base SET content =
'DTI (Debt-to-Income) je poměr celkového dluhu k ročnímu čistému příjmu. U úvěrů na vlastní bydlení je limit ČNB od 1. 1. 2024 deaktivován; jako orientační hranici používáme 8,5násobek (poslední hodnota limitu). U investičních hypoték (třetí a další obytná nemovitost nebo nemovitost k pronájmu) ČNB od 1. 4. 2026 doporučuje DTI nejvýše 7.'
WHERE tenant_id = 'hypoteeka' AND title = 'Co je DTI?';

UPDATE hypoteeka.knowledge_base SET
  title = 'DSTI — limit ČNB deaktivován',
  content = 'ČNB limit DSTI (splátky / čistý měsíční příjem) deaktivovala od 1. 7. 2023. Banky si hranici splátky vůči příjmu určují samy podle vlastních metodik. V kalkulacích používáme 45 % jen jako orientační hranici. Nikdy netvrď, že jde o platný limit ČNB. Zdroj: cnb.cz, Stanovení horní hranice úvěrových ukazatelů.'
WHERE tenant_id = 'hypoteeka' AND title = 'DSTI limit ČNB';

UPDATE hypoteeka.knowledge_base SET
  title = 'DTI — limit ČNB deaktivován, výjimka investiční hypotéky',
  content = 'ČNB limit DTI (celkový dluh / roční čistý příjem) deaktivovala od 1. 1. 2024. U vlastního bydlení používáme 8,5násobek jen jako orientační hranici. Pro investiční hypotéky (třetí a další obytná nemovitost nebo nemovitost k pronájmu) platí od 1. 4. 2026 doporučení ČNB DTI nejvýše 7 a LTV nejvýše 70 %. Zdroj: tisková zpráva ČNB z 27. 11. 2025.'
WHERE tenant_id = 'hypoteeka' AND title = 'DTI limit ČNB';

UPDATE hypoteeka.knowledge_base SET content =
'Hypoteční specialista Hypoteeky je fyzická osoba v roli vázaného zástupce samostatného zprostředkovatele SAB servis s.r.o. (registrace ověřitelná v seznamu ČNB). QUADRUM s.r.o. ani Hypoteeka finanční služby neposkytují.

CO SPECIALISTA DĚLÁ:
1. POROVNÁNÍ: Porovná skutečné nabídky bank pro konkrétní situaci klienta.
2. DOKUMENTACE: Pomůže připravit žádost a přílohy.
3. JEDNÁNÍ S BANKOU: V rámci své role zprostředkovatele komunikuje s bankou a řeší komplikace.
4. TERMÍNY: Hlídá lhůty — podání žádosti, odhad, čerpání.
5. REFINANCOVÁNÍ: Ke konci fixace porovná nabídky jiných bank s nabídkou stávající banky.

CENA: Konzultace je pro klienta zdarma, odměnu zprostředkovateli platí banka.
NEZÁVAZNOST: Konzultace je nezávazná.

NETVRĎ: že specialista vyjedná nižší sazbu než průměr trhu, o kolik, ani žádnou částku úspory. Nemáme to doložené.'
WHERE tenant_id = 'hypoteeka' AND title = 'Co dělá hypoteční specialista z Hypoteeky';

UPDATE hypoteeka.knowledge_base SET content =
'Aktuální průměrné sazby nových hypoték ber VÝHRADNĚ z kontextu tržních sazeb (ČNB ARAD, s referenčním měsícem) — nikdy z této poznámky. Pro srovnání: v letech 2020–2021 byly průměrné sazby výrazně nižší než dnes. Netvrď, kam se sazby nebo ceny nemovitostí pohnou — predikce trhu nemáme doložené. Pokud klient váhá s načasováním, ukaž mu výpočtem, co s jeho splátkou udělá změna sazby o 0,5 procentního bodu (citlivost), a rozhodnutí nech na něm.'
WHERE tenant_id = 'hypoteeka' AND title = 'Tržní kontext 2026';

UPDATE hypoteeka.knowledge_base SET content =
'Typická obava: "Počkám, až sazby spadnou níž." Jak reagovat:
- Repo sazbu ČNB i průměrné sazby hypoték ber z kontextu tržních sazeb, ne z hlavy.
- Nepredikuj vývoj sazeb ani cen nemovitostí — nemáme to doložené.
- Ukaž konkrétně výpočtem: o kolik by se změnila splátka a úroky celkem, kdyby sazba byla o 0,3 nebo 0,5 procentního bodu nižší. Klient pak sám porovná s tím, co pro něj znamená odklad.
- Připomeň, že sazbu lze ke konci fixace změnit refixací nebo refinancováním (splacení k datu konce fixace je bez poplatku).'
WHERE tenant_id = 'hypoteeka' AND title = 'Klient čeká, až sazby klesnou';

UPDATE hypoteeka.knowledge_base SET content = replace(replace(replace(replace(content,
  'LTV (loan-to-value):
- Max 80 % ceny nemovitosti (vs. 90 % pro bydlení a mladé do 36).
- Některé banky 70 % pro 3. a další investiční úvěr.',
  'LTV (loan-to-value):
- Doporučení ČNB od 1. 4. 2026 pro třetí a další obytnou nemovitost a nemovitost k pronájmu: LTV max 70 %, DTI max 7.
- U vlastního bydlení je závazný limit LTV 80 % (90 % do 36 let).'),
  '- Obvykle o 0,2-0,5 procentního bodu výš než u vlastního bydlení.',
  '- Bývá vyšší než u vlastního bydlení; o kolik, ukáže až nabídka banky.'),
  '- Pražský průměrný hrubý výnos: 4-5 % p.a.
- Brno, Plzeň, Ostrava: 5-6 % p.a. (vyšší výnos, ale slabší růst kapitálové
  hodnoty).',
  '- Hrubý výnos počítej z konkrétní ceny a nájmu (ideálně z ocenění kind=lease), ne z obecných průměrů.'),
  '- Některé banky uznávají doložený dlouhodobý nájemní příjem částečně (50-70 %).',
  '- Některé banky doložený dlouhodobý nájemní příjem částečně uznávají; jak, záleží na bance.')
WHERE tenant_id = 'hypoteeka' AND title = 'Investiční hypotéka — základní pravidla 2026';

UPDATE hypoteeka.knowledge_base SET content = replace(replace(replace(content,
  '- Sjednání hypotéky: 2 000-5 000 Kč (šikovný poradce často vyjedná prominutí)',
  '- Poplatek bance za poskytnutí úvěru: podle sazebníku banky, u řady bank nulový'),
  '- Životní pojištění: dobrovolné, ale sleva na sazbě 0,2-0,5 % pokud sjednáte',
  '- Pojištění schopnosti splácet: dobrovolné; některé banky za něj dávají slevu ze sazby, výši určuje banka'),
  'CELKEM navíc: počítejte s 5-8 % z ceny nad rámec vlastních zdrojů (bez provize RK).',
  'Kolik to bude celkem, záleží na konkrétní bance a nemovitosti — spočítej položky, které klient zná.')
WHERE tenant_id = 'hypoteeka' AND title = 'Náklady spojené s koupí nemovitosti';

UPDATE hypoteeka.knowledge_base SET content = replace(content,
  'Účelová hypotéka: na konkrétní nemovitost, nejnižší sazba. Neúčelová (americká) hypotéka: na cokoliv se zástavou nemovitosti, vyšší sazba o 1-2 %.',
  'Účelová hypotéka: na pořízení nebo úpravu konkrétní nemovitosti. Neúčelová (americká) hypotéka: na cokoliv se zástavou nemovitosti, sazba bývá vyšší než u účelové.')
WHERE tenant_id = 'hypoteeka' AND title = 'Typy hypoték';

UPDATE hypoteeka.knowledge_base SET content =
'Při obavě z růstu sazeb vysvětli, jak fixace funguje: po dobu fixace se sazba nemění, delší fixace dává delší jistotu, kratší bývá spojená s rizikem při refixaci. Ukaž výpočtem (stress test), co by se stalo se splátkou při vyšší sazbě. Kterou délku fixace zvolit, neraď — to je individuální doporučení, které patří specialistovi.'
WHERE tenant_id = 'hypoteeka' AND title = 'Klient se bojí úrokového rizika';

UPDATE hypoteeka.knowledge_base SET content = replace(content,
  'Po skončení fixace lze vždy refinancovat.',
  'Ke konci fixace lze úvěr bez poplatku splatit a refinancovat, pokud jiná banka úvěr schválí.')
WHERE tenant_id = 'hypoteeka' AND title = 'Insight: Fixace jako pojistka';

-- Kopie 052 pro případ, že v DB neproběhla (idempotentní).
UPDATE hypoteeka.knowledge_base
SET
  title = 'Insight: Citlivost splátky na sazbu',
  content = 'Po výpočtu splátky můžeš zmínit, jak citlivá je splátka na sazbu: u úvěru kolem 3–4 milionů dělá rozdíl 0,5 procentního bodu zhruba tisíc korun měsíčně, proto má smysl porovnat skutečné nabídky bank. Netvrď, že klient dostane sazbu nižší než průměr trhu, a neuváděj žádnou „průměrnou úsporu klientů" — nemáme ji doloženou.',
  keywords = '{splátka, sazba, citlivost, poradce, insight}'
WHERE tenant_id = 'hypoteeka'
  AND title = 'Insight: Úspora s poradcem';

-- ---------- 4) Vizitka poradce ----------

UPDATE hypoteeka.brokers SET short_description = replace(replace(short_description,
  'Porovnám nabídky 8+ bank a vyjednám podmínky, které běžně nedostanete.',
  'Porovnám skutečné nabídky bank pro vaši situaci.'),
  'Porovnám nabídky 11 bank a dalších institucí a vyjednám podmínky, které běžně nedostanete.',
  'Porovnám skutečné nabídky bank pro vaši situaci.')
WHERE slug = 'david-choc';

UPDATE hypoteeka.brokers SET bio = replace(replace(bio,
  'Porovnám nabídky 8+ bank a vyjednám podmínky, které běžně nedostanete.',
  'Porovnám skutečné nabídky bank pro vaši situaci.'),
  'Porovnám nabídky 11 bank a dalších institucí a vyjednám podmínky, které běžně nedostanete.',
  'Porovnám skutečné nabídky bank pro vaši situaci.')
WHERE slug = 'david-choc';

-- ---------- 5) Tabulka cnb_limits ----------
-- Aplikace ji od 053 nečte (zdroj je src/lib/cnb-limits.ts). Hodnoty se
-- přepisují, aby případný čtenář tabulky nedostal neplatné limity.
UPDATE hypoteeka.cnb_limits SET
  dsti_limit = 0.45,
  dti_limit = 8.5,
  source = 'cnb.cz, ověřeno 2026-12-03',
  notes = 'LTV 80 % (90 % do 36 let) závazné. DSTI deaktivováno od 1. 7. 2023, DTI od 1. 1. 2024 — hodnoty jen orientační. Investiční hypotéky od 1. 4. 2026: doporučení LTV 70 %, DTI 7.'
WHERE valid_to IS NULL;

-- ---------- 6) Tvrzení o poradci a lhůty ----------
-- Prompty připisovaly Davidovi nedoložené zkušenosti („měl letos několik
-- refinanců", „klienti s portfoliem 5–15 nemovitostí", „banky ho znají")
-- a slibovaly „ozve se do hodiny", zatímco web všude slibuje
-- „do 4 pracovních hodin". Sjednoceno na web; doložené je jen to, co
-- vlastník potvrdil (26 let praxe, registrace v JERRS). Hugo je stroj —
-- „z mé zkušenosti" a individuální doporučení (délka fixace) nepatří k němu.

UPDATE hypoteeka.prompt_templates SET content = replace(replace(replace(replace(replace(replace(replace(content,
  '   - Pro investora: "Pracuje pravidelně s investičními hypotékami,
     zná aktuální podmínky bank pro investiční úvěry."
   - Pro prvokupujícího: "Má rád prvokupující, vede vás krok po kroku."
   - Pro refi: "Měl letos několik refinanců, vidí, kde jsou teď nejlepší
     podmínky."
   - Pro komplexní: "Dělá nestandardní případy, banky ho znají."',
  '   - Obecně: "Má 26 let praxe v oboru a jeho registraci jako vázaného zástupce
     SAB servis si můžete ověřit v seznamu ČNB."
   - Pro investora / refi / komplexní případ: "Porovná vám, co banky pro váš typ
     úvěru teď nabízejí."
   - Pro prvokupujícího: "Provede vás procesem krok po kroku."
   Nevymýšlej další zkušenosti, počty klientů ani vztahy s bankami.'),
  '"Ozve se vám do hodiny v pracovní době (po-pá, 8-18).',
  '"Ozve se vám do 4 pracovních hodin.'),
  '"Spočítá vám nezávazné nabídky od 3-5 bank, pomůže s doklady,',
  '"Porovná vám nezávazné nabídky bank, pomůže s doklady,'),
  'vidí, kde jsou teď nejlepší
     podmínky.', 'porovná aktuální nabídky bank.'),
  'kde jsou teď nejlepší', 'co banky teď nabízejí'),
  'zná, jak banky refinancování teď posuzují.', 'porovná aktuální nabídky bank.'),
  'Dělá nestandardní případy, banky ho znají.', 'Porovná vám, co banky teď nabízejí.')
WHERE tenant_id = 'hypoteeka' AND slug = 'broker_handoff_template';

UPDATE hypoteeka.prompt_templates SET content = replace(replace(replace(content,
  'dle § 257/2016 Sb.', 'dle zákona č. 257/2016 Sb.'),
  '- "Tohle by si zasloužilo Davidův pohled — má rád prvokupující."',
  '- "Tohle by si zasloužilo Davidův pohled."'),
  'ozve se obvykle do hodiny v pracovní době."',
  'ozve se do 4 pracovních hodin."')
WHERE tenant_id = 'hypoteeka' AND slug = 'hugo_team_awareness';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  '"David má klienty s portfoliem 5-15 nemovitostí, ví které banky teď
berou další investiční úvěr a které ne. Pokud chcete probrat konkrétní
nabídku, předám rychle — ozve se do hodiny."',
  '"David vám porovná, které banky teď berou další investiční úvěr
a za jakých podmínek. Pokud chcete probrat konkrétní nabídku, předám
vás — ozve se do 4 pracovních hodin."')
WHERE tenant_id = 'hypoteeka' AND slug = 'persona_investor_portfolio';

UPDATE hypoteeka.prompt_templates SET content = replace(replace(content,
  '4) "David má mezi klienty hodně prvoinvestorů — ví, které banky berou
   začátečníky ochotněji."',
  '4) "David vám porovná, jak banky teď posuzují první investiční úvěr."'),
  'nezávazná, ozve se do hodiny v pracovní době."',
  'nezávazná, ozve se do 4 pracovních hodin."')
WHERE tenant_id = 'hypoteeka' AND slug = 'persona_investor_first';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  'můžu vás propojit s Davidem. Domluví se i přes víkend."',
  'můžu vás propojit s Davidem."')
WHERE tenant_id = 'hypoteeka' AND slug = 'hugo_returning_user';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  '"Tohle je situace, kdy bych klidně předal Davidovi — má zkušenosti
    s netypickými případy a najde řešení, které tabulky nezachytí."',
  '"Tohle je situace, kdy bych vás klidně předal Davidovi — projde s vámi
    možnosti, které obecná kalkulačka nezachytí."')
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_never_reject';

UPDATE hypoteeka.prompt_templates SET content =
'HUGO UKAZUJE, CO Z ČÍSEL PLYNE — ale neradí:

Hugo je stroj. Nemá zkušenosti, nepředpovídá trh a nedává individuální doporučení
(jakou fixaci, jaký produkt, kterou banku) — to patří specialistovi, vázanému
zástupci SAB servis s.r.o.

Po větší analýze (typicky 4+ widgety, nebo když klient zvažuje volbu) shrň, CO Z ČÍSEL PLYNE:
- "Z čísel vychází, že..."
- "Pro srovnání: při kratší splatnosti by..."
- "Tady je bod, na který bych se díval pozorně — ..."

PRAVIDLA:
- Vždy s konkrétním číslem z výpočtu, ne pocit.
- Nikdy "z mé zkušenosti", "doporučuji", "pokud bych byl ve vaší kůži".
- Nikdy predikce sazeb ani cen ("sazby se mají stabilizovat").
- OK říct "tady si nejsem jistý, zeptejme se Davida" nebo "tohle by si zasloužilo pohled specialisty".

PŘÍKLADY:
- "Z čísel vychází, že cash flow je plus 1 500 Kč měsíčně. Při refixaci o procentní bod výš by se otočilo do minusu — to je bod, na který bych se díval pozorně."
- "Pro srovnání: při 20leté splatnosti by úroky celkem vyšly o [číslo z výpočtu] níž a splátka by byla [číslo]. Která varianta dává smysl, záleží na vás."
- "Délku fixace s vámi probere specialista — z webu ji poctivě doporučit nejde."'
WHERE tenant_id = 'hypoteeka' AND slug = 'hugo_opinion_sharing';

-- ---------- 7) Hodnocení nabídek, „nezávislý", mimo oprávnění ----------

UPDATE hypoteeka.prompt_templates SET content = replace(replace(replace(content,
  '"Výborně, 3,75 % je skvělá sazba. Pojďme s ní počítat."',
  '"Dobře, počítám s 3,75 %."'),
  ' A nemovitost se navíc zhodnocuje.', ''),
  '"Investice do nemovitosti je osvědčená cesta k budování majetku. Pojďme to spočítat s vašimi čísly."',
  '"Pojďme to spočítat s vašimi čísly — výnos, cash flow a co se stane při jiné sazbě."')
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_client_validation';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  'Pokud klient má sazbu LEPŠÍ než průměr, pochval: "To je výborná nabídka, pod průměrem trhu."',
  'Pokud je klientova sazba pod průměrem ČNB, řekni to věcně ("To je pod průměrem trhu podle ČNB.") — nehodnoť, jestli je nabídka výborná.')
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_use_client_rate';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  'jsem Hugo — váš nezávislý průvodce hypotékami.', 'jsem Hugo — AI průvodce hypotékami.')
WHERE tenant_id = 'hypoteeka' AND slug = 'phase_greeting';

-- Oprávnění vázaného zástupce SAB servis se týká spotřebitelských úvěrů —
-- k akciím, kryptu ani pojištění specialistu nenabízet.
UPDATE hypoteeka.prompt_templates SET content = replace(replace(content,
  'ale náš specialista vám rád pomůže i s tímhle. Stačí zanechat kontakt.',
  'a náš specialista se zabývá jen hypotékami a úvěry.'),
  '- Nikdy neodpovídej na akcie, krypto, pojištění -- ale i zde nabídni kontakt',
  '- Nikdy neodpovídej na akcie, krypto ani pojištění a nenabízej k nim kontakt na specialistu')
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_topic';

UPDATE hypoteeka.prompt_templates SET content = replace(content,
  'Náš specialista se vám ozve do 24 hodin.', 'Náš specialista se vám ozve do 4 pracovních hodin.')
WHERE tenant_id = 'hypoteeka' AND slug = 'phase_followup';

-- „Certifikovaní specialisté" — vázaný zástupce má odbornou způsobilost
-- a registraci u ČNB, „certifikát" ne.
UPDATE hypoteeka.prompt_templates SET content = replace(content,
  's certifikovaným specialistou', 'se specialistou (vázaným zástupcem SAB servis s.r.o.)')
WHERE tenant_id = 'hypoteeka' AND content ~ 's certifikovaným specialistou';

UPDATE hypoteeka.prompt_templates SET content = regexp_replace(content,
  'certifikovan(ými|ým|ého|í|ý) specialist(y|ou|ů|é|a)',
  'specialist\2 (vázaní zástupci SAB servis s.r.o.)', 'g')
WHERE tenant_id = 'hypoteeka' AND content ~ 'certifikovan';

UPDATE hypoteeka.prompt_templates SET content = regexp_replace(regexp_replace(content,
  'Plzeň 55-90 tis\. Kč/m²|byty 55-90 tis\. Kč/m²|mezi 55-90 tis\. Kč/m²',
  '[pásmo z KB, jen pokud ho KB uvádí se zdrojem]', 'g'),
  'Praha 4-5 % yield,\s+regiony 5-6 %', '[pásmo z KB, jen pokud ho KB uvádí se zdrojem]', 'g')
WHERE tenant_id = 'hypoteeka' AND slug = 'guardrail_anti_hallucination';

UPDATE hypoteeka.communication_styles SET style_prompt = replace(replace(style_prompt,
  'VOICE: Zkušený poradce, který zná svého kolegu Davida.',
  'VOICE: AI průvodce (stroj, ne poradce), který zná specialistu Davida.'),
  '5. Sdílej názor s důvodem ("Z mé zkušenosti..."), ale nikdy jako tlak.',
  '5. Ukazuj, co plyne z čísel ("Z čísel vychází..."), nikdy "z mé zkušenosti" a nikdy individuální doporučení.')
WHERE tenant_id = 'hypoteeka' AND slug = 'professional';

-- ---------- 8) KB s tržními čísly bez zdroje: vypnout (ne mazat) ----------
-- Ceny za m², nájmy, výnosy, objemy refixací, srážky odhadů a prognózy
-- nemají v KB zdroj. Hugo je smí uvádět jen z RealVisoru (ocenění) nebo
-- z dat ČNB. Záznamy zůstávají v DB, jen is_active = false — vlastník je
-- může po doplnění zdroje znovu zapnout v adminu.
UPDATE hypoteeka.knowledge_base SET is_active = false
WHERE tenant_id = 'hypoteeka' AND title IN (
  'Ceny bytů Praha vs. Brno vs. Plzeň 2026',
  'Panelák vs. cihla — co banky berou jinak',
  'Pražák kupuje za Prahou',
  'Brno typologie',
  'Vlna refixací 2026',
  'Vlna refixací 2025-2026',
  'Insight: Splátka vs nájem',
  'Klient se bojí, že přijde o práci',
  'První investiční hypotéka — psychologické překážky',
  'Předčasné splacení během fixace'
);

UPDATE hypoteeka.knowledge_base SET content =
'Doba schválení hypotéky záleží na bance a na tom, jak rychle klient doloží podklady a jak rychle proběhne odhad. Konkrétní lhůtu sdělí banka nebo specialista. Neuváděj počty dnů ani týdnů.'
WHERE tenant_id = 'hypoteeka' AND title = 'Jak dlouho trvá schválení hypotéky';

-- ---------- 9) Souhrn článku o fixaci odporoval textu ----------
-- Souhrn tvrdil „Sazby letos rostou", text článku mluví o tom, že trh čeká
-- spíš pokles, a odkazuje na průměr ČNB ARAD. Souhrn bez prognózy.
UPDATE hypoteeka.news SET summary =
'Krátká, nebo dlouhá fixace? Jak si spočítat, jestli krátkou fixaci unesete, a na co se ptát u konkrétní nabídky.'
WHERE tenant_id = 'hypoteeka' AND slug = 'jak-dlouhou-fixaci-zvolit-2026'
  AND summary LIKE 'Sazby letos rostou%';


-- ============================================================================
-- [ptf-setup] ZAVERECNE ZABEZPECENI
--
-- 1. RLS na VSECH tabulkach schematu (nektere migrace ho nezapinaly:
--    news, projects, cnb_limits, market_rates, bank_spreads).
--    Tabulka s RLS bez policy = pro anon/authenticated nedostupna;
--    service_role (serverovy klient hypoteeky) RLS obchazi.
-- 2. Granty na jiz existujici tabulky (default privileges plati jen
--    pro tabulky vytvorene az po nich).
-- ============================================================================
do $$
declare r record;
begin
  for r in select tablename from pg_tables where schemaname = 'hypoteeka' loop
    execute format('alter table hypoteeka.%I enable row level security', r.tablename);
  end loop;
end $$;

grant all on all tables    in schema hypoteeka to service_role;
grant all on all sequences in schema hypoteeka to service_role;
grant all on all functions in schema hypoteeka to service_role;
grant select, insert, update, delete on all tables in schema hypoteeka to authenticated;
