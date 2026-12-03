/**
 * Limity ČNB pro výpočty na serveru.
 *
 * Dřív se načítaly z tabulky cnb_limits, kde zůstaly hodnoty DSTI 45 %
 * a DTI 9,5× jako platné limity, i když je ČNB deaktivovala (CLAUDE.md 3.2).
 * Teď je jediný zdroj src/lib/cnb-limits.ts s odkazem na cnb.cz a datem
 * ověření. Funkce zůstává async kvůli stávajícím volajícím.
 */

import { limitsFor, CNB_LIMITS, YOUNG_AGE_LIMIT, CNB_SOURCE_LIMITS, type LoanPurpose } from '../cnb-limits';

export interface CnbLimits {
  ltvLimit: number;
  ltvLimitYoung: number;
  youngAgeLimit: number;
  /** Orientační hranice — regulatorní limit je deaktivován. */
  dstiLimit: number;
  /** Orientační hranice u vlastního bydlení, doporučení ČNB u investičních. */
  dtiLimit: number;
  validFrom: string;
  source: string;
}

export async function getCnbLimits(_tenantId?: string, purpose: LoanPurpose = 'own'): Promise<CnbLimits> {
  const own = limitsFor('own');
  const p = limitsFor(purpose);
  return {
    ltvLimit: p.ltv.value,
    // Pro investiční hypotéku neplatí výjimka pro mladé — 70 % pro všechny.
    ltvLimitYoung: purpose === 'investment' ? p.ltv.value : CNB_LIMITS.ltvYoung.value,
    youngAgeLimit: YOUNG_AGE_LIMIT,
    dstiLimit: own.dsti.value,
    dtiLimit: p.dti.value,
    validFrom: p.ltv.effectiveFrom,
    source: CNB_SOURCE_LIMITS,
  };
}
