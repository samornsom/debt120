import React, { useState } from 'react';
import { Debtor } from '../types';
import { analyzeDebtors } from '../services/geminiService';
import { Sparkles, RefreshCw } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIInsightsProps {
  debtors: Debtor[];
}

const AIInsights: React.FC<AIInsightsProps> = ({ debtors }) => {
  const [analysis, setAnalysis] = useState<string>('');
  const [loading, setLoading] = useState(false);

  const handleAnalyze = async () => {
    setLoading(true);
    const result = await analyzeDebtors(debtors);
    setAnalysis(result);
    setLoading(false);
  };

  return (
    <div className="bg-gradient-to-br from-purple-50 to-fuchsia-50 rounded-xl border border-purple-100 p-6 mb-8">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-[#7A2F8F] rounded-lg text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#7A2F8F]">AI Collection Strategy (วิเคราะห์ด้วย AI)</h3>
            <p className="text-sm text-purple-700">Powered by Gemini 2.5 Flash</p>
          </div>
        </div>
        <button
          onClick={handleAnalyze}
          disabled={loading}
          className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition-all
            ${loading 
              ? 'bg-purple-200 text-purple-500 cursor-not-allowed' 
              : 'bg-[#7A2F8F] text-white hover:bg-[#5e236e] shadow-md hover:shadow-lg active:scale-95'
            }`}
        >
          {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
          {loading ? 'กำลังวิเคราะห์...' : 'วิเคราะห์ความเสี่ยง'}
        </button>
      </div>

      {analysis ? (
        <div className="bg-white rounded-lg p-5 border border-purple-100 prose prose-purple max-w-none prose-headings:text-[#7A2F8F] prose-p:text-slate-700 prose-li:text-slate-700">
          <ReactMarkdown>{analysis}</ReactMarkdown>
        </div>
      ) : (
        <div className="text-center py-8 text-purple-400 border-2 border-dashed border-purple-200 rounded-lg bg-white/50">
          <p>กดปุ่ม "วิเคราะห์ความเสี่ยง" เพื่อให้ AI ช่วยวางแผนการติดตามหนี้สำหรับกลุ่มลูกค้าสำคัญ</p>
        </div>
      )}
    </div>
  );
};

export default AIInsights;