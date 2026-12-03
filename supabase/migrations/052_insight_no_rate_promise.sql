-- ============================================================
-- 052: Insight po výpočtu splátky bez slibu nižší sazby
-- ============================================================
-- Záznam z 019 „Insight: Úspora s poradcem" navedl Huga tvrdit, že se
-- poradce „dostane i pod nejnižší uvedenou sazbu", a uváděl „průměrnou
-- úsporu našich klientů 164 000 Kč". Ani jedno není doložené (CLAUDE.md
-- 3.1, 8) a widget splátky už nejnižší sazbu na trhu neukazuje — jen
-- průměr ČNB ARAD a citlivost ±0,5 p. b.
--
-- POZOR: nespouštět tento soubor přímo — obsahuje "public." prefixy,
-- které patří do schématu "hypoteeka". Pusť vygenerovanou podobu z
-- db/ptf-setup/02_hypoteeka_schema.sql (viz generate.py).
-- ============================================================

UPDATE public.knowledge_base
SET
  title = 'Insight: Citlivost splátky na sazbu',
  content = 'Po výpočtu splátky můžeš zmínit, jak citlivá je splátka na sazbu: u úvěru kolem 3–4 milionů dělá rozdíl 0,5 procentního bodu zhruba tisíc korun měsíčně, proto má smysl porovnat skutečné nabídky bank. Netvrď, že klient dostane sazbu nižší než průměr trhu, a neuváděj žádnou „průměrnou úsporu klientů" — nemáme ji doloženou.',
  keywords = '{splátka, sazba, citlivost, poradce, insight}'
WHERE tenant_id = 'hypoteeka'
  AND title = 'Insight: Úspora s poradcem';
