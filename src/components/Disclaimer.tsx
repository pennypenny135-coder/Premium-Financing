import React from 'react';
import { AlertTriangle, Shield, Info } from 'lucide-react';

interface Props {
  isDark: boolean;
}

const Disclaimer: React.FC<Props> = ({ isDark }) => {
  return (
    <footer
      className={`mt-8 rounded-xl border p-5 text-xs space-y-3 print:mt-4 ${
        isDark
          ? 'bg-gray-800/50 border-gray-700'
          : 'bg-amber-50 border-amber-200'
      }`}
    >
      <div className="flex items-start gap-2">
        <AlertTriangle
          size={14}
          className={`flex-shrink-0 mt-0.5 ${isDark ? 'text-amber-400' : 'text-amber-600'}`}
        />
        <div className={isDark ? 'text-amber-300' : 'text-amber-800'}>
          <p className="font-bold mb-1">重要聲明 Important Disclaimer</p>
          <p>
            本計算器僅供試算參考，所有計算結果均基於使用者輸入之假設，不構成任何投資、保險或財務建議。
            實際保單利益、退保價值及融資條款以相關保險公司及銀行之正式文件為準。
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className={`flex items-start gap-2 rounded-lg p-3 ${isDark ? 'bg-gray-700/50' : 'bg-white/60'}`}>
          <Shield size={13} className="text-blue-500 flex-shrink-0 mt-0.5" />
          <div className={isDark ? 'text-gray-300' : 'text-gray-700'}>
            <p className="font-semibold mb-0.5">保證數值</p>
            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
              保證退保價值由保險公司提供保證，一般較為可信賴，以藍色標示。
            </p>
          </div>
        </div>
        <div className={`flex items-start gap-2 rounded-lg p-3 ${isDark ? 'bg-gray-700/50' : 'bg-white/60'}`}>
          <Info size={13} className="text-emerald-500 flex-shrink-0 mt-0.5" />
          <div className={isDark ? 'text-gray-300' : 'text-gray-700'}>
            <p className="font-semibold mb-0.5">非保證數值</p>
            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
              非保證退保價值受分紅率影響，可能高於或低於預期，以綠色標示，僅供參考。
            </p>
          </div>
        </div>
        <div className={`flex items-start gap-2 rounded-lg p-3 ${isDark ? 'bg-gray-700/50' : 'bg-white/60'}`}>
          <AlertTriangle size={13} className="text-amber-500 flex-shrink-0 mt-0.5" />
          <div className={isDark ? 'text-gray-300' : 'text-gray-700'}>
            <p className="font-semibold mb-0.5">IRR 假設</p>
            <p className={isDark ? 'text-gray-400' : 'text-gray-500'}>
              IRR 取決於輸入假設，包括利率、退保時間及保單表現，實際回報可能有所不同。
            </p>
          </div>
        </div>
      </div>

      <div className={`text-center pt-1 ${isDark ? 'text-gray-600' : 'text-gray-400'}`}>
        保費融資計算器 Premium Financing Calculator · 僅供試算 · For Illustration Purposes Only · 
        © {new Date().getFullYear()} · 所有計算於瀏覽器本地完成，不儲存任何個人資料
      </div>
    </footer>
  );
};

export default Disclaimer;
