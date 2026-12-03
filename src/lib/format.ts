export function formatCZK(num: number): string {
  return num.toLocaleString('cs-CZ') + '\u00a0Kč';
}

export function formatPercent(num: number, decimals = 1): string {
  return (num * 100).toFixed(decimals).replace('.', ',') + '\u00a0%';
}

export function formatNumber(num: number): string {
  return num.toLocaleString('cs-CZ');
}

/**
 * Referenční období dat ČNB ARAD: „2026-07-31" → „červenec 2026".
 * ARAD zveřejňuje měsíční průměry s odstupem — nikdy nevydávat den stažení
 * za datum sazby.
 */
export function formatReferencePeriod(isoDate: string): string {
  const d = new Date(`${isoDate}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return isoDate;
  return d.toLocaleDateString('cs-CZ', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}
