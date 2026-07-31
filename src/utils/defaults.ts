import type { InputData } from './calculations';

// ── Default Demo Data ─────────────────────────────────────────
export const DEFAULT_INPUT: InputData = {
  firstYearPremium: 500000,
  discountedPremium: 450000,
  loanAmount: 300000,
  primeRate: 5.25,
  primeDeduction: 3.10,
  interestMode: 'simple',
  svBasis: 'discounted',
  years: [
    { year: 3,  guaranteedSV: 330000,   nonGuaranteedSV: 360000 },
    { year: 4,  guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 5,  guaranteedSV: 420000,   nonGuaranteedSV: 500000 },
    { year: 6,  guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 7,  guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 8,  guaranteedSV: 580000,   nonGuaranteedSV: 720000 },
    { year: 9,  guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 10, guaranteedSV: 700000,   nonGuaranteedSV: 900000 },
    { year: 11, guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 12, guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 13, guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 14, guaranteedSV: null,      nonGuaranteedSV: null },
    { year: 15, guaranteedSV: 1050000,  nonGuaranteedSV: 1450000 },
  ],
};

export const EMPTY_INPUT: InputData = {
  firstYearPremium: 0,
  discountedPremium: 0,
  loanAmount: 0,
  primeRate: 5.25,
  primeDeduction: 3.10,
  interestMode: 'simple',
  svBasis: 'discounted',
  years: Array.from({ length: 13 }, (_, i) => ({
    year: i + 3,
    guaranteedSV: null,
    nonGuaranteedSV: null,
  })),
};
