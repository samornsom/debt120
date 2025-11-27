import React from 'react';
import { Debtor, DashboardStats, RiskLevel } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { AlertTriangle, Wallet, Users, TrendingUp } from 'lucide-react';

interface DashboardProps {
  stats: DashboardStats;
  debtors: Debtor[];
}

const Dashboard: React.FC<DashboardProps> = ({ stats, debtors }) => {
  // Prepare data for Bar Chart (Top 10)
  const topDebtors = [...debtors]
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 10)
    .map(d => ({
      name: d.name.length > 15 ? d.name.substring(0, 15) + '...' : d.name,
      amount: d.amount,
      fullAmount: d.amount
    }));

  // Prepare data for Pie Chart (Risk Distribution)
  const riskData = [
    { name: 'Critical', value: debtors.filter(d => d.riskLevel === RiskLevel.CRITICAL).length, color: '#E11D48' }, // Rose 600
    { name: 'High', value: debtors.filter(d => d.riskLevel === RiskLevel.HIGH).length, color: '#EA580C' },     // Orange 600
    { name: 'Medium', value: debtors.filter(d => d.riskLevel === RiskLevel.MEDIUM).length, color: '#F6A800' },   // PEA Yellow/Gold
    { name: 'Low', value: debtors.filter(d => d.riskLevel === RiskLevel.LOW).length, color: '#10B981' },       // Emerald 500
  ];

  return (
    <div className="space-y-6 mb-8">
      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
          <div className="absolute top-0 left-0 w-1 h-full bg-[#7A2F8F]"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">ยอดหนี้คงค้างรวม</h3>
            <div className="p-2 bg-purple-50 rounded-lg">
              <Wallet className="w-5 h-5 text-[#7A2F8F]" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800">
            ฿{stats.totalDebt.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-[#E11D48]"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">ลูกหนี้วิกฤต (Critical)</h3>
            <div className="p-2 bg-rose-50 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800">{stats.criticalCount}</p>
          <p className="text-xs text-slate-500 mt-1">ยอดหนี้ > 100,000 บาท</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-[#F6A800]"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">จำนวนลูกหนี้ทั้งหมด</h3>
            <div className="p-2 bg-yellow-50 rounded-lg">
              <Users className="w-5 h-5 text-[#F6A800]" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800">{stats.totalDebtors}</p>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-[#10B981]"></div>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-slate-500 text-sm font-medium">หนี้เฉลี่ยต่อราย</h3>
            <div className="p-2 bg-emerald-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
            </div>
          </div>
          <p className="text-2xl font-bold text-slate-800">
            ฿{stats.averageDebt.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">10 อันดับลูกหนี้สูงสุด</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topDebtors} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }} 
                  interval={0}
                  angle={-20}
                  textAnchor="end"
                  height={60}
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fontSize: 12, fill: '#64748b' }}
                  tickFormatter={(value) => `฿${value / 1000}k`}
                />
                <Tooltip 
                  cursor={{ fill: 'transparent' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: number) => [`฿${value.toLocaleString()}`, 'ยอดหนี้']}
                />
                <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                  {topDebtors.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index < 3 ? '#E11D48' : '#7A2F8F'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-6">สัดส่วนความเสี่ยง (Risk Level)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                   contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;