'use client';

import { useState, useMemo } from 'react';
import { formatCZK, formatPercent } from '@/lib/format';
import { calculateAffordability, DEFAULTS } from '@/lib/calculations';
import { WidgetCard, ResultRow, SliderInput, Divider } from './shared';

interface Props {
  monthlyIncome: number;
  equity: number;
  isYoung?: boolean;
  /** Sazba ze serveru (průměr ČNB ARAD). Bez ní ilustrační DEFAULTS.rate. */
  rate?: number;
}

const WalletIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M21 12V7H5a2 2 0 010-4h14v4" />
    <path d="M3 5v14a2 2 0 002 2h16v-5" />
    <path d="M18 12a2 2 0 100 4h4v-4h-4z" />
  </svg>
);

export function AffordabilityWidget({ monthlyIncome, equity, isYoung, rate }: Props) {
  const [adjIncome, setAdjIncome] = useState(monthlyIncome);
  const [adjEquity, setAdjEquity] = useState(equity);

  const result = useMemo(
    () => calculateAffordability(adjIncome, adjEquity, isYoung, undefined, rate),
    [adjIncome, adjEquity, isYoung, rate]
  );

  return (
    <WidgetCard label="Kolik si můžete dovolit" icon={WalletIcon}>
      <SliderInput
        label="Čistý měsíční příjem"
        value={adjIncome}
        min={15000}
        max={200000}
        step={1000}
        onChange={setAdjIncome}
        formatValue={(v) => formatCZK(v)}
      />
      <SliderInput
        label="Vlastní zdroje"
        value={adjEquity}
        min={0}
        max={Math.max(equity * 3, 5000000)}
        step={50000}
        onChange={setAdjEquity}
        formatValue={(v) => formatCZK(v)}
      />

      <div className="text-[28px] font-semibold text-on-surface tracking-tight truncate">
        {formatCZK(result.maxPropertyPrice)}
      </div>
      <div className="text-[13px] text-on-surface/40 mt-1 mb-4">maximální cena nemovitosti</div>

      <div className="space-y-2">
        <ResultRow label="Maximální úvěr" value={formatCZK(result.maxLoan)} />
        <ResultRow label="Vlastní zdroje" value={formatCZK(adjEquity)} />
        <ResultRow label="Měsíční splátka" value={formatCZK(result.monthlyPayment)} />
      </div>
      <p className="mt-3 text-[11px] text-on-surface/50">
        Orientačně při sazbě {formatPercent(rate ?? DEFAULTS.rate, 2)}{rate ? ' (průměr trhu podle ČNB)' : ' (ilustrační)'} a 30 letech.
        Počítá se závazným limitem LTV a orientačními hranicemi splátky 45 % příjmu a dluhu 8,5× ročního příjmu
        — regulatorní limity ČNB pro DSTI a DTI jsou deaktivované. Kolik půjčí banka, určí její posouzení.
      </p>
    </WidgetCard>
  );
}
