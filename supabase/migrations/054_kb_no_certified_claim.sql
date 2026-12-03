-- ============================================================
-- 054: KB bez „certifikovaných specialistů"
-- ============================================================
-- 053 opravilo „certifikovaný specialista" jen v promptech. Kontrola po
-- spuštění v produkci (3. 12. 2026) našla tentýž obrat ve třech
-- záznamech KB. Vázaný zástupce má odbornou způsobilost a registraci
-- u ČNB, „certifikát" ne. Odhadce v KB („certifikovaný odhadce") se
-- netýká, proto jen tvary se slovem specialist.
-- ============================================================

UPDATE public.knowledge_base SET content = replace(content,
  's certifikovaným specialistou', 'se specialistou (vázaným zástupcem SAB servis s.r.o.)')
WHERE tenant_id = 'hypoteeka' AND content ~ 's certifikovaným specialistou';

UPDATE public.knowledge_base SET content = regexp_replace(content,
  'certifikovan(ými|ým|ého|í|ý) specialist(y|ou|ů|é|a)',
  'specialist\2 (vázaní zástupci SAB servis s.r.o.)', 'g')
WHERE tenant_id = 'hypoteeka' AND content ~ 'certifikovan(ými|ým|ého|í|ý) specialist';
