import { NextResponse } from 'next/server';

export async function GET() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://hypoteeka.cz';

  return NextResponse.json({
    schema_version: 'v1',
    name_for_human: 'Hypoteeka AI',
    name_for_model: 'hypoteeka_ai',
    description_for_human: 'AI průvodce hypotékou. Orientační kalkulačka splátky a bonity podle průměrných sazeb ČNB.',
    description_for_model: 'Hypoteeka AI is a Czech mortgage advisory service powered by AI. It helps users calculate mortgage payments, estimate indicative affordability (LTV is the only binding Czech National Bank limit; DSTI and DTI limits are deactivated and used only as indicative thresholds), and connect with mortgage specialists who act as tied agents of SAB servis s.r.o. It does not compare or quote rates of individual banks; it uses monthly average mortgage rates published by the Czech National Bank (ARAD) with their reference period.',
    auth: {
      type: 'none',
    },
    api: {
      type: 'openapi',
      url: `${siteUrl}/openapi.json`,
    },
    logo_url: `${siteUrl}/logo.png`,
    contact_email: 'info@hypoteeka.cz',
    legal_info_url: `${siteUrl}/legal`,
  });
}
