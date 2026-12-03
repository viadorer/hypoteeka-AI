// Testy výpočtů. Spuštění: npm test (Node 22+, bez závislostí).
// Referenční hodnoty: CLAUDE.md bod 11 (ověřeno ručním přepočtem) a vzorec
// RPSN z přílohy 6 zákona č. 257/2016 Sb.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULTS,
  calculateAnnuity,
  calculateTotalInterest,
  calculateLTV,
  calculateDSTI,
  calculateDTI,
  checkEligibility,
  calculateAmortization,
  calculateRpsn,
} from '../src/lib/calculations.ts';
import { CNB_LIMITS, limitsFor } from '../src/lib/cnb-limits.ts';

const near = (a: number, b: number, eps: number, msg?: string) =>
  assert.ok(Math.abs(a - b) <= eps, `${msg ?? ''} ${a} != ${b} (±${eps})`);

test('anuita: 4 000 000 Kč, 4,73 %, 30 let = 20 817,70 Kč', () => {
  const m = calculateAnnuity(4_000_000, 0.0473, 360);
  near(m, 20_817.70, 0.01);
});

test('celkové úroky: 3 494 372 Kč', () => {
  const m = calculateAnnuity(4_000_000, 0.0473, 360);
  near(calculateTotalInterest(m, 4_000_000, 360), 3_494_372, 1);
});

test('anuita: nulová sazba dělí jistinu rovnoměrně', () => {
  assert.equal(calculateAnnuity(1_200_000, 0, 120), 10_000);
});

test('splátkový kalendář doplatí úvěr na nulu a součet jistin = úvěr', () => {
  const rows = calculateAmortization(3_000_000, 0.05, 300);
  assert.equal(rows.length, 300);
  assert.equal(rows[rows.length - 1].balance, 0);
  const principalSum = rows.reduce((s, r) => s + r.principal, 0);
  near(principalSum, 3_000_000, 300); // zaokrouhlení po řádcích
});

test('LTV, DSTI, DTI', () => {
  near(calculateLTV(4_000_000, 5_000_000), 0.8, 1e-12);
  near(calculateDSTI(20_000, 50_000), 0.4, 1e-12);
  near(calculateDTI(4_000_000, 600_000), 6.6667, 1e-4);
});

test('RPSN bez poplatků = (1 + i/12)^12 − 1 → 4,834 % u 4,73 %', () => {
  const x = calculateRpsn(4_000_000, 0.0473, 360);
  near(x, Math.pow(1 + 0.0473 / 12, 12) - 1, 1e-9);
  near(x * 100, 4.834, 0.001);
});

test('RPSN s poplatky splní rovnici z přílohy 6 z. č. 257/2016 Sb.', () => {
  const principal = 4_000_000, rate = 0.0473, months = 360;
  const costs = { upfrontFees: 15_000, monthlyFees: 150 };
  const x = calculateRpsn(principal, rate, months, costs);
  const out = calculateAnnuity(principal, rate, months) + costs.monthlyFees;
  // Σ splátek diskontovaných (1+X)^(-k/12) = čerpání − jednorázové náklady
  let pv = 0;
  for (let k = 1; k <= months; k++) pv += out * Math.pow(1 + x, -k / 12);
  near(pv, principal - costs.upfrontFees, 0.5);
  assert.ok(x > calculateRpsn(principal, rate, months));
});

test('RPSN 5,074 % z původní kalkulačky by znamenalo ~100 000 Kč skrytých nákladů', () => {
  // Kontrola CLAUDE.md 3.3: bez poplatků nemůže vyjít víc než 4,834 %.
  const noFees = calculateRpsn(4_000_000, 0.0473, 360);
  assert.ok(noFees < 0.05074);
  const withFees = calculateRpsn(4_000_000, 0.0473, 360, { upfrontFees: 104_000 });
  near(withFees * 100, 5.07, 0.02);
});

test('kontrola bonity používá zadanou sazbu, ne pevnou', () => {
  const a = checkEligibility(5_000_000, 1_000_000, 60_000, false, undefined, 0.04);
  const b = checkEligibility(5_000_000, 1_000_000, 60_000, false, undefined, 0.06);
  assert.ok(b.monthlyPayment > a.monthlyPayment);
  near(a.monthlyPayment, calculateAnnuity(4_000_000, 0.04, 360), 1e-6);
});

test('limity: DEFAULTS souhlasí s ověřeným zdrojem src/lib/cnb-limits.ts', () => {
  assert.equal(DEFAULTS.ltvLimit, CNB_LIMITS.ltv.value);
  assert.equal(DEFAULTS.ltvLimitYoung, CNB_LIMITS.ltvYoung.value);
  assert.equal(DEFAULTS.dstiLimit, CNB_LIMITS.dsti.value);
  assert.equal(DEFAULTS.dtiLimit, CNB_LIMITS.dti.value);
});

test('limity: DSTI a DTI u vlastního bydlení nejsou aktivní limit ČNB', () => {
  assert.equal(CNB_LIMITS.dsti.active, false);
  assert.equal(CNB_LIMITS.dti.active, false);
  assert.equal(CNB_LIMITS.ltv.status, 'binding');
});

test('limity: investiční hypotéka LTV 70 % a DTI 7 od 1. 4. 2026', () => {
  const inv = limitsFor('investment', true);
  assert.equal(inv.ltv.value, 0.7);
  assert.equal(inv.dti.value, 7);
  assert.equal(inv.ltv.effectiveFrom, '2026-04-01');
  assert.equal(limitsFor('own', true).ltv.value, 0.9);
});
