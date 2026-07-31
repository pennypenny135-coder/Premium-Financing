// ============================================================
// 保費融資計算器 核心計算邏輯
// Premium Financing Calculator - Core Calculation Utilities
// ============================================================

export interface YearData {
  year: number;
  guaranteedSV: number | null;
  nonGuaranteedSV: number | null;
}

export interface InputData {
  firstYearPremium: number;
  discountedPremium: number;
  loanAmount: number;
  primeRate: number;
  primeDeduction: number;
  interestMode: 'simple' | 'compound';
  svBasis: 'discounted' | 'original';
  years: YearData[];
}

export interface YearResult {
  year: number;
  guaranteedSV: number | null;
  nonGuaranteedSV: number | null;
  annualInterest: number;
  cumulativeInterest: number;
  guaranteedPct: number | null;
  nonGuaranteedPct: number | null;
  guaranteedGainLoss: number | null;
  nonGuaranteedGainLoss: number | null;
  guaranteedNetValue: number | null;
  nonGuaranteedNetValue: number | null;
  guaranteedIRR: number | null;
  nonGuaranteedIRR: number | null;
}

export interface SummaryData {
  discountAmount: number;
  discountPct: number;
  actualRate: number;
  clientOutlay: number;
  annualInterest: number;
  maxGuaranteedIRR: number | null;
  maxNonGuaranteedIRR: number | null;
  filledYearsCount: number;
}

// ── IRR Calculation via Newton-Raphson / Bisection ──────────
/**
 * Calculate IRR given an array of cash flows.
 * cashFlows[0] is typically negative (outflow at t=0)
 * cashFlows[1..n] are subsequent period flows (positive = inflow)
 * Returns the IRR as a decimal (e.g., 0.05 = 5%), or null if not solvable.
 */
export function calculateIRR(cashFlows: number[]): number | null {
  if (!cashFlows || cashFlows.length < 2) return null;

  // Check that there's at least one positive and one negative cash flow
  const hasNeg = cashFlows.some((cf) => cf < 0);
  const hasPos = cashFlows.some((cf) => cf > 0);
  if (!hasNeg || !hasPos) return null;

  const npv = (rate: number): number => {
    return cashFlows.reduce((acc, cf, t) => acc + cf / Math.pow(1 + rate, t), 0);
  };

  const npvDerivative = (rate: number): number => {
    return cashFlows.reduce(
      (acc, cf, t) => acc - (t * cf) / Math.pow(1 + rate, t + 1),
      0
    );
  };

  // Try Newton-Raphson first
  let rate = 0.1;
  for (let i = 0; i < 1000; i++) {
    const nv = npv(rate);
    const dnv = npvDerivative(rate);
    if (Math.abs(dnv) < 1e-12) break;
    const newRate = rate - nv / dnv;
    if (Math.abs(newRate - rate) < 1e-10) {
      return Math.abs(npv(newRate)) < 1 ? newRate : null;
    }
    rate = newRate;
    if (rate < -0.9999) rate = -0.9999;
    if (rate > 100) rate = 100;
  }

  // Fallback: Bisection method
  let lo = -0.9999;
  let hi = 10.0;

  if (npv(lo) * npv(hi) > 0) {
    // Try to find a bracket
    for (let r = -0.9; r <= 10; r += 0.1) {
      if (npv(r) * npv(r + 0.1) <= 0) {
        lo = r;
        hi = r + 0.1;
        break;
      }
    }
  }

  if (npv(lo) * npv(hi) > 0) return null;

  for (let i = 0; i < 200; i++) {
    const mid = (lo + hi) / 2;
    if (Math.abs(hi - lo) < 1e-10) {
      return Math.abs(npv(mid)) < 1 ? mid : null;
    }
    if (npv(lo) * npv(mid) <= 0) {
      hi = mid;
    } else {
      lo = mid;
    }
  }

  return null;
}

// ── Cumulative Interest Calculation ─────────────────────────
/**
 * Calculate cumulative interest for a given year.
 * Simple mode:   cumInterest = annualInterest * year
 * Compound mode: cumInterest = loanAmount * ((1 + rate)^year - 1)
 */
export function calculateCumulativeInterest(
  loanAmount: number,
  actualRate: number,
  year: number,
  mode: 'simple' | 'compound'
): number {
  if (mode === 'simple') {
    return loanAmount * actualRate * year;
  } else {
    return loanAmount * (Math.pow(1 + actualRate, year) - 1);
  }
}

// ── Build IRR Cash Flows ─────────────────────────────────────
/**
 * Build the cash flow array for IRR calculation.
 *
 * Cash flow model:
 *   t=0:   -(discountedPremium - loanAmount)  [client's initial outlay, negative = outflow]
 *   t=1..year-1: -annualInterest              [annual interest payment]
 *   t=year:  surrenderValue - loanAmount - annualInterest (simple)
 *            [net receipt after repaying loan principal AND paying final year interest]
 *            OR surrenderValue - loanAmount * (1+rate)^year (compound, rolled-up balance)
 *
 * For compound mode, the final outflow includes the rolled-up balance
 * because interest is NOT paid annually — it's all settled at the end.
 */
