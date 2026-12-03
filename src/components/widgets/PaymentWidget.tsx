'use client';

import { useState, useMemo } from 'react';
import { formatCZK, formatPercent, formatReferencePeriod } from '@/lib/format';
import { calculateAnnuity, calculateTotalInterest, DEFAULTS } from '@/lib/calculations';
import { WidgetCard, ResultRow, SliderInput, Divider } from './shared';

/**
 * Odkud sazba pochází. Konkrétní sazbu klienta neznáme — ukazujeme jen průměr
 * trhu podle ČNB ARAD a citlivost splátky na změnu sazby. Nikdy „nejnižší /
 * nejvyšší sazbu na trhu" ani úsporu: řady ARAD pro jiné fixace to nejsou.
 */
export interface RateBasis {
  source: 'cnb-arad';
  /** Délka fixace, pro kterou průměr platí, např. „1–5 let". */
  fixation: string;
  /** ISO konec referenčního měsíce („2026-07-31"), null když ho nemáme uložený. */
  period: string | null;
}

interface Props {
  propertyPrice: number;
  equity: number;
  rate?: number;
  rateBasis?: RateBasis | null;
  years?: number;
  /** Konverzace uložené před změnou nesou tři scénáře — použije se z nich jen průměr. */
  scenarios?: { avg?: { rate: number } };
}

/** ±0,5 p. b. — ilustrace citlivosti, ne rozpětí nabídek bank. */
const SENSITIVITY = 0.005;

/** Orientační výpočet: na desítky korun, jinak jde o falešnou přesnost. */
const roundTens = (n: number) => Math.round(n / 10) * 10;

const HomeIcon = (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

export function PaymentWidget({ propertyPrice, equity, rate, rateBasis, years, scenarios }: Props) {
  const [adjYears, setAdjYears] = useState(years ?? DEFAULTS.years);
  const [adjEquity, setAdjEquity] = useState(equity);

  const baseRate = rate ?? scenarios?.avg?.rate ?? DEFAULTS.rate;
  const loanAmount = propertyPrice - adjEquity;

  const computed = useMemo(() => {
    const months = adjYears * 12;
    const monthlyAt = (r: number) => calculateAnnuity(loanAmount, r, months);
    const monthly = monthlyAt(baseRate);
    const lowerRate = Math.max(baseRate - SENSITIVITY, 0.001);
    const higherRate = baseRate + SENSITIVITY;
    return {
      monthly,
      totalInterest: calculateTotalInterest(monthly, loanAmount, months),
      lower: { rate: lowerRate, monthly: monthlyAt(lowerRate) },
      higher: { rate: higherRate, monthly: monthlyAt(higherRate) },
    };
  }, [loanAmount, adjYears, baseRate]);

  const equityMax = propertyPrice * 0.9;
  const equityStep = propertyPrice > 5000000 ? 100000 : propertyPrice > 1000000 ? 50000 : 10000;

  const sourceText = rateBasis
    ? `Fixace ${rateBasis.fixation} · ČNB ARAD, ${
        rateBasis.period
          ? `průměr za ${formatReferencePeriod(rateBasis.period)}`
          : 'poslední dostupný měsíční průměr'
      }`
    : 'Orientační sazba pro ilustraci výpočtu';

  return (
    <WidgetCard label="Splátka hypotéky" icon={HomeIcon}>
      <SliderInput
        label="Vlastní zdroje"
        value={adjEquity}
        min={0}
        max={equityMax}
        step={equityStep}
        onChange={setAdjEquity}
        formatValue={(v) => formatCZK(v)}
      />
      <SliderInput
        label="Splatnost"
        value={adjYears}
        min={5}
        max={30}
        step={1}
        onChange={setAdjYears}
        suffix=" let"
      />

      <div className="text-sm text-on-surface/60 mb-3">
        Úvěr {formatCZK(loanAmount)} na {adjYears} let
      </div>

      <div className="bg-surface-container-low border border-outline-variant/30 rounded-xl p-3 text-center">
        <p className="text-[11px] text-on-surface/60">
          {rateBasis ? 'Při průměrné sazbě trhu' : 'Při sazbě'} {formatPercent(baseRate, 2)}
        </p>
        <p className="text-2xl font-semibold text-on-surface mt-1 tabular-nums">
          ≈ {formatCZK(roundTens(computed.monthly))}
        </p>
        <p className="text-[10px] text-on-surface/40">/ měsíc</p>
        <p className="text-[10px] text-on-surface/50 mt-1.5">{sourceText}</p>
      </div>

      <div className="mt-3">
        <p className="text-[10px] font-medium uppercase tracking-wider text-on-surface/50 mb-1.5">
          Jak se splátkou pohne sazba
        </p>
        <SensitivityRow label="−0,5 p. b." rate={computed.lower.rate} monthly={computed.lower.monthly} base={computed.monthly} />
        <SensitivityRow label="+0,5 p. b." rate={computed.higher.rate} monthly={computed.higher.monthly} base={computed.monthly} />
      </div>

      <Divider />
      <ResultRow
        label="Celkem na úrocích"
        value={`≈ ${formatCZK(Math.round(computed.totalInterest / 10000) * 10000)}`}
      />

      <div className="mt-3 pt-3 border-t border-outline-variant/30">
        <p className="text-[11px] text-on-surface/40 leading-relaxed">
          Průměr nových hypoték za celý trh, ne nabídka banky. Vaši sazbu určí banka
          podle podílu úvěru k ceně nemovitosti, příjmu a délky fixace.
        </p>
      </div>
    </WidgetCard>
  );
}

function SensitivityRow({ label, rate, monthly, base }: {
  label: string;
  rate: number;
  monthly: number;
  base: number;
}) {
  const diff = roundTens(monthly - base);
  return (
    <div className="flex items-center justify-between gap-2 py-1 text-xs tabular-nums">
      <span className="text-on-surface/60">
        {label} <span className="text-on-surface/40">({formatPercent(rate, 2)})</span>
      </span>
      <span className="text-on-surface/80">≈ {formatCZK(roundTens(monthly))}</span>
      <span className="text-on-surface/50 w-20 text-right">
        {diff > 0 ? '+' : '−'}{formatCZK(Math.abs(diff))}
      </span>
    </div>
  );
}
