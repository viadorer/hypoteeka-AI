import { getMarketRates } from '@/lib/data/rates';

export const dynamic = 'force-dynamic';

// Jen veřejná data ČNB ARAD. „ourRates" (repo + ručně zadané spready
// z bank_spreads) odstraněno — vymyšlené sazby bez zdroje (CLAUDE.md 3.1).
export async function GET() {
  const rates = await getMarketRates();

  return Response.json({
    /** Den stažení z ARAD — NE datum, ke kterému sazby platí. */
    date: rates.lastUpdated,
    source: rates.source,
    sourceUrl: 'https://www.cnb.cz/aradb/',
    cnb: {
      repo: rates.cnbRepo,
    },
    mortgage: {
      /** Konec referenčního měsíce průměrných sazeb (ISO) nebo null. */
      period: rates.mortgageRatePeriod,
      avgRate: rates.mortgageAvgRate,
      rateFix1y: rates.mortgageRateFix1y,
      rateFix5y: rates.mortgageRateFix5y,
      rateFix10y: rates.mortgageRateFix10y,
      rateFix10yPlus: rates.mortgageRateFix10yPlus,
      rpsn: rates.mortgageRpsn,
      volumeTotal: rates.mortgageVolumeTotal,
      volumeFix5y: rates.mortgageVolumeFix5y,
    },
  });
}
