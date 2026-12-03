// Hypoteeka AI - Calculation Engine
// Čistá matematika bez importů (testy: tests/*.test.ts).
// Sazba: server používá getDynamicDefaultRate() (průměr ČNB ARAD).
// Limity: zdroj pravdy je src/lib/cnb-limits.ts — hodnoty níže s ním musí
// souhlasit (hlídá test). DSTI a DTI jsou jen orientační hranice, regulatorní
// limity ČNB jsou deaktivované.

export const DEFAULTS = {
  /** Ilustrační sazba, když nejsou data ČNB — nikdy ji nevydávat za tržní. */
  rate: 0.05,
  months: 360,
  years: 30,
  ltvLimit: 0.80,
  ltvLimitYoung: 0.90,
  dstiLimit: 0.45,
  dtiLimit: 8.5,
};

export function calculateAnnuity(principal: number, rateAnnual = DEFAULTS.rate, months = DEFAULTS.months): number {
  const r = rateAnnual / 12;
  if (r === 0) return principal / months;
  return principal * (r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
}

export function calculateLTV(loanAmount: number, propertyPrice: number): number {
  return loanAmount / propertyPrice;
}

export function calculateDSTI(monthlyPayment: number, monthlyIncome: number): number {
  return monthlyPayment / monthlyIncome;
}

export function calculateDTI(loanAmount: number, annualIncome: number): number {
  return loanAmount / annualIncome;
}

export function calculateTotalPaid(monthlyPayment: number, months = DEFAULTS.months): number {
  return monthlyPayment * months;
}

export function calculateTotalInterest(monthlyPayment: number, principal: number, months = DEFAULTS.months): number {
  return (monthlyPayment * months) - principal;
}

export interface AmortizationRow {
  month: number;
  payment: number;
  principal: number;
  interest: number;
  balance: number;
}

export function calculateAmortization(
  loanAmount: number,
  rateAnnual = DEFAULTS.rate,
  months = DEFAULTS.months
): AmortizationRow[] {
  const r = rateAnnual / 12;
  const payment = calculateAnnuity(loanAmount, rateAnnual, months);
  const rows: AmortizationRow[] = [];
  let balance = loanAmount;

  for (let i = 1; i <= months; i++) {
    const interest = balance * r;
    const principal = payment - interest;
    balance -= principal;
    rows.push({
      month: i,
      payment: Math.round(payment),
      principal: Math.round(principal),
      interest: Math.round(interest),
      balance: Math.max(0, Math.round(balance)),
    });
  }
  return rows;
}

export interface EligibilityResult {
  ltvValue: number;
  ltvLimit: number;
  ltvOk: boolean;
  dstiValue: number;
  dstiLimit: number;
  dstiOk: boolean;
  dtiValue: number;
  dtiLimit: number;
  dtiOk: boolean;
  allOk: boolean;
  monthlyPayment: number;
  loanAmount: number;
  reasons: string[];
}

export interface CnbLimitsOverride {
  ltvLimit?: number;
  ltvLimitYoung?: number;
  dstiLimit?: number;
  dtiLimit?: number;
}

export function checkEligibility(
  propertyPrice: number,
  equity: number,
  monthlyIncome: number,
  isYoung = false,
  limits?: CnbLimitsOverride,
  rateAnnual = DEFAULTS.rate,
  months = DEFAULTS.months
): EligibilityResult {
  const loanAmount = propertyPrice - equity;
  const monthlyPayment = calculateAnnuity(loanAmount, rateAnnual, months);
  const ltvValue = calculateLTV(loanAmount, propertyPrice);
  const ltvLimit = isYoung
    ? (limits?.ltvLimitYoung ?? DEFAULTS.ltvLimitYoung)
    : (limits?.ltvLimit ?? DEFAULTS.ltvLimit);
  const dstiValue = calculateDSTI(monthlyPayment, monthlyIncome);
  const dtiValue = calculateDTI(loanAmount, monthlyIncome * 12);

  const dstiLimitVal = limits?.dstiLimit ?? DEFAULTS.dstiLimit;
  const dtiLimitVal = limits?.dtiLimit ?? DEFAULTS.dtiLimit;
  const ltvOk = ltvValue <= ltvLimit;
  const dstiOk = dstiValue <= dstiLimitVal;
  const dtiOk = dtiValue <= dtiLimitVal;

  const reasons: string[] = [];
  if (!ltvOk) reasons.push(`LTV ${(ltvValue * 100).toFixed(1)} % prekracuje limit ${(ltvLimit * 100).toFixed(0)} % - navyste vlastni zdroje`);
  if (!dstiOk) reasons.push(`DSTI ${(dstiValue * 100).toFixed(1)} % je nad orientacni hranici ${(dstiLimitVal * 100).toFixed(0)} % (limit CNB deaktivovan, banky si hranici urcuji samy) - splatka je vysoka vuci prijmu`);
  if (!dtiOk) reasons.push(`DTI ${dtiValue.toFixed(1)}x je nad hranici ${dtiLimitVal}x rocniho prijmu - celkovy dluh je vysoky vuci prijmu`);

  return {
    ltvValue, ltvLimit, ltvOk,
    dstiValue, dstiLimit: dstiLimitVal, dstiOk,
    dtiValue, dtiLimit: dtiLimitVal, dtiOk,
    allOk: ltvOk && dstiOk && dtiOk,
    monthlyPayment,
    loanAmount,
    reasons,
  };
}

export interface RentVsBuyResult {
  monthlyRent: number;
  monthlyMortgage: number;
  difference: number;
  rentIsCheaper: boolean;
  totalRentCost: number;
  totalMortgageCost: number;
  equityAfterYears: number;
  breakEvenYears: number | null;
}

export function compareRentVsBuy(
  propertyPrice: number,
  equity: number,
  monthlyRent: number,
  years = 30
): RentVsBuyResult {
  const loanAmount = propertyPrice - equity;
  const monthlyMortgage = calculateAnnuity(loanAmount);
  const totalRentCost = monthlyRent * years * 12;
  const totalMortgageCost = (monthlyMortgage * years * 12) + equity;

  // Break-even: when cumulative mortgage cost (building equity) beats rent
  let breakEvenYears: number | null = null;
  let cumulativeRent = 0;
  let cumulativeMortgage = equity;
  const amortization = calculateAmortization(loanAmount);

  for (let year = 1; year <= years; year++) {
    cumulativeRent += monthlyRent * 12;
    for (let m = (year - 1) * 12; m < year * 12 && m < amortization.length; m++) {
      cumulativeMortgage += amortization[m].payment;
    }
    const equityBuilt = propertyPrice - (amortization[Math.min(year * 12 - 1, amortization.length - 1)]?.balance ?? 0);
    if (equityBuilt >= cumulativeRent && breakEvenYears === null) {
      breakEvenYears = year;
    }
  }

  const lastRow = amortization[Math.min(years * 12 - 1, amortization.length - 1)];
  const equityAfterYears = propertyPrice - (lastRow?.balance ?? 0);

  return {
    monthlyRent,
    monthlyMortgage: Math.round(monthlyMortgage),
    difference: Math.round(monthlyMortgage - monthlyRent),
    rentIsCheaper: monthlyRent < monthlyMortgage,
    totalRentCost: Math.round(totalRentCost),
    totalMortgageCost: Math.round(totalMortgageCost),
    equityAfterYears: Math.round(equityAfterYears),
    breakEvenYears,
  };
}

export interface InvestmentResult {
  purchasePrice: number;
  monthlyRentalIncome: number;
  annualRentalIncome: number;
  monthlyMortgage: number;
  monthlyCashFlow: number;
  annualCashFlow: number;
  roi: number;
  roe: number;
  cashOnCash: number;
  capRate: number;
}

export function calculateInvestment(
  purchasePrice: number,
  equity: number,
  monthlyRentalIncome: number,
  monthlyExpenses = 0
): InvestmentResult {
  const loanAmount = purchasePrice - equity;
  const monthlyMortgage = loanAmount > 0 ? calculateAnnuity(loanAmount) : 0;
  const monthlyCashFlow = monthlyRentalIncome - monthlyMortgage - monthlyExpenses;
  const annualRentalIncome = monthlyRentalIncome * 12;
  const annualExpenses = monthlyExpenses * 12;
  const annualCashFlow = monthlyCashFlow * 12;

  const noi = annualRentalIncome - annualExpenses;
  const capRate = noi / purchasePrice;
  const roi = noi / purchasePrice;
  const roe = equity > 0 ? annualCashFlow / equity : 0;
  const cashOnCash = equity > 0 ? annualCashFlow / equity : 0;

  return {
    purchasePrice,
    monthlyRentalIncome,
    annualRentalIncome,
    monthlyMortgage: Math.round(monthlyMortgage),
    monthlyCashFlow: Math.round(monthlyCashFlow),
    annualCashFlow: Math.round(annualCashFlow),
    roi,
    roe,
    cashOnCash,
    capRate,
  };
}

export interface AffordabilityResult {
  maxLoan: number;
  maxPropertyPrice: number;
  monthlyPayment: number;
}

export function calculateAffordability(
  monthlyIncome: number,
  equity: number,
  isYoung = false,
  limits?: CnbLimitsOverride,
  rateOverride?: number
): AffordabilityResult {
  const dstiLimitVal = limits?.dstiLimit ?? DEFAULTS.dstiLimit;
  const dtiLimitVal = limits?.dtiLimit ?? DEFAULTS.dtiLimit;
  const rateVal = rateOverride ?? DEFAULTS.rate;

  // Max payment based on DSTI
  const maxPayment = monthlyIncome * dstiLimitVal;

  // Max loan based on DTI
  const maxLoanDTI = monthlyIncome * 12 * dtiLimitVal;

  // Max loan based on DSTI (reverse annuity)
  const r = rateVal / 12;
  const n = DEFAULTS.months;
  const maxLoanDSTI = maxPayment * (Math.pow(1 + r, n) - 1) / (r * Math.pow(1 + r, n));

  const maxLoan = Math.min(maxLoanDTI, maxLoanDSTI);

  // Max property price based on LTV
  const ltvLimit = isYoung
    ? (limits?.ltvLimitYoung ?? DEFAULTS.ltvLimitYoung)
    : (limits?.ltvLimit ?? DEFAULTS.ltvLimit);
  const maxPropertyFromLTV = (equity + maxLoan) > 0 ? equity / (1 - ltvLimit) : 0;
  const maxPropertyFromLoan = equity + maxLoan;
  const maxPropertyPrice = Math.min(maxPropertyFromLTV, maxPropertyFromLoan);

  const actualLoan = maxPropertyPrice - equity;
  const monthlyPayment = calculateAnnuity(actualLoan, rateVal);

  return {
    maxLoan: Math.round(actualLoan),
    maxPropertyPrice: Math.round(maxPropertyPrice),
    monthlyPayment: Math.round(monthlyPayment),
  };
}

export interface RefinanceResult {
  currentPayment: number;
  newPayment: number;
  monthlySaving: number;
  totalSaving: number;
  remainingMonths: number;
}

export function calculateRefinance(
  remainingBalance: number,
  currentRate: number,
  newRate: number,
  remainingYears: number
): RefinanceResult {
  const remainingMonths = remainingYears * 12;
  const currentPayment = calculateAnnuity(remainingBalance, currentRate, remainingMonths);
  const newPayment = calculateAnnuity(remainingBalance, newRate, remainingMonths);
  const monthlySaving = currentPayment - newPayment;
  const totalSaving = monthlySaving * remainingMonths;

  return {
    currentPayment: Math.round(currentPayment),
    newPayment: Math.round(newPayment),
    monthlySaving: Math.round(monthlySaving),
    totalSaving: Math.round(totalSaving),
    remainingMonths,
  };
}

export interface StressScenario {
  rateChange: number;
  newRate: number;
  monthlyPayment: number;
  difference: number;
  totalCost: number;
}

export interface StressTestResult {
  baseRate: number;
  basePayment: number;
  baseTotalCost: number;
  scenarios: StressScenario[];
  loanAmount: number;
  years: number;
}

export function calculateStressTest(
  loanAmount: number,
  baseRate: number,
  years: number,
  increments = [0.01, 0.02, 0.03]
): StressTestResult {
  const months = years * 12;
  const basePayment = calculateAnnuity(loanAmount, baseRate, months);
  const baseTotalCost = basePayment * months;

  const scenarios: StressScenario[] = increments.map(inc => {
    const newRate = baseRate + inc;
    const payment = calculateAnnuity(loanAmount, newRate, months);
    return {
      rateChange: inc,
      newRate,
      monthlyPayment: Math.round(payment),
      difference: Math.round(payment - basePayment),
      totalCost: Math.round(payment * months),
    };
  });

  return {
    baseRate,
    basePayment: Math.round(basePayment),
    baseTotalCost: Math.round(baseTotalCost),
    scenarios,
    loanAmount,
    years,
  };
}

export interface AmortizationMilestone {
  label: string;
  month: number;
  year: number;
  balance: number;
}

export function getAmortizationMilestones(
  loanAmount: number,
  rateAnnual: number,
  months: number
): { milestones: AmortizationMilestone[]; totalPaid: number; totalInterest: number } {
  const payment = calculateAnnuity(loanAmount, rateAnnual, months);
  const totalPaid = Math.round(payment * months);
  const totalInterest = totalPaid - loanAmount;

  const r = rateAnnual / 12;
  let balance = loanAmount;
  const half = loanAmount / 2;
  let halfMonth = 0;
  let quarterMonth = 0;

  for (let i = 1; i <= months; i++) {
    const interest = balance * r;
    const principal = payment - interest;
    balance -= principal;
    if (!halfMonth && balance <= half) halfMonth = i;
    if (!quarterMonth && balance <= loanAmount * 0.25) quarterMonth = i;
  }

  const milestones: AmortizationMilestone[] = [];
  if (halfMonth) {
    milestones.push({
      label: 'Polovina splacena',
      month: halfMonth,
      year: Math.ceil(halfMonth / 12),
      balance: Math.round(half),
    });
  }
  if (quarterMonth) {
    milestones.push({
      label: '75 % splaceno',
      month: quarterMonth,
      year: Math.ceil(quarterMonth / 12),
      balance: Math.round(loanAmount * 0.25),
    });
  }
  milestones.push({
    label: 'Doplaceno',
    month: months,
    year: Math.ceil(months / 12),
    balance: 0,
  });

  return { milestones, totalPaid, totalInterest };
}


// ============================================================
// RPSN podle přílohy 6 zákona č. 257/2016 Sb.
// ============================================================
// RPSN je roční sazba X, při které se současná hodnota čerpání rovná
// současné hodnotě splátek a nákladů: Σ C_k (1+X)^(-t_k) = Σ D_l (1+X)^(-s_l),
// čas v letech od prvního čerpání (měsíc = 1/12 roku). Bez poplatků vychází
// RPSN = (1 + i/12)^12 − 1. Číslo smí jít ven jen spolu s rozpadem nákladů,
// které do něj vstoupily (CLAUDE.md 3.3) — odhad bez poplatků není RPSN nabídky.

export interface RpsnCosts {
  /** Jednorázové náklady při čerpání (poplatek za poskytnutí, odhad…), Kč. */
  upfrontFees?: number;
  /** Pravidelné měsíční náklady spojené s úvěrem (vedení účtu, povinné pojištění), Kč. */
  monthlyFees?: number;
}

export function calculateRpsn(
  principal: number,
  rateAnnual: number,
  months: number,
  costs: RpsnCosts = {}
): number {
  const payment = calculateAnnuity(principal, rateAnnual, months);
  const monthlyOut = payment + (costs.monthlyFees ?? 0);
  // Klient fakticky dostane jistinu ponížené o jednorázové náklady.
  const netDrawdown = principal - (costs.upfrontFees ?? 0);

  // Měsíční sazba j: Σ monthlyOut/(1+j)^k = netDrawdown; X = (1+j)^12 − 1.
  const pv = (j: number) => (j === 0 ? monthlyOut * months : monthlyOut * (1 - Math.pow(1 + j, -months)) / j);
  let lo = 0;
  let hi = 1; // 1 = 100 % měsíčně, bezpečná horní mez
  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (pv(mid) > netDrawdown) lo = mid; else hi = mid;
  }
  const j = (lo + hi) / 2;
  return Math.pow(1 + j, 12) - 1;
}
