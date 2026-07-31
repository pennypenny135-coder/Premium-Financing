import React, { useState, useCallback, useEffect } from 'react';
import Header from './components/Header';
import SummaryCards from './components/SummaryCards';
import InputPanel from './components/InputPanel';
import YearTable from './components/YearTable';
import Charts from './components/Charts';
import AssumptionsPanel from './components/AssumptionsPanel';
import Disclaimer from './components/Disclaimer';
import type { InputData } from './utils/calculations';
import { calculate, exportCSV } from './utils/calculations';
import { DEFAULT_INPUT, EMPTY_INPUT } from './utils/defaults';

// ── App Entry Point ──────────────────────────────────────────
const App: React.FC = () => {
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return window.matchMedia('(prefers-color-scheme: dark)').matches;
    }
    return false;
  });

  const [input, setInput] = useState<InputData>(DEFAULT_INPUT);

  // Update document class for dark mode
  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.body.style.backgroundColor = isDark ? '#111827' : '#f9fafb';
  }, [isDark]);

  // Derived calculations
  const { summary, results } = calculate(input);

  // Year value change handler
  const handleYearChange = useCallback(
    (year: number, field: 'guaranteedSV' | 'nonGuaranteedSV', rawValue: string) => {
      const parsed = rawValue === '' ? null : parseFloat(rawValue);
      const value = parsed !== null && isNaN(parsed) ? null : parsed;

      setInput((prev) => ({
        ...prev,
        years: prev.years.map((y) =>
          y.year === year ? { ...y, [field]: value } : y
        ),
      }));
    },
    []
  );

  // Export CSV
  const handleExportCSV = useCallback(() => {
    exportCSV(input, results, summary);
  }, [input, results, summary]);

  // Print
  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // Load demo
  const handleLoadDemo = useCallback(() => {
    setInput(DEFAULT_INPUT);
  }, []);

  // Clear
  const handleClear = useCallback(() => {
    if (window.confirm('確認清除所有輸入資料？')) {
      setInput(EMPTY_INPUT);
    }
  }, []);

  const bgClass = isDark ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-900';

  return (
    <div className={`min-h-screen transition-colors duration-300 ${bgClass}`}>
      {/* Header */}
      <Header
        isDark={isDark}
        onToggleDark={() => setIsDark((d) => !d)}
        onLoadDemo={handleLoadDemo}
        onClear={handleClear}
        onExportCSV={handleExportCSV}
        onPrint={handlePrint}
      />

      {/* Main Content */}
      <main className="max-w-screen-2xl mx-auto px-3 sm:px-4 py-5 space-y-5">
        {/* Summary Cards */}
        <section>
          <SummaryCards summary={summary} isDark={isDark} />
        </section>

        {/* Main Layout: Input + Table/Charts */}
        <div className="grid grid-cols-1 xl:grid-cols-[340px_1fr] gap-5">
          {/* Left: Input Panel */}
          <aside className="space-y-4">
            <InputPanel
              input={input}
              onChange={setInput}
              isDark={isDark}
            />
          </aside>

          {/* Right: Results */}
          <div className="space-y-5 min-w-0">
            {/* Year Table */}
            <YearTable
              input={input}
              results={results}
              onYearChange={handleYearChange}
              isDark={isDark}
            />

            {/* Charts */}
            <Charts results={results} isDark={isDark} />
          </div>
        </div>

        {/* Assumptions Panel */}
        <AssumptionsPanel input={input} summary={summary} isDark={isDark} />

        {/* Disclaimer */}
        <Disclaimer isDark={isDark} />
      </main>

      {/* Print Styles */}
      <style>{`
        @media print {
          .print\\:hidden { display: none !important; }
          body { background: white !important; color: black !important; }
          * { box-shadow: none !important; }
          @page { margin: 1cm; size: A4 landscape; }
        }
      `}</style>
    </div>
  );
};

export default App;
