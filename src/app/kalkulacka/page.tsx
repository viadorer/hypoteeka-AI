import type { Metadata } from 'next';
import { getTenantConfig, getDefaultTenantId } from '@/lib/tenant/config';
import { LegalFooter } from '@/components/layout/LegalFooter';
import { CalculatorClient } from './CalculatorClient';
import { SiteHeader } from '@/components/layout/SiteHeader';

export const metadata: Metadata = {
  title: 'Kalkulačka hypotéky | Spočítejte si splátku',
  description:
    'Bezplatná online kalkulačka hypotéky. Spočítejte si měsíční splátku, úroky a celkové náklady. Průměrné sazby hypoték podle ČNB.',
  alternates: { canonical: 'https://www.hypoteeka.cz/kalkulacka' },
};

// Jen data ČNB ARAD. Bez nich žádná „aktuální sazba" — kalkulačka pak
// počítá s ilustrační sazbou a výslovně ji tak označí.
async function fetchRates(): Promise<{ rateFix5y: number; period: string | null } | null> {
  try {
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://www.hypoteeka.cz';
    const res = await fetch(`${baseUrl}/api/rates`, { next: { revalidate: 3600 } });
    if (!res.ok) return null;
    const data = await res.json();
    const r = data.mortgage?.rateFix5y;
    return typeof r === 'number' && r > 0 ? { rateFix5y: r, period: data.mortgage?.period ?? null } : null;
  } catch {
    return null;
  }
}

export default async function CalculatorPage() {
  const tenant = getTenantConfig(getDefaultTenantId());
  const rates = await fetchRates();

  return (
    <div className="min-h-screen bg-surface">
      <SiteHeader />
      <CalculatorClient
        tenantTitle={tenant.branding.title}
        logoUrl={tenant.branding.logoUrl ?? '/logo.png'}
        initialRate={rates?.rateFix5y ?? null}
        ratePeriod={rates?.period ?? null}
      />
      <LegalFooter />
    </div>
  );
}
