import React from 'react';
import { Moon, Sun, RefreshCw, Download, Printer, Database } from 'lucide-react';

interface Props {
  isDark: boolean;
  onToggleDark: () => void;
  onLoadDemo: () => void;
  onClear: () => void;
  onExportCSV: () => void;
  onPrint: () => void;
}

const Header: React.FC<Props> = ({
  isDark,
  onToggleDark,
  onLoadDemo,
  onClear,
  onExportCSV,
  onPrint,
}) => {
  const btnBase = `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all`;

  const primaryBtn = `${btnBase} ${
    isDark
      ? 'bg-blue-600 hover:bg-blue-500 text-white'
      : 'bg-blue-600 hover:bg-blue-700 text-white'
  } shadow-sm`;

  const secondaryBtn = `${btnBase} ${
    isDark
      ? 'bg-gray-700 hover:bg-gray-600 text-gray-300 border border-gray-600'
      : 'bg-white hover:bg-gray-50 text-gray-600 border border-gray-300'
  } shadow-sm`;

  const dangerBtn = `${btnBase} ${
    isDark
      ? 'bg-red-900/30 hover:bg-red-900/50 text-red-400 border border-red-800'
      : 'bg-red-50 hover:bg-red-100 text-red-600 border border-red-200'
  }`;

  return (
    <header
      className={`sticky top-0 z-50 border-b transition-colors print:hidden ${
        isDark
          ? 'bg-gray-900/95 border-gray-800 backdrop-blur-sm'
          : 'bg-white/95 border-gray-200 backdrop-blur-sm shadow-sm'
      }`}
    >
      <div className="max-w-screen-2xl mx-auto px-4 py-3">
        {/* Title Row */}
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-500/30">
                <span className="text-white text-sm font-black">PF</span>
              </div>
              <div>
                <h1 className={`text-base font-black tracking-tight leading-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  保費融資計算器
                </h1>
                <p className={`text-xs font-medium ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                  Premium Financing Calculator · 專業版
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button onClick={onLoadDemo} className={primaryBtn} title="載入示範數據">
              <Database size={13} />
              <span className="hidden sm:inline">Demo</span>
            </button>
            <button onClick={onExportCSV} className={secondaryBtn} title="匯出 CSV">
              <Download size={13} />
              <span className="hidden sm:inline">CSV</span>
            </button>
            <button onClick={onPrint} className={secondaryBtn} title="列印">
              <Printer size={13} />
              <span className="hidden sm:inline">列印</span>
            </button>
            <button onClick={onClear} className={dangerBtn} title="清除所有數據">
              <RefreshCw size={13} />
              <span className="hidden sm:inline">清除</span>
            </button>
            <button
              onClick={onToggleDark}
              className={`${secondaryBtn} !px-2`}
              title={isDark ? '切換淺色模式' : '切換深色模式'}
            >
              {isDark ? <Sun size={14} /> : <Moon size={14} />}
            </button>
          </div>
        </div>

        {/* Subtitle tags */}
        <div className="flex flex-wrap gap-1.5 mt-2">
          {[
            '保費融資試算',
            'IRR 分析',
            '退保價值比較',
            '融資成本計算',
            '香港保險顧問適用',
          ].map((tag) => (
            <span
              key={tag}
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                isDark
                  ? 'bg-gray-800 text-gray-400 border border-gray-700'
                  : 'bg-gray-100 text-gray-500'
              }`}
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </header>
  );
};

export default Header;
