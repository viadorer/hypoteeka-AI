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
-- POZOR: nespouštět tento soubor přímo — obsahuje "public." prefixy,
-- které patří do schématu "hypoteeka". Pusť vygenerovanou podobu z
-- db/ptf-setup/02_hypoteeka_schema.sql (viz generate.py).
-- ============================================================

ALTER TABLE public.market_rates
  ADD COLUMN IF NOT EXISTS mortgage_rate_period DATE;
