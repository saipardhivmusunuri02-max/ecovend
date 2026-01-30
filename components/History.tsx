
import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';

interface HistoryProps {
  transactions: Transaction[];
}

type TypeFilter = 'Everything' | 'RECYCLE' | 'REDEEM' | 'CASH OUT';
type TimeFilter = 'All' | 'Today' | 'Week' | 'Month';

const History: React.FC<HistoryProps> = ({ transactions }) => {
  const [typeFilter, setTypeFilter] = useState<TypeFilter>('Everything');
  const [timeFilter, setTimeFilter] = useState<TimeFilter>('All');

  const filteredTransactions = useMemo(() => {
    let list = [...transactions];

    // Filter by type
    if (typeFilter !== 'Everything') {
      list = list.filter(t => {
        if (typeFilter === 'RECYCLE') return t.type === 'deposit';
        if (typeFilter === 'REDEEM') return t.type === 'purchase' || t.type === 'redemption';
        if (typeFilter === 'CASH OUT') return t.type === 'withdrawal' || t.type === 'transfer';
        return true;
      });
    }

    // Filter by time
    const now = Date.now();
    const oneDay = 24 * 60 * 60 * 1000;
    const oneWeek = 7 * oneDay;
    const oneMonth = 30 * oneDay;

    if (timeFilter === 'Today') {
      list = list.filter(t => now - t.timestamp < oneDay);
    } else if (timeFilter === 'Week') {
      list = list.filter(t => now - t.timestamp < oneWeek);
    } else if (timeFilter === 'Month') {
      list = list.filter(t => now - t.timestamp < oneMonth);
    }

    return list.sort((a, b) => b.timestamp - a.timestamp);
  }, [transactions, typeFilter, timeFilter]);

  return (
    <div className="flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="space-y-2">
        <h2 className="text-4xl font-black text-[#0F172A] tracking-tight">Recycling Log</h2>
        <p className="text-[#94A3B8] text-lg font-medium">History of your contributions and earned rewards.</p>
      </div>

      {/* Filters Row 1: Type */}
      <div className="bg-white rounded-full p-2 border border-[#E2E8F0] shadow-sm flex items-center gap-2 max-w-fit">
        <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-4">Filter:</span>
        {(['Everything', 'RECYCLE', 'REDEEM', 'CASH OUT'] as TypeFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setTypeFilter(f)}
            className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
              typeFilter === f 
                ? 'bg-[#F0FDF4] text-[#22C55E] shadow-sm' 
                : 'text-[#94A3B8] hover:text-[#0F172A]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Filters Row 2: Time */}
      <div className="bg-white rounded-full p-2 border border-[#E2E8F0] shadow-sm flex items-center gap-2 max-w-fit">
        <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-[0.2em] px-4">Time:</span>
        {(['All', 'Today', 'Week', 'Month'] as TimeFilter[]).map((f) => (
          <button
            key={f}
            onClick={() => setTimeFilter(f)}
            className={`px-6 py-2.5 rounded-full text-xs font-bold transition-all ${
              timeFilter === f 
                ? 'bg-[#0F172A] text-white shadow-lg' 
                : 'text-[#94A3B8] hover:text-[#0F172A]'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* Main Log Table */}
      <div className="bg-white rounded-[3.5rem] border border-[#E2E8F0] shadow-sm overflow-hidden min-h-[500px]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-[#F1F5F9]">
              <th className="px-12 py-10 text-[11px] font-black text-[#94A3B8] uppercase tracking-[0.3em]">Activity</th>
              <th className="px-12 py-10 text-[11px] font-black text-[#94A3B8] uppercase tracking-[0.3em] text-center">Category</th>
              <th className="px-12 py-10 text-[11px] font-black text-[#94A3B8] uppercase tracking-[0.3em] text-center">Date & Time</th>
              <th className="px-12 py-10 text-[11px] font-black text-[#94A3B8] uppercase tracking-[0.3em] text-right">Value</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F1F5F9]">
            {filteredTransactions.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-32 text-center opacity-30">
                  <i className="fas fa-box-open text-6xl mb-6 block text-[#94A3B8]"></i>
                  <p className="text-[11px] font-black uppercase tracking-[0.4em]">No activity found in this range</p>
                </td>
              </tr>
            ) : (
              filteredTransactions.map((t) => (
                <tr key={t.id} className="group hover:bg-[#F8FAFC] transition-colors">
                  <td className="px-12 py-10">
                    <div className="flex items-center gap-6">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl ${
                        t.type === 'deposit' ? 'bg-[#F0FDF4] text-[#22C55E]' : 'bg-[#0F172A] text-white'
                      }`}>
                        <i className={`fas ${getActivityIcon(t)}`}></i>
                      </div>
                      <div className="max-w-xs">
                        <p className="text-lg font-bold text-[#0F172A] tracking-tight line-clamp-2">{t.description}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-12 py-10 text-center">
                    <span className={`px-5 py-2 rounded-full text-[10px] font-black uppercase tracking-widest ${getCategoryStyles(t)}`}>
                      {getCategoryLabel(t)}
                    </span>
                  </td>
                  <td className="px-12 py-10 text-center">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-[#0F172A]">{formatDate(t.timestamp)}</span>
                      <span className="text-[10px] font-black text-[#94A3B8] uppercase tracking-widest">{formatTime(t.timestamp)}</span>
                    </div>
                  </td>
                  <td className="px-12 py-10 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <span className={`text-2xl font-black italic ${t.amount >= 0 && t.type === 'deposit' ? 'text-[#22C55E]' : 'text-[#0F172A]'}`}>
                        {t.type === 'deposit' ? `+${t.amount}` : `-${t.amount}`}
                      </span>
                      <i className="fas fa-coins text-yellow-500 text-sm"></i>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

// Helpers
const getActivityIcon = (t: Transaction) => {
  if (t.type === 'deposit') return 'fa-recycle';
  if (t.type === 'purchase') return 'fa-bottle-water';
  if (t.type === 'withdrawal' || t.type === 'transfer') return 'fa-money-bill-transfer';
  return 'fa-star';
};

const getCategoryLabel = (t: Transaction) => {
  if (t.type === 'purchase') return 'PURCHASE';
  if (t.type === 'deposit') {
    if (t.description.toLowerCase().includes('plastic')) return 'PLASTIC';
    if (t.description.toLowerCase().includes('metal')) return 'METAL';
    if (t.description.toLowerCase().includes('glass')) return 'GLASS';
    return 'RECYCLE';
  }
  if (t.type === 'withdrawal') return 'CASHOUT';
  if (t.type === 'redemption') return 'VOUCHER';
  return 'GENERAL';
};

const getCategoryStyles = (t: Transaction) => {
  const label = getCategoryLabel(t);
  switch (label) {
    case 'PURCHASE': return 'bg-[#F1F5F9] text-[#94A3B8]';
    case 'PLASTIC': return 'bg-[#F0FDF4] text-[#22C55E]';
    case 'METAL': return 'bg-[#FEFCE8] text-[#EAB308]';
    case 'GLASS': return 'bg-[#F0F9FF] text-[#0EA5E9]';
    case 'CASHOUT': return 'bg-[#FFF1F2] text-[#F43F5E]';
    default: return 'bg-[#F1F5F9] text-[#94A3B8]';
  }
};

const formatDate = (ts: number) => {
  const d = new Date(ts);
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
};

const formatTime = (ts: number) => {
  const d = new Date(ts);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
};

export default History;
