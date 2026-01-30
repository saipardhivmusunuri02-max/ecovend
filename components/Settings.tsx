
import React from 'react';
import { NotificationSettings } from '../types';
import { requestNotificationPermission } from '../notificationService';

interface SettingsProps {
  settings: NotificationSettings;
  onUpdateSettings: (settings: NotificationSettings) => void;
}

const Settings: React.FC<SettingsProps> = ({ settings, onUpdateSettings }) => {
  const toggleSetting = (key: keyof NotificationSettings) => {
    onUpdateSettings({
      ...settings,
      [key]: !settings[key]
    });
  };

  const handleEnableSystem = async () => {
    const granted = await requestNotificationPermission();
    if (granted) {
      alert("EcoVend notification system synchronized.");
    } else {
      alert("Access denied. Please check browser permissions.");
    }
  };

  return (
    <div className="flex flex-col gap-10 animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="space-y-2">
        <h2 className="heading-italic text-5xl italic text-[#0F172A] tracking-tighter uppercase leading-none">
          User <span className="text-[#22C55E]">Preferences</span>
        </h2>
        <p className="text-[#94A3B8] text-sm font-bold tracking-wide">
          Manage your neural link and communication alerts.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-white rounded-[3rem] border border-[#E2E8F0] p-10 flex flex-col gap-8 shadow-sm">
          <h3 className="text-xl font-black italic tracking-tighter uppercase text-[#0F172A]">Push Notifications</h3>
          
          <div className="space-y-6">
            <ToggleOption 
              label="Low Balance Alert" 
              sub="Notify when coins drop below checkout thresholds"
              active={settings.lowBalance}
              onClick={() => toggleSetting('lowBalance')}
              icon="fa-battery-quarter"
            />
            <ToggleOption 
              label="New Reward Drops" 
              sub="Alert when exclusive brand vouchers are added"
              active={settings.rewards}
              onClick={() => toggleSetting('rewards')}
              icon="fa-gift"
            />
            <ToggleOption 
              label="Transaction Receipts" 
              sub="Confirmations for deposits and shop purchases"
              active={settings.transactions}
              onClick={() => toggleSetting('transactions')}
              icon="fa-file-invoice-dollar"
            />
            <ToggleOption 
              label="Impact Milestones" 
              sub="Celebrate your CO2 and Water conservation targets"
              active={settings.impactMilestones}
              onClick={() => toggleSetting('impactMilestones')}
              icon="fa-earth-americas"
            />
          </div>

          <button 
            onClick={handleEnableSystem}
            className="mt-6 py-4 bg-[#F1F5F9] text-[#94A3B8] rounded-2xl text-[10px] font-black uppercase tracking-[0.2em] hover:bg-[#22C55E] hover:text-white transition-all haptic-active"
          >
            Sync System Permissions
          </button>
        </div>

        <div className="space-y-8">
           <div className="bg-[#0F172A] rounded-[3rem] p-10 text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#22C55E]/20 blur-[60px] rounded-full"></div>
              <h3 className="text-lg font-black italic tracking-tighter uppercase mb-4">Privacy Node</h3>
              <p className="text-xs text-gray-400 leading-relaxed font-medium">
                EcoVend uses on-device neural processing for scans. Your notification preferences are stored in your local enclave. No marketing data is shared with third-party networks without your explicit biometric signature.
              </p>
              <div className="mt-8 flex items-center gap-3 text-[#22C55E]">
                <i className="fas fa-shield-halved"></i>
                <span className="text-[10px] font-black uppercase tracking-widest">End-to-End Encrypted</span>
              </div>
           </div>

           <div className="bg-white rounded-[3rem] border border-[#E2E8F0] p-10 flex flex-col gap-6">
              <h3 className="text-lg font-black italic tracking-tighter uppercase">Appearance</h3>
              <div className="flex items-center justify-between p-4 bg-[#F8FAFC] rounded-2xl border border-[#F1F5F9]">
                <div className="flex items-center gap-3">
                   <i className="fas fa-moon text-[#94A3B8]"></i>
                   <span className="text-xs font-bold">Neo-Kiosk Mode</span>
                </div>
                <div className="w-12 h-6 bg-[#22C55E] rounded-full relative p-1 shadow-inner">
                   <div className="absolute right-1 top-1 w-4 h-4 bg-white rounded-full shadow-sm"></div>
                </div>
              </div>
              <p className="text-[9px] text-[#94A3B8] font-black uppercase tracking-widest text-center mt-2">v3.0.4 "Emerald Horizon" Edition</p>
           </div>
        </div>
      </div>
    </div>
  );
};

const ToggleOption: React.FC<{ label: string; sub: string; active: boolean; onClick: () => void; icon: string }> = ({ label, sub, active, onClick, icon }) => (
  <button 
    onClick={onClick}
    className="w-full flex items-center justify-between group haptic-active"
  >
    <div className="flex items-center gap-5">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all ${active ? 'bg-[#F0FDF4] text-[#22C55E]' : 'bg-[#F1F5F9] text-[#94A3B8]'}`}>
        <i className={`fas ${icon} text-lg`}></i>
      </div>
      <div className="text-left">
        <p className={`text-sm font-bold transition-colors ${active ? 'text-[#0F172A]' : 'text-[#94A3B8]'}`}>{label}</p>
        <p className="text-[10px] text-[#94A3B8] font-medium opacity-60">{sub}</p>
      </div>
    </div>
    <div className={`w-14 h-8 rounded-full transition-all relative p-1.5 ${active ? 'bg-[#22C55E]' : 'bg-[#E2E8F0]'}`}>
      <div className={`w-5 h-5 bg-white rounded-full shadow-md transition-all duration-300 ${active ? 'translate-x-6' : 'translate-x-0'}`}></div>
    </div>
  </button>
);

export default Settings;
