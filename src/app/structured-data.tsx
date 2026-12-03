import { getTenantConfig, getDefaultTenantId } from '@/lib/tenant/config';

export function StructuredData() {
  const tenant = getTenantConfig(getDefaultTenantId());
  const isValuation = tenant.features.primaryFlow === 'valuation';
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || `https://${tenant.domain}`;

  const organization = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: tenant.name,
    url: siteUrl,
    logo: `${siteUrl}${tenant.branding.logoUrl ?? '/logo.png'}`,
    description: isValuation
      ? 'Orientační odhad tržní ceny nemovitosti zdarma. Odhad bytu, domu i pozemku na základě reálných dat z trhu.'
      : 'Hypoteční kalkulačka a AI průvodce. Orientační splátka a bonita podle průměrných sazeb ČNB, předání hypotečnímu specialistovi (vázaný zástupce SAB servis s.r.o.).',
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      availableLanguage: 'Czech',
    },
  };

  const webApplication = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: tenant.branding.title,
    url: siteUrl,
    applicationCategory: isValuation ? 'BusinessApplication' : 'FinanceApplication',
    operatingSystem: 'Web',
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'CZK',
    },
    description: isValuation
      ? 'AI asistent pro orientační odhad ceny nemovitosti. Zjistěte tržní cenu nebo výši nájmu bytu, domu či pozemku -- zdarma a nezávazně.'
      : 'AI průvodce Hugo spočítá orientační splátku a bonitu podle průměrných sazeb ČNB a na přání vás spojí s hypotečním specialistou.',
    featureList: isValuation
      ? [
          'Orientační odhad prodejní ceny nemovitosti',
          'Odhad výše nájmu',
          'Srovnání s cenami v okolí',
          'Odhad bytu, domu i pozemku',
          'Orientační výpočet hypotéky',
          'Bezplatná konzultace se specialistou',
        ]
      : [
          'Kalkulačka hypoteční splátky',
          'Orientační bonita a dosažitelnost',
          'Průměrné sazby hypoték podle ČNB ARAD',
          'Analýza nájem vs. vlastní bydlení',
          'Investiční kalkulačka nemovitostí',
          'Bezplatná konzultace se specialistou',
        ],
    inLanguage: 'cs',
  };

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: isValuation
      ? [
          {
            '@type': 'Question',
            name: 'Jak funguje orientační odhad nemovitosti?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Odhad.online porovná parametry vaší nemovitosti (typ, plocha, stav, lokalita) se srovnatelnými prodejemi a pronájmy v okolí a vypočítá orientační tržní cenu. Odhad je zdarma a nezávazný.',
            },
          },
          {
            '@type': 'Question',
            name: 'Jaký je rozdíl mezi orientačním odhadem a znaleckým posudkem?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Orientační odhad je rychlý a zdarma, založený na statistickém srovnání. Znalecký posudek zpracovává certifikovaný soudní znalec, je právně závazný a stojí cca 3 000-8 000 Kč.',
            },
          },
          {
            '@type': 'Question',
            name: 'Co ovlivňuje cenu nemovitosti?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Hlavní faktory: lokalita, velikost (užitná plocha), stav nemovitosti, typ (byt/dům/pozemek), dispozice, konstrukce, energetická náročnost a aktuální tržní podmínky.',
            },
          },
          {
            '@type': 'Question',
            name: 'Umíte odhadnout i výši nájmu?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Ano, odhad.online umí odhadnout jak prodejní cenu, tak měsíční nájem. Poměr nájmu k ceně (rental yield) se v ČR typicky pohybuje kolem 3-5 % ročně.',
            },
          },
        ]
      : [
          {
            '@type': 'Question',
            name: 'Co je LTV u hypotéky?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'LTV (Loan-to-Value) je poměr výše úvěru k hodnotě nemovitosti. Závazný limit ČNB pro úvěr na vlastní bydlení je LTV 80 % (90 % pro žadatele mladší 36 let). U investičních hypoték ČNB od 1. 4. 2026 doporučuje nejvýše 70 %.',
            },
          },
          {
            '@type': 'Question',
            name: 'Co je DSTI?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'DSTI (Debt Service-to-Income) je poměr měsíční splátky všech úvěrů k čistému měsíčnímu příjmu. Regulatorní limit ČNB pro DSTI je od 1. 7. 2023 deaktivován; hranici si dnes určují banky samy.',
            },
          },
          {
            '@type': 'Question',
            name: 'Jak dlouho trvá schválení hypotéky?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Záleží na bance a na tom, jak rychle doložíte podklady. Konkrétní lhůtu sdělí banka při podání žádosti.',
            },
          },
          {
            '@type': 'Question',
            name: 'Kolik vlastních zdrojů potřebuji na hypotéku?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'U vlastního bydlení zpravidla alespoň 20 % hodnoty nemovitosti (limit LTV 80 %), u žadatelů mladších 36 let 10 % (LTV 90 %). Hodnotu určuje odhad banky, ne kupní cena.',
            },
          },
          {
            '@type': 'Question',
            name: 'Co je fixace hypotéky?',
            acceptedAnswer: {
              '@type': 'Answer',
              text: 'Fixace je období, po které je garantovaná úroková sazba. Délku nabízí každá banka jinak. Ke konci fixace lze úvěr bez poplatku splatit nebo refinancovat u jiné banky (zákon č. 257/2016 Sb.).',
            },
          },
        ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(organization) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webApplication) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqPage) }}
      />
    </>
  );
}