export function buildCashFlows(
  discountedPremium: number,
  loanAmount: number,
  annualInterest: number,
  surrenderValue: number,
  year: number,
  mode: 'simple' | 'compound',
  actualRate: number
): number[] {
  const clientOutlay = discountedPremium - loanAmount;
  const flows: number[] = [];

  // t=0
  flows.push(-clientOutlay);

  if (mode === 'simple') {
    // t=1 to year-1: pay interest annually
    for (let t = 1; t < year; t++) {
      flows.push(-annualInterest);
    }
    // t=year: receive SV, repay loan principal, also pay this year's interest
    flows.push(surrenderValue - loanAmount - annualInterest);
  } else {
    // Compound mode: no annual interest payments, all settled at end
    for (let t = 1; t < year; t++) {
      flows.push(0); // no annual payment
    }
    // t=year: receive SV, repay loan + rolled compound interest
    const rolledBalance = loanAmount * Math.pow(1 + actualRate, year);
    flows.push(surrenderValue - rolledBalance);
  }

  return flows;
}

// ── Main Calculation Engine ──────────────────────────────────
export function calculate(input: InputData): {
  summary: SummaryData;
  results: YearResult[];
} {
  const {
    firstYearPremium,
    discountedPremium,
    loanAmount,
    primeRate,
    primeDeduction,
    interestMode,
    svBasis,
    years,
  } = input;

  // Derived values
  const actualRate = Math.max(0, (primeRate - primeDeduction) / 100);
  const annualInterest = loanAmount * actualRate;
  const clientOutlay = discountedPremium - loanAmount;
  const discountAmount = firstYearPremium - discountedPremium;
  const discountPct = firstYearPremium > 0 ? (discountAmount / firstYearPremium) * 100 : 0;

  const basisPremium = svBasis === 'discounted' ? discountedPremium : firstYearPremium;

  const results: YearResult[] = years
    .filter((y) => y.year >= 3 && y.year <= 15)
    .map((y) => {
      const { year, guaranteedSV, nonGuaranteedSV } = y;
      const hasSV = guaranteedSV !== null || nonGuaranteedSV !== null;

      if (!hasSV) {
        return {
          year,
          guaranteedSV: null,
          nonGuaranteedSV: null,
          annualInterest,
          cumulativeInterest: 0,
          guaranteedPct: null,
          nonGuaranteedPct: null,
          guaranteedGainLoss: null,
          nonGuaranteedGainLoss: null,
          guaranteedNetValue: null,
          nonGuaranteedNetValue: null,
          guaranteedIRR: null,
          nonGuaranteedIRR: null,
        };
      }

      const cumInterest = calculateCumulativeInterest(loanAmount, actualRate, year, interestMode);

      // Net values after loan repayment
      let guaranteedNetValue: number | null = null;
      let nonGuaranteedNetValue: number | null = null;

      if (guaranteedSV !== null) {
        guaranteedNetValue = guaranteedSV - loanAmount - cumInterest;
      }
      if (nonGuaranteedSV !== null) {
        nonGuaranteedNetValue = nonGuaranteedSV - loanAmount - cumInterest;
      }

      // Percentage vs premium basis
      const totalSV =
      (guaranteedSV ?? 0) + (nonGuaranteedSV ?? 0);

      const guaranteedPct =
      guaranteedSV !== null && totalSV > 0
      ? (guaranteedSV / totalSV) * 100
      : null;

      const nonGuaranteedPct =
      nonGuaranteedSV !== null && totalSV > 0
      ? (nonGuaranteedSV / totalSV) * 100
      : null;

      const guaranteedGainLoss =
        guaranteedSV !== null ? guaranteedSV - basisPremium : null;
      const nonGuaranteedGainLoss =
        nonGuaranteedSV !== null ? nonGuaranteedSV - basisPremium : null;

      // IRR Calculations
      let guaranteedIRR: number | null = null;
      let nonGuaranteedIRR: number | null = null;

      if (guaranteedSV !== null && clientOutlay > 0) {
        const flows = buildCashFlows(
          discountedPremium,
          loanAmount,
          annualInterest,
          guaranteedSV,
          year,
          interestMode,
          actualRate
        );
        guaranteedIRR = calculateIRR(flows);
      }

      if (nonGuaranteedSV !== null && clientOutlay > 0) {
        const flows = buildCashFlows(
          discountedPremium,
          loanAmount,
          annualInterest,
          nonGuaranteedSV,
          year,
          interestMode,
          actualRate
        );
        nonGuaranteedIRR = calculateIRR(flows);
      }

      return {
        year,
        guaranteedSV,
        nonGuaranteedSV,
        annualInterest,
        cumulativeInterest: cumInterest,
        guaranteedPct,
        nonGuaranteedPct,
        guaranteedGainLoss,
        nonGuaranteedGainLoss,
        guaranteedNetValue,
        nonGuaranteedNetValue,
        guaranteedIRR,
        nonGuaranteedIRR,
      };
    });

  // Filter only rows with actual data for summary metrics
  const filledResults = results.filter(
    (r) => r.guaranteedSV !== null || r.nonGuaranteedSV !== null
  );

  const allGuaranteedIRR = filledResults
    .map((r) => r.guaranteedIRR)
    .filter((v): v is number => v !== null);
  const allNonGuaranteedIRR = filledResults
    .map((r) => r.nonGuaranteedIRR)
    .filter((v): v is number => v !== null);

  const summary: SummaryData = {
    discountAmount,
    discountPct,
    actualRate: actualRate * 100,
    clientOutlay,
    annualInterest,
    maxGuaranteedIRR:
      allGuaranteedIRR.length > 0 ? Math.max(...allGuaranteedIRR) : null,
    maxNonGuaranteedIRR:
      allNonGuaranteedIRR.length > 0 ? Math.max(...allNonGuaranteedIRR) : null,
    filledYearsCount: filledResults.length,
  };

  return { summary, results };
}

