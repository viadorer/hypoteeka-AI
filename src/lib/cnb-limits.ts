/**
 * Limity ČNB pro úvěry na bydlení — jediný zdroj pravdy pro kalkulačku,
 * nástroje Huga, prompt i texty na webu.
 *
 * Ověřeno na cnb.cz 3. 12. 2026:
 * - Opatření obecné povahy I/2021 ve znění změn z 1. 6. 2023 a 29. 11. 2023:
 *   LTV 80 %, pro žadatele mladší 36 let 90 % (úvěr na vlastní bydlení),
 *   s 5% objemovou výjimkou dle § 45a odst. 1 z. č. 6/1993 Sb.
 *   https://www.cnb.cz/cs/financni-stabilita/makroobezretnostni-politika/stanoveni-horni-hranice-uverovych-ukazatelu/
 * - DSTI deaktivováno od 1. 7. 2023, DTI deaktivováno od 1. 1. 2024.
 * - Tisková zpráva ČNB z 27. 11. 2025 (úřední sdělení, Věstník ČNB 2025/17):
 *   od 1. 4. 2026 doporučení pro investiční hypotéky LTV 70 % a DTI 7.
 *   Investiční = třetí a další obytná nemovitost nebo nemovitost k pronájmu.
 *   https://www.cnb.cz/cs/cnb-news/tiskove-zpravy/CNB-doporucuje-prisnejsi-limity-pro-investicni-hypoteky.-Kapitalove-rezervy-se-nemeni/
 *
 * Deaktivované limity tu zůstávají jen jako ORIENTAČNÍ hranice (poslední
 * hodnota, kterou ČNB měla nastavenou) — nikdy je nevydávat za platný limit.
 */

export type LimitStatus = 'binding' | 'recommendation' | 'inactive';

export interface CnbLimit {
  /** Hodnota: u LTV a DSTI podíl (0.8 = 80 %), u DTI násobek ročního čistého příjmu. */
  value: number;
  active: boolean;
  status: LimitStatus;
  /** Od kdy platí v současném znění (active) nebo od kdy je deaktivován (inactive), ISO. */
  effectiveFrom: string;
  /** Krátký popis stavu pro UI a prompt. */
  label: string;
  sourceUrl: string;
}

export const CNB_SOURCE_LIMITS =
  'https://www.cnb.cz/cs/financni-stabilita/makroobezretnostni-politika/stanoveni-horni-hranice-uverovych-ukazatelu/';
export const CNB_SOURCE_INVESTMENT =
  'https://www.cnb.cz/cs/cnb-news/tiskove-zpravy/CNB-doporucuje-prisnejsi-limity-pro-investicni-hypoteky.-Kapitalove-rezervy-se-nemeni/';

export const YOUNG_AGE_LIMIT = 36;
/** Kdy byl stav limitů naposledy ověřen na cnb.cz. */
export const CNB_LIMITS_VERIFIED = '2026-12-03';

export const CNB_LIMITS = {
  ltv: {
    value: 0.8, active: true, status: 'binding', effectiveFrom: '2024-01-01',
    label: 'závazný limit ČNB', sourceUrl: CNB_SOURCE_LIMITS,
  },
  ltvYoung: {
    value: 0.9, active: true, status: 'binding', effectiveFrom: '2024-01-01',
    label: `závazný limit ČNB pro žadatele mladší ${YOUNG_AGE_LIMIT} let`, sourceUrl: CNB_SOURCE_LIMITS,
  },
  ltvInvestment: {
    value: 0.7, active: true, status: 'recommendation', effectiveFrom: '2026-04-01',
    label: 'doporučení ČNB pro investiční hypotéky', sourceUrl: CNB_SOURCE_INVESTMENT,
  },
  dtiInvestment: {
    value: 7, active: true, status: 'recommendation', effectiveFrom: '2026-04-01',
    label: 'doporučení ČNB pro investiční hypotéky', sourceUrl: CNB_SOURCE_INVESTMENT,
  },
  dsti: {
    value: 0.45, active: false, status: 'inactive', effectiveFrom: '2023-07-01',
    label: 'orientační hranice — limit ČNB deaktivován od 1. 7. 2023, banky si hranici určují samy',
    sourceUrl: CNB_SOURCE_LIMITS,
  },
  dti: {
    value: 8.5, active: false, status: 'inactive', effectiveFrom: '2024-01-01',
    label: 'orientační hranice — limit ČNB deaktivován od 1. 1. 2024, banky si hranici určují samy',
    sourceUrl: CNB_SOURCE_LIMITS,
  },
} as const satisfies Record<string, CnbLimit>;

export type LoanPurpose = 'own' | 'investment';

/** Hodnoty pro výpočty podle účelu úvěru. */
export function limitsFor(purpose: LoanPurpose = 'own', isYoung = false) {
  if (purpose === 'investment') {
    return {
      ltv: CNB_LIMITS.ltvInvestment,
      dsti: CNB_LIMITS.dsti,
      dti: CNB_LIMITS.dtiInvestment,
    };
  }
  return {
    ltv: isYoung ? CNB_LIMITS.ltvYoung : CNB_LIMITS.ltv,
    dsti: CNB_LIMITS.dsti,
    dti: CNB_LIMITS.dti,
  };
}

/** Text pro systémový prompt Huga. */
export function cnbLimitsPromptText(): string {
  return `LIMITY CNB PRO UVERY NA BYDLENI (overeno na cnb.cz ${CNB_LIMITS_VERIFIED}):
- LTV vlastni bydleni: max 80 %, zadatel mladsi ${YOUNG_AGE_LIMIT} let max 90 % - ZAVAZNY limit (opatreni obecne povahy).
- Investicni hypoteka (treti a dalsi obytna nemovitost, nebo nemovitost k pronajmu): od 1. 4. 2026 DOPORUCENI CNB LTV max 70 % a DTI max 7.
- DSTI: regulatorni limit CNB je DEAKTIVOVAN od 1. 7. 2023. 45 % pouzivame jen jako orientacni hranici; banky si ji urcuji samy.
- DTI (vlastni bydleni): regulatorni limit CNB je DEAKTIVOVAN od 1. 1. 2024. 8,5nasobek pouzivame jen jako orientacni hranici.
PRAVIDLA: Nikdy netvrd, ze DSTI nebo DTI u vlastniho bydleni je limit CNB. Netvrd, ze klient "splnuje vsechny limity CNB" - jediny zavazny je LTV. O schvaleni rozhoduje banka.`;
}
