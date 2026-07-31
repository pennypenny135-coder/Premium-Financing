import React, { useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ReferenceLine,
} from 'recharts';
import type { YearResult } from '../utils/calculations';

interface Props {
  results: YearResult[];
  isDark: boolean;
}

const COLORS = {
  guaranteed: '#3b82f6',       // blue-500
  nonGuaranteed: '#10b981',    // emerald-500
  netGuaranteed: '#6366f1',    // indigo-500
  netNonGuaranteed: '#14b8a6', // teal-500
  interest: '#f59e0b',         // amber-500
};

const chartTheme = (isDark: boolean) => ({
  bg: isDark ? '#1f2937' : '#ffffff',
  gridColor: isDark ? '#374151' : '#f3f4f6',
  axisColor: isDark ? '#6b7280' : '#9ca3af',
  tooltipBg: isDark ? '#111827' : '#ffffff',
  tooltipBorder: isDark ? '#374151' : '#e5e7eb',
  tooltipText: isDark ? '#f9fafb' : '#111827',
});

const formatYAxisCurrency = (value: number): string => {
  if (Math.abs(value) >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
  if (Math.abs(value) >= 1000) return `${(value / 1000).toFixed(0)}K`;
  return value.toString();
};

const CustomTooltip = ({
  active,
  payload,
  label,
  isDark,
  isCurrency = true,
}: {
  active?: boolean;
  payload?: Array<{ name: string; value: number; color: string }>;
  label?: string | number;
  isDark: boolean;
  isCurrency?: boolean;
}) => {
  const theme = chartTheme(isDark);
  if (!active || !payload || !payload.length) return null;

  return (
    <div
      className="rounded-lg shadow-xl border p-3 text-xs"
      style={{ background: theme.tooltipBg, borderColor: theme.tooltipBorder, color: theme.tooltipText }}
    >
      <p className="font-bold mb-2 text-sm">第 {label} 年</p>
      {payload.map((entry, i) => (
        <div key={i} className="flex items-center gap-2 mb-1">
          <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: entry.color }} />
          <span className="text-gray-400">{entry.name}:</span>
          <span className="font-semibold ml-auto pl-4">
            {isCurrency
              ? `HK$${new Intl.NumberFormat('zh-HK').format(entry.value)}`
              : `${entry.value.toFixed(2)}%`}
          </span>
        </div>
      ))}
    </div>
  );
};

type ChartTab = 'sv' | 'irr' | 'net';

