
import React, { useState, useEffect } from 'react';
import { Icon } from './Icon.tsx';
import { Logo } from './Logo.tsx';

interface StreakRewardsProps {
  streakCount: number;
  onClaim?: () => void;
}

export const StreakRewards: React.FC<StreakRewardsProps> = ({ streakCount, onClaim }) => {
  const [showModal, setShowModal] = useState(false);
  const milestone = 7;
  const progress = Math.min((streakCount / milestone) * 100, 100);

  useEffect(() => {
    if (streakCount === milestone) {
      const claimed = localStorage.getItem('nova_reward_7day_claimed');
      if (!claimed) {
        setShowModal(true);
      }
    }
  }, [streakCount]);

  const handleClaim = () => {
    localStorage.setItem('nova_reward_7day_claimed', 'true');
    setShowModal(false);
    if (onClaim) onClaim();
  };

  return (
    <>
      <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 group hover:border-blue-500/30 transition-all">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <div className="relative">
              <Icon name="zap" size={14} className={`${streakCount > 0 ? 'text-orange-500 animate-pulse' : 'text-slate-600'}`} />
              {streakCount > 0 && <div className="absolute inset-0 bg-orange-500 blur-sm opacity-50 animate-ping"></div>}
            </div>
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Active Streak</span>
          </div>
          <span className="text-xs font-black text-white">{streakCount} Days</span>
        </div>
        
        <div className="relative h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-white/5">
          <div 
            className="absolute inset-y-0 left-0 bg-gradient-to-r from-orange-500 via-blue-500 to-purple-600 transition-all duration-1000"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
        
        <div className="flex justify-between mt-2">
           <span className="text-[8px] font-bold text-slate-600 uppercase tracking-widest">Day 1</span>
           <span className="text-[8px] font-bold text-blue-400 uppercase tracking-widest">Milestone: {milestone} Days</span>
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-[300] flex items-center justify-center p-6 bg-black/80 backdrop-blur-xl animate-in fade-in duration-500">
          <div className="relative w-full max-w-lg bg-[#020617] border border-blue-500/20 rounded-[40px] p-10 text-center shadow-[0_0_100px_rgba(37,99,235,0.2)]">
            <div className="absolute inset-0 overflow-hidden pointer-events-none rounded-[40px]">
               <div className="absolute top-0 left-0 w-full h-full bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.1)_0%,transparent_70%)] animate-pulse"></div>
            </div>

            <div className="relative z-10 flex flex-col items-center">
              <div className="w-24 h-24 bg-blue-600/10 rounded-full flex items-center justify-center mb-8 border border-blue-500/20 shadow-2xl">
                 <Icon name="sparkles" size={48} className="text-blue-400 animate-bounce" />
              </div>
              
              <h2 className="text-4xl font-black text-white tracking-tighter mb-4 uppercase">Elite Loyalty Unlocked.</h2>
              <p className="text-slate-400 text-lg mb-8 leading-relaxed">
                Congratulations. You have maintained consistency for <span className="text-white font-bold">7 consecutive days</span>.
                You are now granted <span className="text-blue-400 font-bold uppercase tracking-widest">Omega Elite Status</span>.
              </p>

              <div className="grid grid-cols-2 gap-4 w-full mb-10">
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <Icon name="shield" size={24} className="text-blue-400 mx-auto mb-2" />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Elite Badge</p>
                </div>
                <div className="bg-white/5 p-6 rounded-3xl border border-white/5">
                  <Icon name="zap" size={24} className="text-purple-400 mx-auto mb-2" />
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Priority Core</p>
                </div>
              </div>

              <button 
                onClick={handleClaim}
                className="w-full py-6 bg-white text-black font-black text-sm uppercase tracking-[0.3em] rounded-2xl hover:bg-blue-50 transition-all shadow-2xl active:scale-95"
              >
                Claim Rewards
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
