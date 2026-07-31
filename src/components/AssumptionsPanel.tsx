import React from 'react';
import type { InputData, SummaryData } from '../utils/calculations';
import { formatCurrency, formatPct } from '../utils/calculations';

interface Props {
  input: InputData;
  summary: SummaryData;
  isDark: boolean;
}

const AssumptionsPanel: React.FC<Props> = ({ input, summary, isDark }) => {
  const cardClass = `rounded-xl border p-5 ${
    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200 shadow-sm'
  }`;

  const labelClass = `text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`;
  const valueClass = `text-sm font-bold ${isDark ? 'text-white' : 'text-gray-900'}`;
  const sectionTitle = `text-sm font-bold mb-3 ${isDark ? 'text-gray-200' : 'text-gray-700'}`;

  const rows = [
    {
      label: '首年保費',
      sublabel: 'First-Year Premium',
      value: formatCurrency(input.firstYearPremium),
      color: '',
    },
    {
      label: '折扣後保費',
      sublabel: 'Discounted Premium',
      value: formatCurrency(input.discountedPremium),
      color: isDark ? 'text-blue-400' : 'text-blue-600',
    },
    {
      label: '折扣金額',
      sublabel: 'Discount Amount',
      value: formatCurrency(summary.discountAmount),
      color: isDark ? 'text-emerald-400' : 'text-emerald-600',
    },
    {
      label: '折扣率',
      sublabel: 'Discount Rate',
      value: formatPct(summary.discountPct),
      color: isDark ? 'text-emerald-400' : 'text-emerald-600',
    },
    {
      label: '貸款金額',
      sublabel: 'Loan Amount',
      value: formatCurrency(input.loanAmount),
      color: '',
    },
    {
      label: 'Prime Rate',
      sublabel: '最優惠利率',
      value: formatPct(input.primeRate),
      color: '',
    },
    {
      label: 'Prime 減幅',
      sublabel: 'Prime Deduction',
      value: `P - ${input.primeDeduction.toFixed(2)}%`,
      color: '',
    },
    {
      label: '實際貸款利率',
      sublabel: 'Actual Loan Rate',
      value: formatPct(summary.actualRate),
      color: isDark ? 'text-blue-400' : 'text-blue-600',
    },
    {
      label: '首年客戶自付',
      sublabel: "Client's Initial Outlay",
      value: formatCurrency(summary.clientOutlay),
      color: isDark ? 'text-amber-400' : 'text-amber-600',
    },
    {
      label: '年利息成本',
      sublabel: 'Annual Interest Cost',
      value: formatCurrency(summary.annualInterest),
      color: isDark ? 'text-red-400' : 'text-red-600',
    },
    {
      label: '利息模式',
      sublabel: 'Interest Mode',
      value: input.interestMode === 'simple' ? '單利 Simple' : '複利滾存 Compound',
      color: '',
    },
    {
      label: '回報比例基準',
      sublabel: '% Return Basis',
      value: input.svBasis === 'discounted' ? '折扣後保費' : '原保費',
      color: '',
    },
  ];

  return (
    <div className={cardClass}>
      <h3 className={sectionTitle}>計算假設摘要 Assumptions Summary</h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        {rows.map((row, i) => (
          <div
            key={i}
            className={`rounded-lg p-3 ${isDark ? 'bg-gray-700/50' : 'bg-gray-50'}`}
          >
            <p className={labelClass}>{row.label}</p>
            <p className={`text-xs mb-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>{row.sublabel}</p>
            <p className={`${valueClass} ${row.color}`}>{row.value}</p>
          </div>
        ))}
      </div>

      {/* IRR Cash Flow Explanation */}
      <div className={`mt-4 rounded-lg p-4 border-l-4 ${
        isDark
          ? 'bg-gray-700/30 border-blue-500'
          : 'bg-blue-50 border-blue-400'
      }`}>
        <p className={`text-xs font-bold mb-2 ${isDark ? 'text-blue-300' : 'text-blue-700'}`}>
          IRR 現金流計算模型說明 Cash Flow Model
        </p>
        <div className={`text-xs space-y-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
          {input.interestMode === 'simple' ? (
            <>
              <p>
                <span className="font-semibold text-amber-500">第 0 年流出：</span>
                {' '} -(折扣後保費 - 貸款金額) = -{formatCurrency(input.discountedPremium)} + {formatCurrency(input.loanAmount)} = {formatCurrency(summary.clientOutlay)} 自付
              </p>
              <p>
                <span className="font-semibold text-amber-500">第 1 至 n-1 年流出：</span>
                {' '} -年利息 = -{formatCurrency(summary.annualInterest)} / 年（單利，固定）
              </p>
              <p>
                <span className="font-semibold text-emerald-500">第 n 年流入：</span>
                {' '} 退保價值 - 貸款本金 - 年利息 = SV - {formatCurrency(input.loanAmount)} - {formatCurrency(summary.annualInterest)}（連同當年利息一併結算）
              </p>
            </>
          ) : (
            <>
              <p>
                <span className="font-semibold text-amber-500">第 0 年流出：</span>
                {' '} -(折扣後保費 - 貸款金額) = {formatCurrency(summary.clientOutlay)} 自付
              </p>
              <p>
                <span className="font-semibold text-gray-400">第 1 至 n-1 年：</span>
                {' '} HK$0（複利模式下利息滾存，不每年支付）
              </p>
              <p>
                <span className="font-semibold text-emerald-500">第 n 年流入：</span>
                {' '} 退保價值 - 貸款本金 × (1 + {formatPct(summary.actualRate)})^n（一次性還清）
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default AssumptionsPanel;
