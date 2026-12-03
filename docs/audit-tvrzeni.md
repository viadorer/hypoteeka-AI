# Audit tvrzení na webu a u Huga

Stav k 3. 12. 2026. Pravidlo: číslo nebo tvrzení bez ověřitelného veřejného
zdroje je vymyšlené a z webu i promptů zmizí, nebo se nahradí zdrojovaným.

## 1. Čísla, která zůstávají, a jejich zdroj

| Tvrzení | Kde | Zdroj | Ověřeno |
|---|---|---|---|
| Průměrná sazba nových hypoték (fixace 1–5 let, celkem, RPSN) | /nabidky, /kalkulacka, Hugo | ČNB ARAD, indikátory SMIRNOOBUVMIRS305CZK011111, …031111, SMIRNOOBUVMRPS405CZK011111; vždy s referenčním obdobím (měsíc), ne s dnem stažení | údaj za říjen 2026: celkem 5,147 %, fixace 1–5 let 5,176 %, RPSN 5,551 % |
| LTV 80 %, mladší 36 let 90 %, závazné | `src/lib/cnb-limits.ts` | cnb.cz, opatření obecné povahy I/2021 ve znění změn z 1. 6. 2023 a 29. 11. 2023 | 3. 12. 2026 |
| DSTI deaktivováno od 1. 7. 2023, DTI od 1. 1. 2024 | `src/lib/cnb-limits.ts` | tamtéž | 3. 12. 2026 |
| Investiční hypotéky: LTV 70 %, DTI 7 od 1. 4. 2026 (doporučení) | `src/lib/cnb-limits.ts` | tisková zpráva ČNB 27. 11. 2025, úřední sdělení ve Věstníku ČNB 2025/17 | 3. 12. 2026 |
| Anuita 4 000 000 Kč, 4,73 %, 30 let = 20 817,70 Kč, úroky 3 494 372 Kč | kalkulačka, Hugo | výpočet, `tests/calculations.test.ts` | testy prochází |
| RPSN bez poplatků = (1 + i/12)^12 − 1 (4,73 % → 4,834 %) | /nabidky reprezentativní příklad | příloha 6 zákona č. 257/2016 Sb., `calculateRpsn`, testy | testy prochází |
| Vázaný zástupce SAB servis s.r.o., IČO 24704008, Jungmannova 748/30, Praha 1 | patička, /podminky | registr ČNB (JERRS) | dřívější audit |
| 26 let praxe, 11 bank | vizitka Davida (migrace 050) | potvrdil vlastník (commit 8298248) | — |

Limity se nesmí duplikovat: kalkulačka, nástroje Huga, prompt (`cnbLimitsPromptText`)
i widgety čtou `src/lib/cnb-limits.ts`.

## 2. Co bylo vymyšlené a co se s tím stalo

| Tvrzení | Kde bylo | Co se stalo |
|---|---|---|
| Sazby jmenovaných bank (průměr ± spread) a „Hypoteeka (naše)“ nejnižší | /nabidky, `bank_spreads`, `/api/rates` | odstraněno, jen průměr ARAD (už dřív a v `/api/rates`) |
| Výchozí sazba „repo + 1 %“, RPSN „sazba × 1,04“ | `src/lib/data/rates.ts` | odstraněno; ARAD, jinak označená ilustrační sazba 5 % |
| DSTI 45 % a DTI 8,5×/9,5× jako „limit ČNB“ | kalkulačka, widgety, prompty, KB, llms.txt, FAQ | orientační hranice s poznámkou o deaktivaci |
| „Splňujete všechny limity ČNB“, „Bonita ČNB“, „metodika ČNB 2026“ | kalkulačka, widgety, e-maily | „Orientačně v pásmu“, „Orientační bonita“ |
| „Termín zarezervován, potvrzení přijde e-mailem“ | `AppointmentWidget` | widget nic neodesílal; teď pošle preferovaný termín do konverzace a říká, že termín není potvrzený |
| Telefon +420 777 123 456 | e-maily (`brevo.ts`, reengagement cron) | nahrazen telefonem z patičky +420 736 483 169 |
| „nezávislý průvodce“ | úvod chatu, prompty | „AI průvodce“ (vázaný zástupce není nezávislý) |
| „David Choc a tým“, „Všichni jsou…“, „naši specialisté“, fiktivní Míša a Filip | landing, /poradce, /nabidky, llms-full.txt | jednotné číslo, existuje jeden specialista |
| „vyjednám podmínky, které běžně nedostanete“, „nejlepší řešení“, „ušetříte“ | /poradce, widgety, prompty | odstraněno |
| „8+ bank“, „nejpokročilejší poradce“, „live sazby denně“ | llms.txt, llms-full.txt, metadata | přepsáno |
| „Hypoteční poradce“ v titulku a manifestu | layout, manifest, og-image | „Průvodce hypotékou“ |
| Lhůty „do hodiny“, „do 24 h“, „i přes víkend“ | prompty | sjednoceno na „do 4 pracovních hodin“ (čeká na potvrzení vlastníka) |
| Ceny za m², nájmy, výnosy, objemy refixací, doby schválení | KB | záznamy vypnuty (`is_active = false`), nic nesmazáno |
| Souhrn článku „Sazby letos rostou“ | článek o fixaci (049) | souhrn bez prognózy (053) |
| „Předávání mimo EHP neprobíhá“ | /podminky | opraveno: Gemini a GA4 = Google LLC, USA, Data Privacy Framework |
| Dvě „sídla“ QUADRUM | /podminky | „Kancelář Plzeň / Praha“ |
| „§ 257/2016 Sb.“ | /podminky, patička | „zákona č. 257/2016 Sb.“ |

## 3. Kde je oprava

- Kód: commit s tímto souborem.
- Prompty, KB, vizitka, článek v produkční DB: `supabase/migrations/050–053`,
  pro produkci sloučené v `supabase/RUN_THIS_050_053_hypoteeka_schema.sql`.
  **Neproběhlo**, čeká na schválení vlastníka.

## 4. Otevřené otázky pro vlastníka

1. IČO a spisová značka QUADRUM s.r.o. a které ze dvou adres je sídlo (do /podminky).
2. Lhůta „ozve se do 4 pracovních hodin“: platí?
3. „Odměnu hradí banka“ a „konzultace zdarma“: platí vždy?
4. Telefon +420 736 483 169 v e-mailech: je to správné číslo pro klienty?
5. CTA na prescoring.com v bonitním widgetu: ponechat?
6. Odesílatel e-mailů info@ptf.cz v `src/lib/brevo.ts`: má být adresa hypoteeky?
7. Text o předávání údajů do USA (Google): nechat posoudit právníkem.

## 5. Zbývá mimo tento commit (follow-up)

- Mrtvý kód `TrustSection` a `TestimonialSection` s vymyšlenými recenzemi: nikde se
  nepoužívá, nesmazáno.
- Seedy tenanta odhad.online s DSTI/DTI v DB.
- KB o předčasném splacení: ověřit podle § 117 zákona č. 257/2016 Sb., pak zapnout.
- ARAD API klíč natvrdo v `src/lib/data/rates.ts`: přesunout do proměnné prostředí.
- Retence „10 let od posledního kontaktu“ a odstavec o chatbotu v /podminky (CLAUDE.md 7).
