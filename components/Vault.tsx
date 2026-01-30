
import React, { useState, useMemo } from 'react';
import { Transaction, Voucher } from '../types';
import { MOCK_REWARDS } from '../constants';

interface VaultProps {
  transactions: Transaction[];
  vouchers: Voucher[];
  balance: number;
  onRedeem: (voucher: Voucher) => void;
}

type FilterCategory = 'All' | 'Food' | 'Shopping' | 'Mall';
type FilterActivity = 'all' | 'recycle' | 'redeem' | 'cashout';

const Vault: React.FC<VaultProps> = ({ transactions, vouchers, balance, onRedeem }) => {
  const [activeTab, setActiveTab] = useState<'history' | 'redeem' | 'vouchers'>('redeem');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [activityFilter, setActivityFilter] = useState<FilterActivity>('all');

  const filteredRewards = useMemo(() => {
    return MOCK_REWARDS.filter(r => activeCategory === 'All' || r.category === activeCategory);
  }, [activeCategory]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(t => {
      if (activityFilter === 'all') return true;
      if (activityFilter === 'recycle') return t.type === 'deposit';
      if (activityFilter === 'redeem') return t.type === 'purchase' || t.type === 'redemption';
      if (activityFilter === 'cashout') return t.type === 'withdrawal' || t.type === 'transfer';
      return true;
    });
  }, [transactions, activityFilter]);

  return (
    <div className="flex flex-col gap-10 animate-in fade-in duration-700">
      {/* Rewards Catalog Header Section */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
        <div>
          <div className="inline-block">
            <h2 className="heading-italic text-5xl italic text-white tracking-tighter leading-none">
              <span className="bg-[#3B82F6] px-4 py-2 block mb-1">REWARDS</span>
              <span className="bg-[#3B82F6] px-4 py-2 block">CATALOG</span>
            </h2>
          </div>
          <p className="bg-[#3B82F6] text-white px-4 py-1.5 text-xs font-bold mt-4 inline-block">
            Spend your recycling earnings on local shopping & food brands.
          </p>
        </div>

        {/* Category Filters - Styled like the reference */}
        {activeTab === 'redeem' && (
          <div className="flex bg-white border border-[#E2E8F0] p-1.5 rounded-[1.5rem] shadow-sm self-start md:self-center">
            {['All', 'Food', 'Shopping', 'Mall'].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat as any)}
                className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  activeCategory === cat 
                    ? 'bg-[#0F172A] text-white shadow-lg' 
                    : 'text-[#3B82F6] hover:bg-[#F1F5F9]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Internal Navigation Tabs */}
      <div className="flex gap-4 border-b border-[#E2E8F0] pb-2">
        <button 
          onClick={() => setActiveTab('redeem')}
          className={`text-[11px] font-black uppercase tracking-[0.2em] pb-3 px-2 transition-all relative ${
            activeTab === 'redeem' ? 'text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#0F172A]'
          }`}
        >
          Catalog
          {activeTab === 'redeem' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#3B82F6] rounded-t-full"></div>}
        </button>
        <button 
          onClick={() => setActiveTab('vouchers')}
          className={`text-[11px] font-black uppercase tracking-[0.2em] pb-3 px-2 transition-all relative ${
            activeTab === 'vouchers' ? 'text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#0F172A]'
          }`}
        >
          My Coupons ({vouchers.length})
          {activeTab === 'vouchers' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#3B82F6] rounded-t-full"></div>}
        </button>
        <button 
          onClick={() => setActiveTab('history')}
          className={`text-[11px] font-black uppercase tracking-[0.2em] pb-3 px-2 transition-all relative ${
            activeTab === 'history' ? 'text-[#3B82F6]' : 'text-[#94A3B8] hover:text-[#0F172A]'
          }`}
        >
          Transactions
          {activeTab === 'history' && <div className="absolute bottom-0 left-0 w-full h-1 bg-[#3B82F6] rounded-t-full"></div>}
        </button>
      </div>

      {activeTab === 'redeem' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 animate-in slide-in-from-bottom-6">
          {filteredRewards.map(reward => (
            <RewardCard 
              key={reward.id} 
              reward={reward} 
              balance={balance} 
              onRedeem={() => onRedeem(reward)} 
            />
          ))}
        </div>
      )}

      {activeTab === 'vouchers' && (
        <div className="flex flex-col gap-6 animate-in slide-in-from-right-8">
          {vouchers.length === 0 ? (
            <div className="p-20 text-center bg-white rounded-[3rem] border border-[#E2E8F0] opacity-50">
               <i className="fas fa-ticket text-5xl text-[#94A3B8] mb-6 block"></i>
               <p className="text-[10px] font-black uppercase tracking-[0.4em]">Vault currently empty</p>
            </div>
          ) : (
            vouchers.map((v, i) => (
              <div key={i} className="bg-white p-8 rounded-[2.5rem] border border-[#E2E8F0] shadow-sm flex flex-col md:flex-row justify-between items-center gap-6 group hover:border-[#3B82F6]/30 transition-all">
                <div className="flex items-center gap-6">
                   <div className="w-16 h-16 rounded-2xl bg-[#F1F5F9] flex items-center justify-center">
                      <i className="fas fa-qrcode text-3xl text-[#3B82F6]"></i>
                   </div>
                   <div>
                      <h4 className="heading-italic text-2xl italic text-[#0F172A]">{v.brand}</h4>
                      <p className="text-sm font-bold text-[#94A3B8] uppercase tracking-widest">{v.value} Credit</p>
                   </div>
                </div>
                <div className="bg-[#F8F9FB] border-2 border-dashed border-[#E2E8F0] px-8 py-4 rounded-2xl font-mono text-xl font-bold tracking-[0.3em] text-[#0F172A] group-hover:bg-[#3B82F6]/5 group-hover:border-[#3B82F6]/20 transition-all">
                  {v.code}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'history' && (
        <div className="bg-white rounded-[3rem] border border-[#E2E8F0] p-10 shadow-sm animate-in slide-in-from-left-8">
          <div className="flex justify-between items-center mb-10">
            <h3 className="heading-italic text-xl italic">Activity Log</h3>
            <div className="flex gap-2">
               {['all', 'recycle', 'redeem'].map(f => (
                 <button 
                  key={f}
                  onClick={() => setActivityFilter(f as any)}
                  className={`px-4 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    activityFilter === f ? 'bg-[#3B82F6] text-white' : 'bg-[#F1F5F9] text-[#94A3B8] hover:text-[#0F172A]'
                  }`}
                 >
                   {f}
                 </button>
               ))}
            </div>
          </div>
          <div className="flex flex-col gap-4">
            {filteredTransactions.map(t => (
              <div key={t.id} className="flex justify-between items-center py-4 border-b border-[#F1F5F9] last:border-0 group">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm ${
                    t.type === 'deposit' ? 'bg-[#F0FDF4] text-[#22C55E]' : 'bg-[#F1F5F9] text-[#3B82F6]'
                  }`}>
                    <i className={`fas ${t.type === 'deposit' ? 'fa-recycle' : 'fa-ticket'}`}></i>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#0F172A] group-hover:text-[#3B82F6] transition-colors">{t.description}</p>
                    <p className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest">{new Date(t.timestamp).toLocaleDateString()}</p>
                  </div>
                </div>
                <span className={`text-lg font-black italic ${t.type === 'deposit' ? 'text-[#22C55E]' : 'text-red-500'}`}>
                  {t.type === 'deposit' ? '+' : '-'}{t.amount}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const RewardCard: React.FC<{ reward: Voucher; balance: number; onRedeem: () => void }> = ({ reward, balance, onRedeem }) => {
  return (
    <div className="bg-white rounded-[2.5rem] border border-[#E2E8F0] shadow-sm flex flex-col group overflow-hidden hover:shadow-2xl hover:shadow-[#3B82F6]/5 transition-all duration-500">
      {/* Visual Header */}
      <div className="aspect-[16/10] relative overflow-hidden">
        <img 
          src={reward.image} 
          alt={reward.brand} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
        />
        <div className="absolute top-6 right-6">
          <span className="bg-white px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-[0.2em] text-[#0F172A] shadow-lg">
            {reward.category}
          </span>
        </div>
      </div>

      {/* Reward Content */}
      <div className="p-8 flex flex-col flex-1">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-2xl font-black text-[#0F172A] tracking-tighter">{reward.brand}</h3>
          <span className="text-2xl font-black text-[#0F172A] italic">{reward.value}</span>
        </div>
        <p className="text-[#94A3B8] text-sm font-medium mb-10">{reward.description}</p>
        
        <div className="mt-auto pt-6 border-t border-[#F1F5F9] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <i className="fas fa-coins text-yellow-500 text-lg"></i>
            <span className="text-xl font-black italic text-[#0F172A]">{reward.cost} Coins</span>
          </div>
          <button 
            onClick={onRedeem}
            disabled={balance < reward.cost}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all haptic-active ${
              balance >= reward.cost 
                ? 'bg-[#F1F5F9] text-[#94A3B8] hover:bg-[#3B82F6] hover:text-white' 
                : 'bg-gray-50 text-gray-300 cursor-not-allowed'
            }`}
          >
            VIEW DETAIL
          </button>
        </div>
      </div>
    </div>
  );
};

export default Vault;