// ── Formatting Helpers ───────────────────────────────────────
export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return '--';
  return new Intl.NumberFormat('zh-HK', {
    style: 'currency',
    currency: 'HKD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatNumber(value: number | null | undefined): string {
  if (value === null || value === undefined) return '--';
  return new Intl.NumberFormat('zh-HK', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPct(value: number | null | undefined, decimals = 2): string {
  if (value === null || value === undefined) return '--';
  return value.toFixed(decimals) + '%';
}

export function formatIRR(value: number | null | undefined): string {
  if (value === null || value === undefined) return 'N/A';
  return (value * 100).toFixed(2) + '%';
}

// ── CSV Export ───────────────────────────────────────────────
export function exportCSV(input: InputData, results: YearResult[], summary: SummaryData): void {
  const { firstYearPremium, discountedPremium, loanAmount, primeRate, primeDeduction, interestMode } = input;
  const actualRate = summary.actualRate;

  const lines: string[] = [];

  lines.push('保費融資計算器 - 計算結果');
  lines.push(`匯出時間,${new Date().toLocaleString('zh-HK')}`);
  lines.push('');
  lines.push('===== 基本資料 =====');
  lines.push(`首年保費,${firstYearPremium}`);
  lines.push(`首年折扣後保費,${discountedPremium}`);
  lines.push(`折扣金額,${summary.discountAmount}`);
  lines.push(`折扣率,${summary.discountPct.toFixed(2)}%`);
  lines.push(`貸款金額,${loanAmount}`);
  lines.push(`Prime Rate,${primeRate}%`);
  lines.push(`Prime 減幅,${primeDeduction}%`);
  lines.push(`實際貸款利率,${actualRate.toFixed(2)}%`);
  lines.push(`客戶首年自付,${summary.clientOutlay}`);
  lines.push(`年利息成本,${summary.annualInterest.toFixed(2)}`);
  lines.push(`利息計算模式,${interestMode === 'simple' ? '單利' : '複利滾存'}`);
  lines.push('');
  lines.push('===== 年度分析 =====');
  lines.push(
    '年份,保證退保價值,非保證退保價值,年利息,累積利息,保證%,非保證%,保證盈虧,非保證盈虧,保證淨值,非保證淨值,保證IRR,非保證IRR'
  );

  results
    .filter((r) => r.guaranteedSV !== null || r.nonGuaranteedSV !== null)
    .forEach((r) => {
      lines.push(
        [
          r.year,
          r.guaranteedSV ?? '',
          r.nonGuaranteedSV ?? '',
          r.annualInterest.toFixed(2),
          r.cumulativeInterest.toFixed(2),
          r.guaranteedPct !== null ? r.guaranteedPct.toFixed(2) + '%' : '',
          r.nonGuaranteedPct !== null ? r.nonGuaranteedPct.toFixed(2) + '%' : '',
          r.guaranteedGainLoss ?? '',
          r.nonGuaranteedGainLoss ?? '',
          r.guaranteedNetValue ?? '',
          r.nonGuaranteedNetValue ?? '',
          r.guaranteedIRR !== null ? (r.guaranteedIRR * 100).toFixed(2) + '%' : 'N/A',
          r.nonGuaranteedIRR !== null ? (r.nonGuaranteedIRR * 100).toFixed(2) + '%' : 'N/A',
        ].join(',')
      );
    });

  lines.push('');
  lines.push('===== 聲明 =====');
  lines.push('本計算器僅供試算參考，非保證數值僅供說明用途。');
  lines.push('IRR 計算基於輸入假設，實際回報可能有所不同。');

  const csvContent = '\uFEFF' + lines.join('\n'); // BOM for Excel compatibility
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `保費融資計算_${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}
