
import React, { useState, useMemo } from 'react';
import { Debtor, RiskLevel, CollectionStatus } from '../types';
import { Search, ArrowUpDown, Download, FileText, Save, X, CheckCircle, Clock, AlertCircle } from 'lucide-react';

interface DebtorTableProps {
  debtors: Debtor[];
}

const DebtorTable: React.FC<DebtorTableProps> = ({ debtors: initialDebtors }) => {
  // Local state to handle updates (notes, status)
  const [localDebtors, setLocalDebtors] = useState<Debtor[]>(initialDebtors);
  const [search, setSearch] = useState('');
  const [sortConfig, setSortConfig] = useState<{ key: keyof Debtor; direction: 'asc' | 'desc' }>({
    key: 'amount',
    direction: 'desc'
  });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedDebtorId, setSelectedDebtorId] = useState<string | null>(null);
  const [editNote, setEditNote] = useState('');
  const [editStatus, setEditStatus] = useState<CollectionStatus>('รอดำเนินการ');

  const handleSort = (key: keyof Debtor) => {
    setSortConfig(current => ({
      key,
      direction: current.key === key && current.direction === 'desc' ? 'asc' : 'desc'
    }));
  };

  const handleOpenModal = (debtor: Debtor) => {
    setSelectedDebtorId(debtor.id);
    setEditNote(debtor.note || '');
    setEditStatus(debtor.status || 'รอดำเนินการ');
    setIsModalOpen(true);
  };

  const handleSaveModal = () => {
    if (selectedDebtorId) {
      setLocalDebtors(current => 
        current.map(d => 
          d.id === selectedDebtorId 
            ? { ...d, note: editNote, status: editStatus, lastUpdate: new Date().toISOString() } 
            : d
        )
      );
    }
    setIsModalOpen(false);
  };

  const handleExport = () => {
    const headers = ['CA ID', 'Name', 'Address', 'Invoices', 'Amount', 'Risk Level', 'Status', 'Notes', 'Last Update'];
    const csvContent = [
      headers.join(','),
      ...localDebtors.map(d => [
        `"${d.ca}"`,
        `"${d.name}"`,
        `"${d.address}"`,
        d.invoiceCount,
        d.amount.toFixed(2),
        d.riskLevel,
        d.status,
        `"${d.note.replace(/"/g, '""')}"`, // Escape quotes
        d.lastUpdate || ''
      ].join(','))
    ].join('\n');

    const blob = new Blob([`\uFEFF${csvContent}`], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `pea_temple_debt_report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredAndSortedData = useMemo(() => {
    let data = [...localDebtors];

    if (search) {
      const lowerSearch = search.toLowerCase();
      data = data.filter(d => 
        d.name.toLowerCase().includes(lowerSearch) || 
        d.ca.includes(lowerSearch) ||
        d.address.toLowerCase().includes(lowerSearch)
      );
    }

    data.sort((a, b) => {
      const valA = a[sortConfig.key];
      const valB = b[sortConfig.key];

      // Helper to handle undefined or different types if necessary, mainly for strings
      if (valA === undefined || valB === undefined) return 0;

      if (valA < valB) return sortConfig.direction === 'asc' ? -1 : 1;
      if (valA > valB) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });

    return data;
  }, [localDebtors, search, sortConfig]);

  const getRiskBadge = (risk: RiskLevel) => {
    const styles = {
      [RiskLevel.CRITICAL]: 'bg-rose-100 text-rose-700 border-rose-200',
      [RiskLevel.HIGH]: 'bg-orange-100 text-orange-700 border-orange-200',
      [RiskLevel.MEDIUM]: 'bg-yellow-100 text-yellow-700 border-yellow-200',
      [RiskLevel.LOW]: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    };
    return (
      <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${styles[risk]}`}>
        {risk}
      </span>
    );
  };

  const getStatusBadge = (status: CollectionStatus) => {
     switch (status) {
       case 'ชำระแล้ว': return <span className="flex items-center gap-1 text-emerald-600 text-xs font-medium"><CheckCircle className="w-3 h-3" /> ชำระแล้ว</span>;
       case 'นัดชำระหนี้': return <span className="flex items-center gap-1 text-blue-600 text-xs font-medium"><Clock className="w-3 h-3" /> นัดชำระ</span>;
       case 'อยู่ระหว่างติดตาม': return <span className="flex items-center gap-1 text-orange-600 text-xs font-medium"><AlertCircle className="w-3 h-3" /> ติดตาม</span>;
       default: return <span className="text-slate-400 text-xs">รอดำเนินการ</span>;
     }
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden relative">
      <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h3 className="text-lg font-semibold text-slate-800 border-l-4 border-[#7A2F8F] pl-3">รายการลูกหนี้ (Debtor List)</h3>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="ค้นหาชื่อ, CA, หรือที่อยู่..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
            />
          </div>
          <button 
            onClick={handleExport}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 text-slate-700 rounded-lg text-sm font-medium hover:bg-purple-50 hover:text-[#7A2F8F] hover:border-purple-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Export CSV</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-purple-50 text-[#7A2F8F] font-semibold border-b border-purple-100">
            <tr>
              <th className="px-6 py-3 cursor-pointer hover:bg-purple-100 transition-colors" onClick={() => handleSort('ca')}>
                <div className="flex items-center gap-1">CA <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="px-6 py-3 cursor-pointer hover:bg-purple-100 transition-colors" onClick={() => handleSort('name')}>
                <div className="flex items-center gap-1">ชื่อสถานที่ <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="px-6 py-3">ที่อยู่</th>
              <th className="px-6 py-3 cursor-pointer hover:bg-purple-100 transition-colors text-right" onClick={() => handleSort('amount')}>
                 <div className="flex items-center justify-end gap-1">ยอดหนี้ (บาท) <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="px-6 py-3 text-center cursor-pointer hover:bg-purple-100 transition-colors" onClick={() => handleSort('riskLevel')}>
                <div className="flex items-center justify-center gap-1">ความเสี่ยง <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="px-6 py-3 text-center cursor-pointer hover:bg-purple-100 transition-colors" onClick={() => handleSort('status')}>
                 <div className="flex items-center justify-center gap-1">สถานะ <ArrowUpDown className="w-3 h-3" /></div>
              </th>
              <th className="px-6 py-3 text-center">บันทึก</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredAndSortedData.map((debtor) => (
              <tr key={debtor.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-6 py-4 font-mono text-xs text-slate-500">{debtor.ca}</td>
                <td className="px-6 py-4 font-medium text-slate-900">
                  {debtor.name}
                  {debtor.note && <p className="text-[10px] text-slate-400 mt-1 truncate max-w-[150px] italic">{debtor.note}</p>}
                </td>
                <td className="px-6 py-4 text-xs text-slate-500 max-w-[200px] truncate" title={debtor.address}>
                  {debtor.address}
                </td>
                <td className="px-6 py-4 text-right font-mono font-medium text-slate-700">
                  {debtor.amount.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </td>
                <td className="px-6 py-4 text-center">
                  {getRiskBadge(debtor.riskLevel)}
                </td>
                <td className="px-6 py-4 text-center">
                   {getStatusBadge(debtor.status)}
                </td>
                <td className="px-6 py-4 text-center">
                   <button 
                    onClick={() => handleOpenModal(debtor)}
                    className="p-1.5 text-slate-400 hover:text-[#7A2F8F] hover:bg-purple-50 rounded-md transition-colors"
                    title="บันทึกการติดตาม"
                   >
                     <FileText className="w-4 h-4" />
                   </button>
                </td>
              </tr>
            ))}
            {filteredAndSortedData.length === 0 && (
              <tr>
                <td colSpan={7} className="px-6 py-8 text-center text-slate-500">
                  ไม่พบข้อมูลที่ค้นหา
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Note Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
             <div className="bg-[#7A2F8F] px-6 py-4 flex justify-between items-center">
                <h3 className="text-white font-semibold text-lg">บันทึกการติดตามหนี้</h3>
                <button onClick={() => setIsModalOpen(false)} className="text-white/80 hover:text-white transition-colors">
                   <X className="w-5 h-5" />
                </button>
             </div>
             <div className="p-6 space-y-4">
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">สถานะการติดตาม</label>
                   <select 
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value as CollectionStatus)}
                    className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none"
                   >
                      <option value="รอดำเนินการ">รอดำเนินการ</option>
                      <option value="อยู่ระหว่างติดตาม">อยู่ระหว่างติดตาม</option>
                      <option value="นัดชำระหนี้">นัดชำระหนี้</option>
                      <option value="ชำระแล้ว">ชำระแล้ว</option>
                   </select>
                </div>
                <div>
                   <label className="block text-sm font-medium text-slate-700 mb-1">รายละเอียดเพิ่มเติม</label>
                   <textarea 
                    value={editNote}
                    onChange={(e) => setEditNote(e.target.value)}
                    rows={4}
                    placeholder="ระบุรายละเอียดการโทร, ผู้ติดต่อ, หรือวันนัดชำระ..."
                    className="w-full p-3 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-transparent outline-none resize-none"
                   />
                </div>
             </div>
             <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  ยกเลิก
                </button>
                <button 
                  onClick={handleSaveModal}
                  className="px-4 py-2 text-sm font-medium text-white bg-[#7A2F8F] hover:bg-[#69287a] rounded-lg flex items-center gap-2 shadow-md transition-all active:scale-95"
                >
                  <Save className="w-4 h-4" />
                  บันทึกข้อมูล
                </button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DebtorTable;
