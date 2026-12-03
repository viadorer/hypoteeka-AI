'use client';

import { formatPercent } from '@/lib/format';
import { checkEligibility, DEFAULTS } from '@/lib/calculations';
import { limitsFor } from '@/lib/cnb-limits';
import { WidgetCard, StatusDot, ResultRow, CtaButton } from './shared';

interface Props {
  propertyPrice: number;
  equity: number;
  monthlyIncome: number;
  isYoung?: boolean;
  isInvestment?: boolean;
  /** Sazba ze serveru (průměr ČNB ARAD). */
  rate?: number;
}

const ShieldIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

export function EligibilityWidget({ propertyPrice, equity, monthlyIncome, isYoung, isInvestment, rate }: Props) {
  // Stejné limity jako server (src/lib/cnb-limits.ts): LTV je závazný limit,
  // u investiční hypotéky doporučení ČNB; DSTI/DTI u vlastního bydlení jen
  // orientační hranice.
  const l = limitsFor(isInvestment ? 'investment' : 'own', !!isYoung);
  const result = checkEligibility(propertyPrice, equity, monthlyIncome, isYoung, {
    ltvLimit: l.ltv.value, ltvLimitYoung: l.ltv.value, dstiLimit: l.dsti.value, dtiLimit: l.dti.value,
  }, rate ?? DEFAULTS.rate);

  return (
    <WidgetCard label="Orientační bonita" icon={ShieldIcon}>
      <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-medium mb-4 ${
        result.allOk
          ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
          : 'bg-amber-50 border border-amber-200 text-amber-700'
      }`}>
        <StatusDot ok={result.allOk} />
        {result.allOk ? 'Orientačně v pásmu' : 'Některé ukazatele jsou mimo pásmo'}
      </div>

      <div className="space-y-2.5">
        <ResultRow
          label="LTV"
          value={`${formatPercent(result.ltvValue)} ${result.ltvOk ? 'OK' : 'X'}`}
          valueColor={result.ltvOk ? 'text-emerald-600' : 'text-red-600'}
        />
        <ResultRow
          label="DSTI"
          value={`${formatPercent(result.dstiValue)} ${result.dstiOk ? 'OK' : 'X'}`}
          valueColor={result.dstiOk ? 'text-emerald-600' : 'text-red-600'}
        />
        <ResultRow
          label="DTI"
          value={`${result.dtiValue.toFixed(1).replace('.', ',')}x ${result.dtiOk ? 'OK' : 'X'}`}
          valueColor={result.dtiOk ? 'text-emerald-600' : 'text-red-600'}
        />
      </div>

      <div className="mt-3 pt-3 border-t border-outline-variant/30 text-[11px] text-on-surface/50 space-y-1">
        <p>LTV: {isInvestment ? 'doporučení ČNB pro investiční hypotéky' : 'závazný limit ČNB'} {formatPercent(result.ltvLimit, 0)}.</p>
        <p>DSTI do {formatPercent(result.dstiLimit, 0)}: orientační hranice, limit ČNB deaktivován od 1. 7. 2023.</p>
        <p>DTI do {String(result.dtiLimit).replace('.', ',')}×: {isInvestment ? 'doporučení ČNB pro investiční hypotéky' : 'orientační hranice, limit ČNB deaktivován od 1. 1. 2024'}.</p>
        <p>Splátka při sazbě {formatPercent(rate ?? DEFAULTS.rate, 2)}{rate ? ' (průměr trhu podle ČNB)' : ' (ilustrační)'}, 30 let. O úvěru rozhoduje banka.</p>
      </div>

      {!result.allOk && result.reasons.length > 0 && (
        <div className="mt-3 pt-3 border-t border-outline-variant/30 text-[11px] text-on-surface/60 space-y-1">
          {result.reasons.map((r, i) => (
            <p key={i}>{r}</p>
          ))}
        </div>
      )}

      {result.allOk && (
        <CtaButton href="https://prescoring.com">
          Získat certifikát pro banku
        </CtaButton>
      )}
    </WidgetCard>
  );
}
