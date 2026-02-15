
import React from 'react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  AreaChart, 
  Area 
} from 'recharts';
import { Icon } from './Icon.tsx';

const mockActivityData = [
  { name: 'Mon', usage: 45, items: 12 },
  { name: 'Tue', usage: 52, items: 15 },
  { name: 'Wed', usage: 38, items: 8 },
  { name: 'Thu', usage: 65, items: 22 },
  { name: 'Fri', usage: 48, items: 18 },
  { name: 'Sat', usage: 22, items: 5 },
  { name: 'Sun', usage: 15, items: 3 },
];

export const Dashboard: React.FC = () => {
  return (
    <div className="h-full overflow-y-auto p-8 space-y-8 bg-slate-950">
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-bold text-white tracking-tight">Intelligence Dashboard</h2>
          <p className="text-slate-400">Activity overview and model efficiency.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Messages Sent', value: '1,429', delta: '+12%', icon: 'chat', color: 'text-blue-400', bg: 'bg-blue-500/10' },
          { label: 'Files Analyzed', value: '412', delta: '+8.2%', icon: 'fileText', color: 'text-purple-400', bg: 'bg-purple-500/10' },
          { label: 'Images Generated', value: '86', delta: '+4%', icon: 'sparkles', color: 'text-yellow-400', bg: 'bg-yellow-500/10' },
        ].map((stat, i) => (
          <div key={i} className="bg-slate-900 border border-white/5 p-6 rounded-[24px] shadow-sm hover:border-white/10 transition-all group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-125 transition-transform">
               <Icon name={stat.icon as any} size={80} />
            </div>
            <div className="flex items-start justify-between mb-4 relative z-10">
              <div className={`p-3 rounded-xl ${stat.bg} ${stat.color}`}>
                <Icon name={stat.icon as any} size={24} />
              </div>
              <span className={`text-[10px] font-bold px-3 py-1 rounded-full bg-slate-950 border border-white/5 text-slate-400 uppercase tracking-widest`}>
                {stat.delta}
              </span>
            </div>
            <h4 className="text-slate-500 text-xs font-bold uppercase tracking-wider relative z-10">{stat.label}</h4>
            <p className="text-3xl font-bold text-white mt-2 tracking-tight relative z-10">{stat.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-white/5 rounded-[32px] p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white flex items-center gap-3">
              <Icon name="trendingUp" size={20} className="text-blue-400" />
              Intelligence Usage
            </h3>
            <div className="flex gap-2">
              <span className="text-[10px] font-bold text-slate-500 bg-slate-950 px-3 py-1 rounded-full uppercase">Last 7 Days</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={mockActivityData}>
                <defs>
                  <linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="usage" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorUsage)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900 border border-white/5 rounded-[32px] p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-lg font-bold text-white flex items-center gap-3">
              <Icon name="cpu" size={20} className="text-purple-400" />
              Inference Velocity
            </h3>
            <div className="flex gap-2">
              <span className="text-[10px] font-bold text-slate-500 bg-slate-950 px-3 py-1 rounded-full uppercase">Real-time</span>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={mockActivityData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="name" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '12px', fontSize: '12px' }}
                  itemStyle={{ color: '#a855f7' }}
                />
                <Bar dataKey="items" fill="#a855f7" radius={[6, 6, 0, 0]} barSize={32} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
