
import React from 'react';

interface LandingProps {
  onSelectAction: (action: 'scan' | 'shop') => void;
  onSignIn: () => void;
}

const Landing: React.FC<LandingProps> = ({ onSelectAction, onSignIn }) => {
  return (
    <div className="fixed inset-0 bg-[#020202] z-[80] flex flex-col overflow-hidden">
      {/* Top Header Bar */}
      <div className="absolute top-8 left-0 w-full px-12 flex justify-between items-center z-[90]">
        <div className="flex items-center gap-4 glass py-3 px-6 rounded-2xl border-white/5">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center emerald-glow">
            <i className="fas fa-leaf text-black text-xl"></i>
          </div>
          <div>
            <h1 className="heading-italic text-xl tracking-tighter leading-none text-white">
              EcoVend <span className="text-emerald-400">AI</span>
            </h1>
            <p className="text-[8px] text-gray-400 tracking-[0.2em] uppercase font-black">Smart Terminal</p>
          </div>
        </div>

        <div className="flex items-center gap-4 glass py-1 px-1 pr-1 rounded-full border-white/10">
          <span className="text-[9px] text-gray-400 uppercase font-black tracking-widest pl-5 pr-2">Returning Protector?</span>
          <button 
            onClick={onSignIn}
            className="bg-white text-black px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:bg-emerald-400 transition-all haptic-active"
          >
            Sign In
          </button>
        </div>
      </div>

      {/* Main Split Content */}
      <div className="flex-1 flex flex-col md:flex-row h-full">
        {/* Vending Side */}
        <button 
          onClick={() => onSelectAction('shop')}
          className="flex-1 group relative flex flex-col items-center justify-center p-12 transition-all duration-700 hover:bg-blue-600/5 haptic-active border-r border-white/5"
        >
          <div className="absolute inset-0 bg-blue-600/0 group-hover:bg-blue-600/5 transition-all duration-700"></div>
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-28 h-28 bg-white/5 rounded-[2.5rem] flex items-center justify-center mb-16 group-hover:scale-110 transition-transform duration-500 border border-white/5 group-hover:border-blue-500/30 group-hover:blue-glow">
              <i className="fas fa-shopping-cart text-blue-500 text-4xl"></i>
            </div>
            
            <span className="text-[10px] text-blue-500/80 font-black tracking-[0.4em] uppercase mb-4">Digital Kiosk</span>
            <h2 className="heading-italic text-7xl italic leading-[0.85] text-white flex flex-col">
              Vending
              <span className="text-blue-500">Machine</span>
            </h2>
            <p className="text-gray-500 text-sm mt-8 max-w-[240px] leading-relaxed">
              Refreshments & snacks. Use coins for discounts.
            </p>
          </div>
          
          {/* Subtle bottom arrow */}
          <div className="absolute bottom-12 opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
            <i className="fas fa-arrow-right text-blue-500/50 text-xl"></i>
          </div>
        </button>

        {/* Recycle Side */}
        <button 
          onClick={() => onSelectAction('scan')}
          className="flex-1 group relative flex flex-col items-center justify-center p-12 transition-all duration-700 hover:bg-emerald-600/5 haptic-active"
        >
          <div className="absolute inset-0 bg-emerald-600/0 group-hover:bg-emerald-600/5 transition-all duration-700"></div>
          <div className="relative z-10 flex flex-col items-center text-center">
            <div className="w-28 h-28 bg-white/5 rounded-[2.5rem] flex items-center justify-center mb-16 group-hover:scale-110 transition-transform duration-500 border border-white/5 group-hover:border-emerald-500/30 group-hover:emerald-glow">
              <i className="fas fa-recycle text-emerald-500 text-4xl"></i>
            </div>
            
            <span className="text-[10px] text-emerald-500/80 font-black tracking-[0.4em] uppercase mb-4">Sustainable Hub</span>
            <h2 className="heading-italic text-7xl italic leading-[0.85] text-white flex flex-col">
              Recycle
              <span className="text-emerald-500">Hub</span>
            </h2>
            <p className="text-gray-500 text-sm mt-8 max-w-[240px] leading-relaxed">
              Deposit containers & earn rewards via Vision AI.
            </p>
          </div>

          <div className="absolute bottom-12 opacity-0 group-hover:opacity-100 transition-all transform translate-y-4 group-hover:translate-y-0">
            <i className="fas fa-arrow-right text-emerald-500/50 text-xl"></i>
          </div>
        </button>
      </div>

      {/* Footer Branding */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 opacity-20">
        <p className="text-[9px] font-black uppercase tracking-[0.8em] text-white">Neural Processing Unit Active</p>
      </div>
    </div>
  );
};

export default Landing;
