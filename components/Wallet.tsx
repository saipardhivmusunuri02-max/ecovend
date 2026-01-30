
import React, { useState, useMemo } from 'react';
import { Transaction } from '../types';
import { COIN_TO_INR_RATIO } from '../constants';

interface WalletProps {
  balance: number;
  transactions: Transaction[];
  onWithdraw: (coins: number, method: string, address: string) => void;
  onTransfer: (coins: number, recipient: string) => void;
}

const Wallet: React.FC<WalletProps> = ({ balance, transactions, onWithdraw }) => {
  const [method, setMethod] = useState<'UPI' | 'Direct' | 'Paytm' | 'Amazon'>('UPI');
  const [withdrawAmount, setWithdrawAmount] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);

  const cashEquivalent = Math.floor(balance * COIN_TO_INR_RATIO);
  const finalPayout = withdrawAmount * COIN_TO_INR_RATIO;

  const handleWithdraw = () => {
    if (withdrawAmount <= 0) return alert("Enter a valid amount.");
    if (withdrawAmount > balance) return alert("Insufficient balance.");

    setIsProcessing(true);
    setTimeout(() => {
      onWithdraw(withdrawAmount, method, "Primary Linked Account");
      setIsProcessing(false);
      setShowSuccess(true);
      setWithdrawAmount(0);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 2000);
  };

  const recentPayouts = useMemo(() => 
    transactions.filter(t => t.type === 'withdrawal' || t.type === 'transfer').slice(0, 5),
    [transactions]
  );

  return (
    <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-6 duration-700 h-full">
      {/* Top Header Row: Dual Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Eco Balance Card */}
        <div className="bg-white rounded-[2.5rem] p-10 flex flex-col border border-[#E2E8F0] shadow-sm group">
          <div className="flex justify-between items-start mb-8">
            <span className="text-[11px] font-black text-[#94A3B8] uppercase tracking-[0.3em]">Eco-Balance</span>
            <span className="text-[9px] font-bold text-[#22C55E] bg-emerald-50 px-3 py-1 rounded-full uppercase tracking-widest">Active</span>
          </div>
          <div className="flex items-center gap-5">
            <div className="relative">
               <i className="fas fa-coins text-4xl text-yellow-500"></i>
               <div className="absolute inset-0 bg-yellow-400/20 blur-xl rounded-full"></div>
            </div>
            <span className="text-8xl font-black italic text-[#0F172A] leading-none group-hover:scale-105 transition-transform duration-500">
              {balance}
            </span>
          </div>
        </div>

        {/* Cash Equivalent Card */}
        <div className="bg-white rounded-[2.5rem] p-10 flex flex-col border border-[#E2E8F0] shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-400/5 blur-[80px] rounded-full"></div>
          <div className="flex justify-between items-start mb-8">
            <span className="text-[11px] font-black text-[#94A3B8] uppercase tracking-[0.3em]">Cash Equivalent</span>
            <span className="text-[9px] font-bold text-[#94A3B8] uppercase tracking-widest">10 Coins = ₹1.00</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="text-8xl font-black italic text-[#22C55E] leading-none group-hover:scale-105 transition-transform duration-500">
              ₹{cashEquivalent.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Control + Sidebar */}
      <div className="flex flex-col lg:flex-row gap-8 flex-1 items-stretch">
        {/* Withdraw Hub (Left) */}
        <div className="flex-1 bg-[#090B10] rounded-[3rem] p-12 flex flex-col gap-10 shadow-2xl relative overflow-hidden border border-white/5">
          <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-[#22C55E]/5 blur-[120px] rounded-full pointer-events-none"></div>
          
          <div className="flex justify-between items-center">
            <h2 className="heading-italic text-3xl italic text-white tracking-tighter uppercase">Withdrawal Hub</h2>
            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/10">
              <i className="fas fa-shield-check text-[#22C55E] text-xs"></i>
              <span className="text-[9px] font-black text-white/50 uppercase tracking-widest">Linked Node Secure</span>
            </div>
          </div>

          {/* Method Selector */}
          <div className="space-y-5">
            <label className="text-[11px] font-black text-[#4B5563] uppercase tracking-[0.2em] pl-1">Destination Network</label>
            <div className="grid grid-cols-4 gap-4">
              <MethodIcon active={method === 'UPI'} onClick={() => setMethod('UPI')} icon="fa-bolt" label="UPI" color="text-purple-400" bg="bg-white" ring="ring-[#22C55E]" />
              <MethodIcon active={method === 'Direct'} onClick={() => setMethod('Direct')} icon="fa-building-columns" label="Bank" color="text-white" bg="bg-[#1F2937]" />
              <MethodIcon active={method === 'Paytm'} onClick={() => setMethod('Paytm')} icon="fa-wallet" label="Paytm" color="text-white" bg="bg-[#1F2937]" />
              <MethodIcon active={method === 'Amazon'} onClick={() => setMethod('Amazon')} icon="fa-square-check" label="Amazon" color="text-white" bg="bg-[#1F2937]" />
            </div>
          </div>

          <div className="flex flex-col gap-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-end">
              <div className="space-y-5">
                <label className="text-[11px] font-black text-[#4B5563] uppercase tracking-[0.2em] pl-1">Coins to Withdraw</label>
                <div className="bg-[#020202] border border-white/5 rounded-3xl p-8 relative flex items-center group focus-within:ring-2 focus-within:ring-[#22C55E]/30 transition-all">
                  <input 
                    type="number" 
                    value={withdrawAmount || ''}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setWithdrawAmount(Math.min(balance, val));
                    }}
                    className="bg-transparent text-white text-5xl font-black italic outline-none w-full"
                    placeholder="0"
                  />
                  <button 
                    onClick={() => setWithdrawAmount(balance)}
                    className="absolute right-6 bg-[#1F2937] hover:bg-[#374151] px-4 py-2 rounded-xl text-[10px] font-black text-white uppercase tracking-widest transition-all"
                  >
                    MAX
                  </button>
                </div>
              </div>

              <div className="space-y-5">
                 <label className="text-[11px] font-black text-[#4B5563] uppercase tracking-[0.2em] pl-1">Settlement (INR)</label>
                 <div className="bg-[#020202] border border-white/5 rounded-3xl p-8 flex justify-between items-center group">
                   <div className="flex flex-col">
                      <span className="text-5xl font-black italic text-[#22C55E]">₹{finalPayout.toFixed(2)}</span>
                   </div>
                   <i className="fas fa-arrows-rotate text-[#1F2937] text-2xl group-hover:rotate-180 transition-transform duration-700"></i>
                 </div>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 p-6 rounded-3xl flex items-center gap-4">
               <div className="w-10 h-10 rounded-full bg-[#22C55E]/10 flex items-center justify-center text-[#22C55E]">
                  <i className="fas fa-link"></i>
               </div>
               <div>
                  <p className="text-[10px] font-black text-white uppercase tracking-widest">Authorized Target</p>
                  <p className="text-xs text-white/40 font-mono">Primary linked {method} account</p>
               </div>
            </div>
          </div>

          <button 
            onClick={handleWithdraw}
            disabled={withdrawAmount <= 0}
            className={`w-full py-8 text-2xl heading-italic italic uppercase rounded-[2.5rem] border transition-all haptic-active mt-4 tracking-tighter shadow-2xl ${
              withdrawAmount > 0 
                ? 'bg-white text-black border-transparent hover:scale-[1.01] active:scale-[0.99]' 
                : 'bg-[#0F172A] text-[#1F2937] border-white/5 cursor-not-allowed'
            }`}
          >
            Authorize Withdrawal
          </button>
        </div>

        {/* Sidebar: Log & Info */}
        <div className="w-full lg:w-[450px] flex flex-col gap-8">
          <div className="bg-white rounded-[3.5rem] border border-[#E2E8F0] p-10 flex flex-col flex-1 shadow-sm h-full">
            <h3 className="heading-italic text-2xl italic text-[#0F172A] mb-12 tracking-tighter uppercase">Recent Settlements</h3>

            {recentPayouts.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-30">
                <div className="w-20 h-28 bg-[#F1F5F9] rounded-2xl mb-8 flex items-center justify-center border border-[#E2E8F0]">
                  <i className="fas fa-receipt text-4xl text-[#94A3B8]"></i>
                </div>
                <p className="text-[11px] font-black uppercase tracking-[0.3em] text-[#94A3B8]">No payout records found</p>
              </div>
            ) : (
              <div className="flex flex-col gap-4 overflow-y-auto pr-2 flex-1 scrollbar-hide">
                {recentPayouts.map(t => (
                  <div key={t.id} className="flex justify-between items-start p-5 rounded-3xl bg-[#F8FAFC] border border-[#F1F5F9] hover:border-[#3B82F6]/20 transition-all group">
                     <div className="flex items-center gap-4">
                        <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-[#94A3B8] shadow-sm border border-[#F1F5F9]">
                          <i className={`fas ${t.method === 'UPI' ? 'fa-bolt text-purple-400' : 'fa-building-columns text-gray-400'} text-lg`}></i>
                        </div>
                        <div>
                           <p className="text-xs font-bold text-[#0F172A]">{t.method} Payout</p>
                           <p className="text-[10px] text-[#94A3B8] font-black uppercase tracking-widest mt-0.5">
                             {new Date(t.timestamp).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                           </p>
                        </div>
                     </div>
                     <span className="text-lg font-black italic text-[#22C55E]">₹{(t.amount * COIN_TO_INR_RATIO).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-8 pt-8 border-t border-[#F1F5F9]">
              <div className="bg-[#F0FDF4] rounded-3xl p-6 border border-emerald-100 flex items-start gap-4">
                 <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center text-[#22C55E] shadow-sm shrink-0">
                    <i className="fas fa-info-circle"></i>
                 </div>
                 <div className="space-y-1">
                   <p className="text-[10px] font-black text-[#065F46] uppercase tracking-widest">Payout Policy</p>
                   <p className="text-[11px] text-[#065F46]/70 leading-relaxed font-medium">
                     Withdrawals are processed instantly to your default linked account. No secondary ID required.
                   </p>
                 </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Full Screen Overlays */}
      {isProcessing && (
        <div className="fixed inset-0 z-[200] bg-[#020202]/95 backdrop-blur-2xl flex flex-col items-center justify-center p-8 text-center">
          <div className="w-24 h-24 border-4 border-[#22C55E] border-t-transparent rounded-full animate-spin mb-8 shadow-[0_0_40px_rgba(34,197,94,0.3)]"></div>
          <h2 className="heading-italic text-3xl italic text-white tracking-widest animate-pulse uppercase">Initiating Settlement</h2>
          <p className="text-gray-500 text-[10px] font-black uppercase tracking-[0.5em] mt-4">Syncing with EcoVend Cloud Gateway</p>
        </div>
      )}

      {showSuccess && (
        <div className="fixed inset-0 z-[200] bg-[#22C55E] flex flex-col items-center justify-center p-8 text-center animate-in zoom-in duration-300">
          <div className="w-32 h-32 bg-white rounded-full flex items-center justify-center mb-8 shadow-2xl animate-bounce">
            <i className="fas fa-check text-[#22C55E] text-5xl"></i>
          </div>
          <h2 className="heading-italic text-white text-6xl italic mb-4 uppercase tracking-tighter">Settlement OK</h2>
          <p className="text-emerald-900 text-sm font-black uppercase tracking-[0.3em] opacity-80">Funds Dispatched to your {method} account</p>
        </div>
      )}
    </div>
  );
};

const MethodIcon: React.FC<{ active: boolean; onClick: () => void; icon: string; label: string; color: string; bg: string; ring?: string }> = ({ active, onClick, icon, label, color, bg, ring }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center justify-center p-5 rounded-[2rem] border transition-all haptic-active ${
      active 
        ? `${bg} border-transparent ring-4 ${ring} scale-105 shadow-2xl` 
        : `bg-[#1F2937] border-white/5 opacity-40 hover:opacity-100 hover:border-white/10`
    }`}
  >
    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-4 ${active ? 'bg-[#F3E8FF]' : 'bg-[#111827]'}`}>
       <i className={`fas ${icon} text-xl ${active ? 'text-purple-600' : color}`}></i>
    </div>
    <span className={`text-[10px] font-black uppercase tracking-widest ${active ? 'text-[#0F172A]' : 'text-[#4B5563]'}`}>{label}</span>
  </button>
);

export default Wallet;
