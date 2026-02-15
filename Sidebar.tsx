
import React from 'react';
import { AppMode, ChatSession, User, VoiceName, UserRank } from '../types.ts';
import { Icon } from './Icon.tsx';
import { Logo } from './Logo.tsx';

interface SidebarProps {
  currentMode: AppMode;
  setMode: (mode: AppMode) => void;
  sessions: ChatSession[];
  activeSessionId: string | null;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onDeleteSession: (id: string) => void;
  currentUser: User | null;
  onLogout: () => void;
  onUpdateVoice: (voice: VoiceName) => void;
  onShowUpgrade: () => void;
}

const RankBadge: React.FC<{ rank: UserRank }> = ({ rank }) => {
  if (rank === UserRank.USER) return null;

  const config = {
    [UserRank.OWNER]: {
      label: 'OWNER',
      bg: 'bg-gradient-to-r from-yellow-400 to-amber-600',
      text: 'text-white',
      icon: 'shield' as const,
      shadow: 'shadow-[0_0_15px_rgba(251,191,36,0.4)]'
    },
    [UserRank.ADMIN]: {
      label: 'ADMIN',
      bg: 'bg-red-600',
      text: 'text-white',
      icon: 'shield' as const,
      shadow: 'shadow-[0_0_15px_rgba(220,38,38,0.3)]'
    },
    [UserRank.USER]: { label: '', bg: '', text: '', icon: 'user' as const, shadow: '' }
  };

  const style = config[rank];

  return (
    <div className={`${style.bg} ${style.text} ${style.shadow} px-2 py-0.5 rounded-[4px] flex items-center gap-1 animate-pulse`}>
      <Icon name={style.icon} size={8} />
      <span className="text-[7px] font-black tracking-[0.2em]">{style.label}</span>
    </div>
  );
};

export const Sidebar: React.FC<SidebarProps> = ({
  currentMode,
  setMode,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onDeleteSession,
  currentUser,
  onLogout,
  onShowUpgrade
}) => {
  const isPrivileged = currentUser?.rank === UserRank.OWNER || currentUser?.rank === UserRank.ADMIN;
  const isPlus = currentUser?.tier === 'PLUS';

  return (
    <div className="flex flex-col h-full bg-white p-4">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Logo size={28} />
          <h1 className="font-bold text-sm text-gray-800">Nova Omega</h1>
        </div>
        <button onClick={onNewChat} className="p-2 text-gray-500 hover:bg-gray-100 rounded-lg transition-all">
          <Icon name="plus" size={20} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 custom-scrollbar">
        {isPrivileged && (
          <div className="mb-6 space-y-1">
            <div className="text-[10px] font-bold text-blue-500 uppercase tracking-widest mb-2 px-2">Nexus Management</div>
            <button 
              onClick={() => setMode(AppMode.DASHBOARD)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all border ${
                currentMode === AppMode.DASHBOARD 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-500/20' 
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100 border-blue-100'
              }`}
            >
               <Icon name="terminal" size={16} />
               <span className="text-xs font-bold uppercase tracking-widest">Admin Matrix</span>
            </button>
          </div>
        )}

        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-2">History</div>
        {sessions.map(session => (
          <div 
            key={session.id}
            className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl cursor-pointer transition-all ${
              activeSessionId === session.id && currentMode === AppMode.CHAT
                ? 'bg-gray-100 text-black font-medium' 
                : 'text-gray-600 hover:bg-gray-50'
            }`}
            onClick={() => {
              onSelectSession(session.id);
              setMode(AppMode.CHAT);
            }}
          >
            <Icon name="chat" size={16} className="text-gray-400" />
            <span className="truncate flex-1 text-sm">{session.title}</span>
            <button 
              onClick={(e) => { e.stopPropagation(); onDeleteSession(session.id); }} 
              className="opacity-0 group-hover:opacity-100 p-1 hover:text-red-500 transition-all"
            >
              <Icon name="trash" size={14} />
            </button>
          </div>
        ))}

        {!isPlus && (
          <div className="mt-8 px-2">
            <div className="bg-slate-950 rounded-2xl p-4 border border-white/5 shadow-2xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 p-2 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <Icon name="zap" size={40} className="text-blue-500" />
              </div>
              <p className="text-[9px] font-black text-blue-400 uppercase tracking-[0.2em] mb-1">Elite Core</p>
              <h4 className="text-white text-xs font-bold mb-3 tracking-tight">Activate Nova Plus</h4>
              <button 
                onClick={onShowUpgrade}
                className="w-full py-2 bg-white text-black text-[10px] font-black uppercase tracking-widest rounded-lg hover:bg-blue-50 transition-colors shadow-lg"
              >
                Unlock Premium
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
        <div className="flex flex-col gap-1 p-1 bg-gray-50 rounded-2xl border border-gray-100">
          <div className="flex items-center gap-3 px-3 py-3 hover:bg-white rounded-xl transition-all shadow-sm">
            <div className="relative">
              <div className="w-8 h-8 rounded-full bg-black flex items-center justify-center font-bold text-white text-xs overflow-hidden border border-gray-100">
                {currentUser?.avatar ? <img src={currentUser.avatar} alt="avatar" /> : currentUser?.name.charAt(0)}
              </div>
              {isPrivileged && <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-blue-500 rounded-full border-2 border-white flex items-center justify-center"><div className="w-1 h-1 bg-white rounded-full"></div></div>}
            </div>
            <div className="flex-1 truncate">
              <div className="flex items-center gap-2">
                <p className="text-xs font-black text-gray-800 truncate uppercase tracking-tight">{currentUser?.name}</p>
                {isPlus && (
                  <span className="text-[7px] font-black bg-blue-100 text-blue-600 px-1.5 py-0.5 rounded-[4px] uppercase tracking-widest">Plus</span>
                )}
              </div>
              {currentUser && <RankBadge rank={currentUser.rank} />}
            </div>
            <button onClick={onLogout} className="p-2 text-gray-400 hover:text-red-500 transition-colors">
              <Icon name="close" size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
