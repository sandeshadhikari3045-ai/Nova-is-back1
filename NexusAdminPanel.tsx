
import React, { useState } from 'react';
import { Icon } from './Icon.tsx';
import { User, UserRank } from '../types.ts';

interface NexusAdminPanelProps {
  user: User;
  onForceUnlockPlus: () => void;
  onOpenDashboard?: () => void;
}

export const NexusAdminPanel: React.FC<NexusAdminPanelProps> = ({ user, onForceUnlockPlus, onOpenDashboard }) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Accessible to anyone with Admin or Owner privileges
  const isPrivileged = user.rank === UserRank.ADMIN || user.rank === UserRank.OWNER;
  if (!isPrivileged) return null;

  return (
    <div className="w-full bg-[#020617] border-b border-blue-500/50 text-white z-[100] relative transition-all duration-300 ease-in-out shadow-[0_10px_30px_rgba(0,0,0,0.5)]">
      <div className="max-w-[1600px] mx-auto px-4 h-12 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="w-2.5 h-2.5 rounded-full bg-blue-500 animate-pulse shadow-[0_0_12px_rgba(59,130,246,1)]"></div>
              <div className="absolute inset-0 bg-blue-400 rounded-full blur-sm animate-ping opacity-40"></div>
            </div>
            <span className="mono text-[11px] font-black uppercase tracking-[0.3em] text-blue-400">Nova Administrative Nexus</span>
          </div>
          
          <div className="h-5 w-px bg-white/10"></div>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={onOpenDashboard}
              className="flex items-center gap-2 px-4 py-1.5 bg-purple-600/10 hover:bg-purple-600/20 border border-purple-500/30 rounded-xl transition-all group"
            >
              <Icon name="terminal" size={14} className="text-purple-400 group-hover:scale-110 transition-transform" />
              <span className="mono text-[10px] font-black uppercase tracking-widest text-purple-100">Open User Matrix</span>
            </button>

            {user.tier === 'FREE' && (
              <button 
                onClick={onForceUnlockPlus}
                className="flex items-center gap-2 px-4 py-1.5 bg-blue-600 hover:bg-blue-500 border border-blue-400/50 rounded-xl transition-all shadow-lg shadow-blue-900/20 active:scale-95"
              >
                <Icon name="zap" size={14} className="text-white animate-pulse" />
                <span className="mono text-[10px] font-black uppercase tracking-widest">Instant Plus Unlock</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 mr-4">
            <span className="mono text-[9px] text-slate-500 uppercase tracking-widest">Rank:</span>
            <span className={`mono text-[10px] font-bold px-2 py-0.5 rounded border uppercase tracking-widest ${user.rank === UserRank.OWNER ? 'border-yellow-500/50 text-yellow-400 bg-yellow-500/5' : 'border-red-500/50 text-red-400 bg-red-500/5'}`}>
              {user.rank}
            </span>
          </div>
          
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className={`p-2 hover:bg-white/5 rounded-xl transition-all duration-300 ${isExpanded ? 'bg-white/10' : ''}`}
          >
            <Icon name="settings" size={16} className={`text-slate-400 transition-transform duration-500 ${isExpanded ? 'rotate-180 text-white' : ''}`} />
          </button>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-[#020617] border-t border-white/5 p-6 animate-in slide-in-from-top-4 duration-300">
          <div className="max-w-[1600px] mx-auto grid grid-cols-1 sm:grid-cols-4 gap-6">
            <div className="p-4 bg-slate-900/50 border border-white/5 rounded-2xl space-y-3">
              <p className="mono text-[9px] text-slate-500 uppercase tracking-widest">Inference Core 01</p>
              <div className="flex items-center justify-between">
                <span className="mono text-[12px] text-white font-bold">Gemini 3 Flash</span>
                <span className="text-[9px] px-2 py-0.5 bg-green-500/20 text-green-400 rounded-md font-black uppercase border border-green-500/20">Active</span>
              </div>
            </div>
            
            <div className="p-4 bg-slate-900/50 border border-white/5 rounded-2xl space-y-3">
              <p className="mono text-[9px] text-slate-500 uppercase tracking-widest">Network Latency</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1 items-end h-6">
                   {[...Array(8)].map((_, i) => (
                     <div key={i} className="w-1 bg-blue-500/50 rounded-full" style={{ height: `${20 + Math.random() * 80}%` }}></div>
                   ))}
                </div>
                <span className="mono text-[12px] text-blue-400 font-bold tracking-tighter">0.08ms</span>
              </div>
            </div>

            <div className="p-4 bg-slate-900/50 border border-white/5 rounded-2xl space-y-3">
              <p className="mono text-[9px] text-slate-500 uppercase tracking-widest">System Load</p>
              <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-blue-500 to-purple-500 w-[32%]"></div>
              </div>
              <div className="flex justify-between items-center">
                <span className="mono text-[10px] text-slate-500 font-bold uppercase tracking-widest">Operational</span>
                <span className="mono text-[11px] text-white font-black">32%</span>
              </div>
            </div>

            <div className="flex items-center justify-center p-4 border border-blue-500/20 border-dashed rounded-2xl">
               <div className="text-center">
                 <p className="mono text-[9px] text-blue-400 font-black uppercase tracking-[0.4em] mb-1">Developer Sandbox</p>
                 <p className="mono text-[8px] text-slate-600 uppercase tracking-widest">Build v3.2.0-STABLE</p>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