const Charts: React.FC<Props> = ({ results, isDark }) => {
  const [activeTab, setActiveTab] = useState<ChartTab>('sv');

  const theme = chartTheme(isDark);

  const filledResults = results.filter(
    (r) => r.guaranteedSV !== null || r.nonGuaranteedSV !== null
  );

  if (filledResults.length === 0) {
    return (
      <div className={`rounded-xl border p-8 text-center ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white'}`}>
        <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
          請輸入至少一個年份的退保價值以顯示圖表
        </p>
        <p className={`text-xs mt-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>
          Enter at least one year's surrender value to display charts
        </p>
      </div>
    );
  }

  // Chart data
  const svData = filledResults.map((r) => ({
    year: r.year,
    保證退保價值: r.guaranteedSV ?? undefined,
    非保證退保價值: r.nonGuaranteedSV ?? undefined,
    累積利息: r.cumulativeInterest,
  }));

  const irrData = filledResults
    .filter((r) => r.guaranteedIRR !== null || r.nonGuaranteedIRR !== null)
    .map((r) => ({
      year: r.year,
      保證IRR: r.guaranteedIRR !== null ? parseFloat((r.guaranteedIRR * 100).toFixed(4)) : undefined,
      非保證IRR: r.nonGuaranteedIRR !== null ? parseFloat((r.nonGuaranteedIRR * 100).toFixed(4)) : undefined,
    }));

  const netData = filledResults.map((r) => ({
    year: r.year,
    保證淨值: r.guaranteedNetValue ?? undefined,
    非保證淨值: r.nonGuaranteedNetValue ?? undefined,
  }));

  const tabs: { key: ChartTab; label: string; sublabel: string }[] = [
    { key: 'sv', label: '退保價值走勢', sublabel: 'Surrender Value Trend' },
    { key: 'irr', label: 'IRR 走勢', sublabel: 'IRR Trend' },
    { key: 'net', label: '融資後淨值', sublabel: 'Net Value After Financing' },
  ];

  const tabClass = (active: boolean) =>
    `px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
      active
        ? isDark
          ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/30'
          : 'bg-blue-600 text-white shadow-sm'
        : isDark
        ? 'text-gray-400 hover:text-gray-200 hover:bg-gray-700'
        : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
    }`;

  return (
    <div className={`rounded-xl border overflow-hidden ${isDark ? 'border-gray-700 bg-gray-800' : 'border-gray-200 bg-white shadow-sm'}`}>
      {/* Chart Header */}
      <div className={`px-4 py-3 border-b ${isDark ? 'border-gray-700 bg-gray-900' : 'border-gray-100 bg-gray-50'}`}>
        <div className="flex flex-wrap items-center gap-2">
          <h3 className={`text-sm font-bold mr-2 ${isDark ? 'text-white' : 'text-gray-800'}`}>
            視覺化圖表 Charts
          </h3>
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setActiveTab(t.key)}
              className={tabClass(activeTab === t.key)}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {/* SV Chart */}
        {activeTab === 'sv' && (
          <div>
            <p className={`text-xs mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              各年份保證 / 非保證退保價值走勢比較 · 含累積利息成本參考線
            </p>
            <ResponsiveContainer width="100%" height={320}>
              <LineChart data={svData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.gridColor} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: theme.axisColor, fontSize: 11 }}
                  tickFormatter={(v) => `${v}年`}
                  stroke={theme.axisColor}
                />
                <YAxis
                  tick={{ fill: theme.axisColor, fontSize: 11 }}
                  tickFormatter={formatYAxisCurrency}
                  stroke={theme.axisColor}
                />
                <Tooltip
                  content={<CustomTooltip isDark={isDark} isCurrency />}
                />
                <Legend
                  wrapperStyle={{ fontSize: 11, paddingTop: 8 }}
                  iconType="circle"
                />
                <Line
                  type="monotone"
                  dataKey="保證退保價值"
                  stroke={COLORS.guaranteed}
                  strokeWidth={2.5}
                  dot={{ r: 5, fill: COLORS.guaranteed }}
                  activeDot={{ r: 7 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="非保證退保價值"
                  stroke={COLORS.nonGuaranteed}
                  strokeWidth={2.5}
                  strokeDasharray="6 3"
                  dot={{ r: 5, fill: COLORS.nonGuaranteed }}
                  activeDot={{ r: 7 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="累積利息"
                  stroke={COLORS.interest}
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
            <div className="flex flex-wrap gap-4 mt-2 text-xs justify-center">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-blue-500 inline-block" />
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>保證退保價值</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-emerald-500 inline-block" style={{ background: 'repeating-linear-gradient(to right, #10b981 0, #10b981 5px, transparent 5px, transparent 8px)' }} />
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>非保證退保價值（虛線 = 非保證）</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-amber-500 inline-block" />
                <span className={isDark ? 'text-gray-400' : 'text-gray-500'}>累積利息</span>
              </span>
            </div>
          </div>
        )}

        {/* IRR Chart */}
        {activeTab === 'irr' && (
          <div>
            <p className={`text-xs mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              各年份保證 / 非保證 IRR 比較 · 正值代表淨回報為正
            </p>
            {irrData.length === 0 ? (
              <div className="text-center py-12">
                <p className={`text-sm ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  無足夠數據計算 IRR（需確保首年自付 &gt; 0）
                </p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={irrData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={theme.gridColor} />
                  <XAxis
                    dataKey="year"
                    tick={{ fill: theme.axisColor, fontSize: 11 }}
                    tickFormatter={(v) => `${v}年`}
                    stroke={theme.axisColor}
                  />
                  <YAxis
                    tick={{ fill: theme.axisColor, fontSize: 11 }}
                    tickFormatter={(v) => `${v.toFixed(1)}%`}
                    stroke={theme.axisColor}
                  />
                  <Tooltip
                    content={<CustomTooltip isDark={isDark} isCurrency={false} />}
                  />
                  <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconType="circle" />
                  <ReferenceLine y={0} stroke={isDark ? '#6b7280' : '#9ca3af'} strokeWidth={1.5} />
                  <Bar dataKey="保證IRR" fill={COLORS.guaranteed} radius={[4, 4, 0, 0]} maxBarSize={40} />
                  <Bar dataKey="非保證IRR" fill={COLORS.nonGuaranteed} radius={[4, 4, 0, 0]} maxBarSize={40} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        )}

        {/* Net Value Chart */}
        {activeTab === 'net' && (
          <div>
            <p className={`text-xs mb-3 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              各年份扣除貸款本金及累積利息後的淨值（正值代表融資後仍有盈餘）
            </p>
            <ResponsiveContainer width="100%" height={320}>
              <BarChart data={netData} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke={theme.gridColor} />
                <XAxis
                  dataKey="year"
                  tick={{ fill: theme.axisColor, fontSize: 11 }}
                  tickFormatter={(v) => `${v}年`}
                  stroke={theme.axisColor}
                />
                <YAxis
                  tick={{ fill: theme.axisColor, fontSize: 11 }}
                  tickFormatter={formatYAxisCurrency}
                  stroke={theme.axisColor}
                />
                <Tooltip
                  content={<CustomTooltip isDark={isDark} isCurrency />}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: 8 }} iconType="circle" />
                <ReferenceLine y={0} stroke={isDark ? '#6b7280' : '#9ca3af'} strokeWidth={1.5} />
                <Bar dataKey="保證淨值" fill={COLORS.netGuaranteed} radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="非保證淨值" fill={COLORS.netNonGuaranteed} radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  );
};

export default Charts;
