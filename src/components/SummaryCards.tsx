import React from 'react';
import { TrendingUp, Percent, DollarSign, Calendar, Award, Star } from 'lucide-react';
import type { SummaryData } from '../utils/calculations';
import { formatCurrency, formatPct, formatIRR } from '../utils/calculations';

interface Props {
  summary: SummaryData;
  isDark: boolean;
}

interface CardProps {
  icon: React.ReactNode;
  label: string;
  sublabel?: string;
  value: string;
  valueColor?: string;
  isDark: boolean;
}

const Card: React.FC<CardProps> = ({ icon, label, sublabel, value, valueColor = '', isDark }) => (
  <div className={`rounded-xl p-4 border transition-all ${
    isDark
      ? 'bg-gray-800 border-gray-700 shadow-lg shadow-black/20'
      : 'bg-white border-gray-200 shadow-sm'
  }`}>
    <div className="flex items-start justify-between mb-2">
      <div className={`p-2 rounded-lg ${isDark ? 'bg-gray-700' : 'bg-gray-50'}`}>
        {icon}
      </div>
    </div>
    <p className={`text-xs font-medium mb-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
      {label}
    </p>
    {sublabel && (
      <p className={`text-xs mb-1 ${isDark ? 'text-gray-500' : 'text-gray-400'}`}>{sublabel}</p>
    )}
    <p className={`text-xl font-bold tracking-tight ${valueColor || (isDark ? 'text-white' : 'text-gray-900')}`}>
      {value}
    </p>
  </div>
);

const SummaryCards: React.FC<Props> = ({ summary, isDark }) => {
  const cards = [
    {
      icon: <Percent size={18} className="text-blue-500" />,
      label: '實際貸款利率',
      sublabel: 'Actual Loan Rate',
      value: formatPct(summary.actualRate),
      valueColor: 'text-blue-500',
    },
    {
      icon: <DollarSign size={18} className="text-amber-500" />,
      label: '首年客戶自付',
      sublabel: "Client's Initial Outlay",
      value: formatCurrency(summary.clientOutlay),
      valueColor: isDark ? 'text-amber-400' : 'text-amber-600',
    },
    {
      icon: <TrendingUp size={18} className="text-red-500" />,
      label: '年利息成本',
      sublabel: 'Annual Interest Cost',
      value: formatCurrency(summary.annualInterest),
      valueColor: isDark ? 'text-red-400' : 'text-red-600',
    },
    {
      icon: <Calendar size={18} className="text-purple-500" />,
      label: '已輸入年份',
      sublabel: 'Years Entered',
      value: `${summary.filledYearsCount} 年`,
      valueColor: isDark ? 'text-purple-400' : 'text-purple-600',
    },
    {
      icon: <Award size={18} className="text-blue-500" />,
      label: '最高保證 IRR',
      sublabel: 'Max Guaranteed IRR',
      value: summary.maxGuaranteedIRR !== null ? formatIRR(summary.maxGuaranteedIRR) : 'N/A',
      valueColor: 'text-blue-500',
    },
    {
      icon: <Star size={18} className="text-emerald-500" />,
      label: '最高非保證 IRR',
      sublabel: 'Max Non-Guaranteed IRR',
      value: summary.maxNonGuaranteedIRR !== null ? formatIRR(summary.maxNonGuaranteedIRR) : 'N/A',
      valueColor: isDark ? 'text-emerald-400' : 'text-emerald-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {cards.map((c, i) => (
        <Card key={i} {...c} isDark={isDark} />
      ))}
    </div>
  );
};

export default SummaryCards;
