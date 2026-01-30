
import React from 'react';

interface HeaderProps {
  balance: number;
  onLogout: () => void;
  isGuest?: boolean;
  onSignIn?: () => void;
}

const Header: React.FC<HeaderProps> = ({ balance, onLogout, isGuest, onSignIn }) => {
  return (
    <header className="pt-8 pb-4 px-8 flex justify-between items-center sticky top-0 bg-[#020202]/80 backdrop-blur-md z-30 border-b border-white/5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center emerald-glow rotate-12">
          <i className="fas fa-recycle text-black text-xl"></i>
        </div>
        <div>
          <h1 className="heading-italic text-2xl tracking-tighter leading-none">EcoVend</h1>
          <p className="text-[10px] text-emerald-400 tracking-[0.3em] uppercase opacity-80 font-bold">Node Session v3.0</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {!isGuest ? (
          <>
            <div className="hidden sm:flex flex-col items-end mr-2">
              <span className="text-[9px] text-emerald-400/50 uppercase font-black tracking-widest">Active Balance</span>
              <span className="text-lg font-black text-white italic">
                <i className="fas fa-coins text-emerald-400 mr-1.5"></i>
                {balance}
              </span>
            </div>
            <div className="w-[1px] h-8 bg-white/10 mx-2"></div>
            <button 
              onClick={() => {
                if (confirm("Terminate Session Node?")) onLogout();
              }}
              className="w-10 h-10 rounded-xl glass border-red-500/20 flex items-center justify-center hover:bg-red-500/10 transition-colors group haptic-active"
              title="Logout"
            >
              <i className="fas fa-power-off text-gray-500 group-hover:text-red-500 text-sm"></i>
            </button>
          </>
        ) : (
          <button 
            onClick={onSignIn}
            className="bg-white text-black px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-all haptic-active shadow-xl"
          >
            Authorize Account
          </button>
        )}
      </div>
    </header>
  );
};

export default Header;
