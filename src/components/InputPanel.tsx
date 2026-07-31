import React from 'react';
import { Info } from 'lucide-react';
import type { InputData } from '../utils/calculations';
import { formatCurrency, formatPct } from '../utils/calculations';

interface Props {
  input: InputData;
  onChange: (updated: InputData) => void;
  isDark: boolean;
}

interface LabeledInputProps {
  label: string;
  sublabel?: string;
  value: string | number;
  onChange: (val: string) => void;
  type?: string;
  step?: string;
  min?: string;
  max?: string;
  prefix?: string;
  suffix?: string;
  readOnly?: boolean;
  highlight?: boolean;
  isDark: boolean;
  tooltip?: string;
}

const LabeledInput: React.FC<LabeledInputProps> = ({
  label,
  sublabel,
  value,
  onChange,
  type = 'number',
  step = '1',
  min = '0',
  max,
  prefix,
  suffix,
  readOnly = false,
  highlight = false,
  isDark,
  tooltip,
}) => {
  const baseInput = `w-full rounded-lg px-3 py-2 text-sm font-medium transition-colors outline-none border ${
    readOnly
      ? isDark
        ? 'bg-gray-700 border-gray-600 text-blue-400 cursor-default'
        : 'bg-blue-50 border-blue-200 text-blue-700 cursor-default'
      : highlight
      ? isDark
        ? 'bg-gray-700 border-blue-500 text-white focus:border-blue-400'
        : 'bg-white border-blue-400 text-gray-900 focus:border-blue-500'
      : isDark
      ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-400'
      : 'bg-white border-gray-300 text-gray-900 focus:border-blue-400'
  }`;

  return (
    <div>
      <div className="flex items-center gap-1 mb-1">
        <label className={`text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
          {label}
        </label>
        {tooltip && (
          <div className="relative group">
            <Info size={12} className={isDark ? 'text-gray-500 cursor-help' : 'text-gray-400 cursor-help'} />
            <div className="absolute left-0 bottom-full mb-1 w-56 bg-gray-900 text-white text-xs rounded-lg p-2 hidden group-hover:block z-50 shadow-xl">
              {tooltip}
            </div>
          </div>
        )}
      </div>
      {sublabel && (
        <p className={`text-xs mb-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{sublabel}</p>
      )}
      <div className="relative">
        {prefix && (
          <span className={`absolute left-3 top-1/2 -translate-y-1/2 text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {prefix}
          </span>
        )}
        <input
          type={type}
          step={step}
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          readOnly={readOnly}
          className={`${baseInput} ${prefix ? 'pl-9' : ''} ${suffix ? 'pr-10' : ''}`}
        />
        {suffix && (
          <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-sm font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
            {suffix}
          </span>
        )}
      </div>
    </div>
  );
};

const InputPanel: React.FC<Props> = ({ input, onChange, isDark }) => {
  const {
    firstYearPremium,
    discountedPremium,
    loanAmount,
    primeRate,
    primeDeduction,
    interestMode,
    svBasis,
  } = input;

  const actualRate = Math.max(0, primeRate - primeDeduction);
  const discountAmount = firstYearPremium - discountedPremium;
  const discountPct = firstYearPremium > 0 ? (discountAmount / firstYearPremium) * 100 : 0;
  const clientOutlay = discountedPremium - loanAmount;

  const update = (key: keyof InputData, value: unknown) => {
    onChange({ ...input, [key]: value });
  };

  const cardClass = `rounded-xl p-5 border ${
    isDark ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200 shadow-sm'
  }`;

  const sectionTitle = `text-sm font-bold mb-4 flex items-center gap-2 ${isDark ? 'text-gray-200' : 'text-gray-800'}`;

  const dividerClass = `border-t my-3 ${isDark ? 'border-gray-700' : 'border-gray-100'}`;

  return (
    <div className="space-y-4">
      {/* Premium Section */}
      <div className={cardClass}>
        <h3 className={sectionTitle}>
          <span className="w-6 h-6 rounded-full bg-blue-500 text-white text-xs flex items-center justify-center font-bold">A</span>
          保費資料 Premium Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <LabeledInput
            label="首年保費 First-Year Premium"
            value={firstYearPremium}
            onChange={(v) => update('firstYearPremium', parseFloat(v) || 0)}
            prefix="HK$"
            step="1000"
            isDark={isDark}
          />
          <LabeledInput
            label="首年折扣後保費 Discounted Premium"
            value={discountedPremium}
            onChange={(v) => update('discountedPremium', parseFloat(v) || 0)}
            prefix="HK$"
            step="1000"
            isDark={isDark}
            tooltip="若無折扣，請輸入與首年保費相同金額"
          />
        </div>

        {discountAmount !== 0 && (
          <div className={`mt-3 rounded-lg p-3 ${isDark ? 'bg-gray-700/50' : 'bg-blue-50'}`}>
            <div className="flex flex-wrap gap-4 text-xs">
              <div>
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>折扣金額 Discount: </span>
                <span className={`font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  {formatCurrency(discountAmount)}
                </span>
              </div>
              <div>
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>折扣率 Discount Rate: </span>
                <span className={`font-bold ${isDark ? 'text-blue-400' : 'text-blue-600'}`}>
                  {formatPct(discountPct)}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loan Section */}
      <div className={cardClass}>
        <h3 className={sectionTitle}>
          <span className="w-6 h-6 rounded-full bg-emerald-500 text-white text-xs flex items-center justify-center font-bold">B</span>
          銀行貸款資料 Loan Details
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <LabeledInput
            label="貸款金額 Loan Amount"
            value={loanAmount}
            onChange={(v) => update('loanAmount', parseFloat(v) || 0)}
            prefix="HK$"
            step="1000"
            isDark={isDark}
          />
          <LabeledInput
            label="Prime Rate"
            value={primeRate}
            onChange={(v) => update('primeRate', parseFloat(v) || 0)}
            suffix="%"
            step="0.01"
            isDark={isDark}
            tooltip="香港銀行同業拆息 / 最優惠貸款利率"
          />
          <LabeledInput
            label="Prime 減幅 Prime Deduction"
            sublabel="P minus (P減幾多)"
            value={primeDeduction}
            onChange={(v) => update('primeDeduction', parseFloat(v) || 0)}
            suffix="%"
            step="0.01"
            isDark={isDark}
            tooltip="貸款利率 = Prime Rate − 減幅。例如 P-3.1% 即輸入 3.1"
          />
          <LabeledInput
            label="實際貸款利率 Actual Rate"
            sublabel="P - 減幅 (自動計算)"
            value={actualRate.toFixed(2)}
            onChange={() => {}}
            suffix="%"
            readOnly
            isDark={isDark}
          />
        </div>

        <div className={dividerClass} />

        <div className={`rounded-lg p-3 ${isDark ? 'bg-gray-700/50' : 'bg-emerald-50'}`}>
          <div className="flex flex-wrap gap-4 text-xs">
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>年利息 Annual Interest: </span>
              <span className={`font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {formatCurrency(loanAmount * Math.max(0, actualRate / 100))}
              </span>
            </div>
            <div>
              <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>首年自付 Client Outlay: </span>
              <span className={`font-bold ${clientOutlay >= 0
                ? (isDark ? 'text-amber-400' : 'text-amber-700')
                : (isDark ? 'text-red-400' : 'text-red-700')
              }`}>
                {formatCurrency(clientOutlay)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Settings Section */}
      <div className={cardClass}>
        <h3 className={sectionTitle}>
          <span className="w-6 h-6 rounded-full bg-purple-500 text-white text-xs flex items-center justify-center font-bold">C</span>
          計算設定 Calculation Settings
        </h3>

        <div className="space-y-4">
          {/* Interest Mode */}
          <div>
            <p className={`text-xs font-semibold mb-2 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
              利息計算模式 Interest Mode
            </p>
            <div className="grid grid-cols-2 gap-2">
              {([
                { value: 'simple', label: '單利 Simple', desc: '每年固定利息' },
                { value: 'compound', label: '複利滾存 Compound', desc: '利滾利，年底一次還' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update('interestMode', opt.value)}
                  className={`rounded-lg p-2 text-left border transition-all ${
                    interestMode === opt.value
                      ? isDark
                        ? 'bg-purple-600/30 border-purple-500 text-purple-300'
                        : 'bg-purple-50 border-purple-400 text-purple-700'
                      : isDark
                      ? 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-xs opacity-70">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>

          {/* SV Basis */}
          <div>
            <div className="flex items-center gap-1 mb-2">
              <p className={`text-xs font-semibold ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                回報比例基準 Return % Basis
              </p>
              <div className="relative group">
                <Info size={12} className={`cursor-help ${isDark ? 'text-gray-500' : 'text-gray-400'}`} />
                <div className="absolute left-0 bottom-full mb-1 w-56 bg-gray-900 text-white text-xs rounded-lg p-2 hidden group-hover:block z-50">
                  選擇計算 Guaranteed % 及 Non-Guaranteed % 時，分母使用哪個保費金額
                </div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {([
                { value: 'discounted', label: '折扣後保費', desc: 'Discounted Premium' },
                { value: 'original', label: '原保費', desc: 'Original Premium' },
              ] as const).map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => update('svBasis', opt.value)}
                  className={`rounded-lg p-2 text-left border transition-all ${
                    svBasis === opt.value
                      ? isDark
                        ? 'bg-purple-600/30 border-purple-500 text-purple-300'
                        : 'bg-purple-50 border-purple-400 text-purple-700'
                      : isDark
                      ? 'bg-gray-700 border-gray-600 text-gray-300 hover:border-gray-500'
                      : 'bg-gray-50 border-gray-200 text-gray-600 hover:border-gray-300'
                  }`}
                >
                  <p className="text-xs font-semibold">{opt.label}</p>
                  <p className="text-xs opacity-70">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InputPanel;
