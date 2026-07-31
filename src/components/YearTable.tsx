import React, { useState } from 'react';
import { Info, ChevronDown, ChevronUp } from 'lucide-react';
import type { InputData, YearResult } from '../utils/calculations';
import { formatCurrency, formatPct, formatIRR } from '../utils/calculations';

interface Props {
  input: InputData;
  results: YearResult[];
  onYearChange: (year: number, field: 'guaranteedSV' | 'nonGuaranteedSV', value: string) => void;
  isDark: boolean;
}

const IRRTooltip: React.FC<{ isDark: boolean }> = ({ isDark }) => (
  <div className="relative group inline-block">
    <Info
      size={12}
      className={`cursor-help ml-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}
    />
    <div
      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 bg-gray-900 text-white text-xs rounded-lg p-3 hidden group-hover:block z-50 shadow-xl pointer-events-none"
      style={{ minWidth: 240 }}
    >
      <p className="font-bold mb-1">IRR 計算說明</p>
      <p className="mb-1">內部回報率 (IRR) 使令 NPV = 0 的年化折現率。</p>
      <p className="font-semibold mb-0.5">現金流模型：</p>
      <ul className="space-y-0.5 text-gray-300">
        <li>• 第0年: -(折扣後保費 - 貸款額)</li>
        <li>• 第1至n-1年: -年利息（單利模式）</li>
        <li>• 第n年: 退保價值 - 貸款本金</li>
      </ul>
      <p className="mt-1 text-gray-400">使用牛頓迭代法求解</p>
    </div>
  </div>
);

const YearTable: React.FC<Props> = ({ input, results, onYearChange, isDark }) => {
  const [collapsed, setCollapsed] = useState(false);

  const borderColor = isDark ? 'border-gray-700' : 'border-gray-200';
  const headerBg = isDark ? 'bg-gray-900' : 'bg-gray-50';
  const rowBg = isDark ? 'bg-gray-800' : 'bg-white';
  const rowHover = isDark ? 'hover:bg-gray-750' : 'hover:bg-gray-50';
  const rowAlt = isDark ? 'bg-gray-800/50' : 'bg-gray-50/50';
  const textMain = isDark ? 'text-gray-100' : 'text-gray-900';
  const textSub = isDark ? 'text-gray-400' : 'text-gray-500';
  const textMuted = isDark ? 'text-gray-500' : 'text-gray-400';

  const inputClass = `w-full rounded-md px-2 py-1 text-xs font-medium border transition-colors outline-none ${
    isDark
      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-500 focus:border-blue-400'
      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-400 focus:border-blue-400'
  }`;

  return (
    <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-gray-700' : 'border-gray-200'} shadow-sm`}>
      {/* Header */}
      <div
        className={`flex items-center justify-between px-4 py-3 ${isDark ? 'bg-gray-900' : 'bg-gray-800'} cursor-pointer`}
        onClick={() => setCollapsed((c) => !c)}
      >
        <div>
          <h3 className="text-sm font-bold text-white">
            年度退保價值輸入 Annual Surrender Value Input
          </h3>
          <p className="text-xs text-gray-400 mt-0.5">
            第 3 至 15 年 · 可只輸入部分年份 · 未輸入年份不計算
          </p>
        </div>
        <button className="text-gray-400 hover:text-white transition-colors">
          {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
        </button>
      </div>

      {!collapsed && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs min-w-[900px]">
            <thead>
              <tr className={`${headerBg} border-b ${borderColor}`}>
                <th className={`px-3 py-2.5 text-left font-semibold ${textSub} whitespace-nowrap sticky left-0 ${headerBg}`}>
                  年份<br /><span className={textMuted}>Year</span>
                </th>
                {/* Input columns - Guaranteed */}
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-blue-500">保證退保價值</span><br />
                  <span className={`font-normal ${textMuted}`}>Guaranteed SV</span>
                </th>
                {/* Input columns - Non-Guaranteed */}
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-emerald-500">非保證退保價值</span><br />
                  <span className={`font-normal ${textMuted}`}>Non-Guaranteed SV</span>
                </th>
                {/* Computed columns */}
                <th className={`px-3 py-2.5 text-right font-semibold ${textSub} whitespace-nowrap`}>
                  累積利息<br /><span className={`font-normal ${textMuted}`}>Cum. Interest</span>
                </th>
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-blue-500">保證%</span><br />
                  <span className={`font-normal ${textMuted}`}>Guar. %</span>
                </th>
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-emerald-500">非保證%</span><br />
                  <span className={`font-normal ${textMuted}`}>Non-Guar. %</span>
                </th>
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-blue-500">保證淨值</span><br />
                  <span className={`font-normal ${textMuted}`}>Guar. Net Value</span>
                </th>
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-emerald-500">非保證淨值</span><br />
                  <span className={`font-normal ${textMuted}`}>Non-Guar. Net</span>
                </th>
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-blue-600">保證 IRR</span>
                  <IRRTooltip isDark={isDark} />
                  <br />
                  <span className={`font-normal ${textMuted}`}>Guar. IRR</span>
                </th>
                <th className={`px-3 py-2.5 text-right font-semibold whitespace-nowrap`}>
                  <span className="text-emerald-600">非保證 IRR</span>
                  <IRRTooltip isDark={isDark} />
                  <br />
                  <span className={`font-normal ${textMuted}`}>Non-Guar. IRR</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {results.map((row, idx) => {
                const isEven = idx % 2 === 0;
                const hasSV = row.guaranteedSV !== null || row.nonGuaranteedSV !== null;
                const yearInput = input.years.find((y) => y.year === row.year);

                return (
                  <tr
                    key={row.year}
                    className={`border-b ${borderColor} transition-colors ${
                      hasSV
                        ? isDark
                          ? 'bg-blue-950/20 hover:bg-blue-950/40'
                          : 'bg-blue-50/30 hover:bg-blue-50/60'
                        : isEven
                        ? `${rowBg} ${rowHover}`
                        : `${rowAlt} ${rowHover}`
                    }`}
                  >
                    {/* Year */}
                    <td className={`px-3 py-2 sticky left-0 ${hasSV ? (isDark ? 'bg-blue-950/20' : 'bg-blue-50/30') : isEven ? rowBg : rowAlt} z-10`}>
                      <div className="flex items-center gap-1.5">
                        <span className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          hasSV
                            ? 'bg-blue-500 text-white'
                            : isDark
                            ? 'bg-gray-700 text-gray-400'
                            : 'bg-gray-200 text-gray-500'
                        }`}>
                          {row.year}
                        </span>
                        <span className={`text-xs ${textSub}`}>年</span>
                      </div>
                    </td>

                    {/* Guaranteed SV Input */}
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        placeholder="輸入金額"
                        value={yearInput?.guaranteedSV ?? ''}
                        onChange={(e) => onYearChange(row.year, 'guaranteedSV', e.target.value)}
                        className={`${inputClass} text-blue-500`}
                        min="0"
                        step="1000"
                      />
                    </td>

                    {/* Non-Guaranteed SV Input */}
                    <td className="px-2 py-1.5">
                      <input
                        type="number"
                        placeholder="輸入金額"
                        value={yearInput?.nonGuaranteedSV ?? ''}
                        onChange={(e) => onYearChange(row.year, 'nonGuaranteedSV', e.target.value)}
                        className={`${inputClass} text-emerald-500`}
                        min="0"
                        step="1000"
                      />
                    </td>

                    {/* Cumulative Interest */}
                    <td className={`px-3 py-2 text-right font-medium ${hasSV ? textMain : textMuted}`}>
                      {hasSV ? formatCurrency(row.cumulativeInterest) : '--'}
                    </td>

                    {/* Guaranteed % */}
                    <td className={`px-3 py-2 text-right font-semibold`}>
                      {row.guaranteedPct !== null ? (
                        <span className={`${
                          row.guaranteedPct >= 100 ? 'text-blue-500' : (isDark ? 'text-red-400' : 'text-red-500')
                        }`}>
                          {formatPct(row.guaranteedPct)}
                        </span>
                      ) : (
                        <span className={textMuted}>--</span>
                      )}
                    </td>

                    {/* Non-Guaranteed % */}
                    <td className={`px-3 py-2 text-right font-semibold`}>
                      {row.nonGuaranteedPct !== null ? (
                        <span className={`${
                          row.nonGuaranteedPct >= 100 ? 'text-emerald-500' : (isDark ? 'text-red-400' : 'text-red-500')
                        }`}>
                          {formatPct(row.nonGuaranteedPct)}
                        </span>
                      ) : (
                        <span className={textMuted}>--</span>
                      )}
                    </td>

                    {/* Guaranteed Net Value */}
                    <td className="px-3 py-2 text-right font-semibold">
                      {row.guaranteedNetValue !== null ? (
                        <span className={
                          row.guaranteedNetValue >= 0
                            ? 'text-blue-500'
                            : (isDark ? 'text-red-400' : 'text-red-500')
                        }>
                          {formatCurrency(row.guaranteedNetValue)}
                        </span>
                      ) : (
                        <span className={textMuted}>--</span>
                      )}
                    </td>

                    {/* Non-Guaranteed Net Value */}
                    <td className="px-3 py-2 text-right font-semibold">
                      {row.nonGuaranteedNetValue !== null ? (
                        <span className={
                          row.nonGuaranteedNetValue >= 0
                            ? 'text-emerald-500'
                            : (isDark ? 'text-red-400' : 'text-red-500')
                        }>
                          {formatCurrency(row.nonGuaranteedNetValue)}
                        </span>
                      ) : (
                        <span className={textMuted}>--</span>
                      )}
                    </td>

                    {/* Guaranteed IRR */}
                    <td className="px-3 py-2 text-right">
                      {row.guaranteedIRR !== null ? (
                        <span className={`font-bold text-sm px-2 py-0.5 rounded-md ${
                          row.guaranteedIRR >= 0
                            ? isDark
                              ? 'bg-blue-900/40 text-blue-400'
                              : 'bg-blue-100 text-blue-700'
                            : isDark
                            ? 'bg-red-900/40 text-red-400'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {formatIRR(row.guaranteedIRR)}
                        </span>
                      ) : row.guaranteedSV !== null ? (
                        <span className={`text-xs ${isDark ? 'text-red-400' : 'text-red-500'}`}>N/A</span>
                      ) : (
                        <span className={textMuted}>--</span>
                      )}
                    </td>

                    {/* Non-Guaranteed IRR */}
                    <td className="px-3 py-2 text-right">
                      {row.nonGuaranteedIRR !== null ? (
                        <span className={`font-bold text-sm px-2 py-0.5 rounded-md ${
                          row.nonGuaranteedIRR >= 0
                            ? isDark
                              ? 'bg-emerald-900/40 text-emerald-400'
                              : 'bg-emerald-100 text-emerald-700'
                            : isDark
                            ? 'bg-red-900/40 text-red-400'
                            : 'bg-red-100 text-red-600'
                        }`}>
                          {formatIRR(row.nonGuaranteedIRR)}
                        </span>
                      ) : row.nonGuaranteedSV !== null ? (
                        <span className={`text-xs ${isDark ? 'text-red-400' : 'text-red-500'}`}>N/A</span>
                      ) : (
                        <span className={textMuted}>--</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default YearTable;
