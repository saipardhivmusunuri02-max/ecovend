
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface ImpactProps {
  impact: { co2Saved: number; waterSaved: number };
  weight: number;
}

const ImpactDashboard: React.FC<ImpactProps> = ({ impact, weight }) => {
  const chartData = [
    { name: 'Jan', val: 4 },
    { name: 'Feb', val: 7 },
    { name: 'Mar', val: 5 },
    { name: 'Apr', val: 12 },
    { name: 'May', val: weight },
  ];

  return (
    <div className="flex flex-col gap-6">
      <div className="text-center">
        <h2 className="heading-italic text-3xl italic">Eco Dashboard</h2>
        <p className="text-emerald-400 text-[10px] font-bold tracking-widest uppercase opacity-80">Planetary Health Metrics</p>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard 
          icon="fa-cloud-arrow-down" 
          label="CO2 Offset" 
          value={`${impact.co2Saved.toFixed(1)}kg`} 
          color="text-emerald-400" 
          sub="Carbon Reduction"
        />
        <StatCard 
          icon="fa-droplet" 
          label="Water Saved" 
          value={`${Math.round(impact.waterSaved)}L`} 
          color="text-blue-400" 
          sub="H2O Preservation"
        />
        <StatCard 
          icon="fa-weight-hanging" 
          label="Recycled" 
          value={`${weight.toFixed(2)}kg`} 
          color="text-purple-400" 
          sub="Net Mass Diverted"
        />
        <StatCard 
          icon="fa-star" 
          label="Eco Rank" 
          value="#1,204" 
          color="text-yellow-400" 
          sub="Global Leaderboard"
        />
      </div>

      <div className="glass p-8 rounded-[3rem] h-64 border-emerald-500/10">
        <h3 className="text-[10px] uppercase font-black text-gray-500 tracking-[0.3em] mb-6">Recycling Velocity (KG)</h3>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <XAxis dataKey="name" stroke="#555" fontSize={10} axisLine={false} tickLine={false} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#111', border: '1px solid #333', borderRadius: '12px' }}
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            />
            <Bar dataKey="val" radius={[8, 8, 0, 0]}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={index === chartData.length - 1 ? '#10b981' : '#333'} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="glass p-8 rounded-[3rem] border-blue-500/10 flex items-center gap-6">
        <div className="w-16 h-16 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-400 text-2xl border border-blue-500/20">
          <i className="fas fa-certificate"></i>
        </div>
        <div>
          <h4 className="heading-italic italic text-xl">Silver Guardian</h4>
          <p className="text-gray-400 text-xs mt-1">Collect 5kg more to unlock <span className="text-blue-400 font-bold">Gold Preserver</span> status.</p>
        </div>
      </div>
    </div>
  );
};

const StatCard: React.FC<{ icon: string; label: string; value: string; color: string; sub: string }> = ({ icon, label, value, color, sub }) => (
  <div className="glass p-6 rounded-[2.5rem] flex flex-col gap-2 hover:bg-white/5 transition-all">
    <div className="flex items-center gap-3">
      <i className={`fas ${icon} ${color} text-sm opacity-70`}></i>
      <span className="text-[9px] uppercase font-black text-gray-500 tracking-widest">{label}</span>
    </div>
    <span className={`text-2xl font-black italic ${color}`}>{value}</span>
    <span className="text-[8px] uppercase font-bold text-white/30 tracking-widest">{sub}</span>
  </div>
);

export default ImpactDashboard;
