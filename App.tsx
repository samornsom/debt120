import React, { useMemo } from 'react';
import Dashboard from './components/Dashboard';
import DebtorTable from './components/DebtorTable';
import AIInsights from './components/AIInsights';
import { debtorsData } from './data';
import { DashboardStats, RiskLevel } from './types';

const App: React.FC = () => {
  // Calculate stats
  const stats: DashboardStats = useMemo(() => {
    const totalDebt = debtorsData.reduce((sum, d) => sum + d.amount, 0);
    const totalDebtors = debtorsData.length;
    const criticalCount = debtorsData.filter(d => d.riskLevel === RiskLevel.CRITICAL).length;
    
    return {
      totalDebt,
      totalDebtors,
      criticalCount,
      averageDebt: totalDebtors > 0 ? totalDebt / totalDebtors : 0
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 font-sans">
      {/* Header */}
      <header className="bg-white border-b border-purple-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center">
            {/* Corporate Logo Section */}
            <div className="flex items-center gap-3">
              <div className="flex-shrink-0">
                  <img 
                    src="https://upload.wikimedia.org/wikipedia/th/5/57/Provincial_Electricity_Authority_Logo.svg" 
                    alt="PEA Logo" 
                    className="h-14 w-auto"
                  />
              </div>
              <div className="flex flex-col justify-center hidden xs:flex">
                  <span className="text-3xl font-black text-[#7A2F8F] leading-none tracking-tight">PEA</span>
                  <span className="text-[0.6rem] font-bold text-[#7A2F8F] tracking-wider leading-none mt-0.5">PROVINCIAL ELECTRICITY AUTHORITY</span>
              </div>
            </div>

            {/* Divider */}
            <div className="h-10 w-px bg-slate-200 mx-4 hidden md:block"></div>

            {/* App Title Section */}
            <div className="hidden md:block">
                <h1 className="text-lg font-bold text-slate-800 leading-tight">ระบบติดตามหนี้กลุ่มศาสนสถาน</h1>
                <p className="text-xs text-slate-500 font-medium">AI-Powered Debt Collection Dashboard</p>
            </div>
          </div>

          {/* Period Badge */}
          <div className="flex items-center gap-4">
             <span className="text-xs font-bold px-3 py-1.5 bg-purple-50 text-[#7A2F8F] rounded-lg border border-purple-100 shadow-sm">
                งวด: ตุลาคม 2568
             </span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col gap-8">
          {/* 1. Overview Stats */}
          <section>
             <h2 className="text-lg font-semibold text-slate-800 mb-4 border-l-4 border-[#7A2F8F] pl-3">ภาพรวม (Overview)</h2>
             <Dashboard stats={stats} debtors={debtorsData} />
          </section>

          {/* 2. AI Analysis */}
          <section>
            <AIInsights debtors={debtorsData} />
          </section>

          {/* 3. Detailed List */}
          <section>
            <DebtorTable debtors={debtorsData} />
          </section>
        </div>
      </main>
      
      <footer className="bg-white border-t border-slate-200 mt-12 py-6 border-t-[3px] border-t-[#F6A800]">
        <div className="max-w-7xl mx-auto px-4 text-center text-slate-400 text-sm">
          © 2025 Provincial Electricity Authority (PEA). Internal Use Only.
        </div>
      </footer>
    </div>
  );
};

export default App;