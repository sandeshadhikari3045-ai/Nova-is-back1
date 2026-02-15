
import React, { useState, useEffect, useMemo } from 'react';
import { db } from '../services/db.ts';
import { User, UserRank } from '../types.ts';
import { Icon } from './Icon.tsx';
import { authService } from '../services/authService.ts';

interface AdminDashboardProps {
  currentUser: User;
  onClose: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ currentUser, onClose }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'all' | 'plus' | 'admins'>('all');

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const allUsers = await db.getAll('users');
      setUsers(allUsers);
    } catch (error) {
      console.error("Failed to load users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  // Fixed TypeScript error by explicitly typing newTier and updatedUser to match literal types in User interface
  const handleToggleTier = async (user: User) => {
    const newTier: 'FREE' | 'PLUS' = user.tier === 'FREE' ? 'PLUS' : 'FREE';
    const updatedUser: User = { ...user, tier: newTier };
    await db.set('users', updatedUser);
    
    // Update local state
    setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
    
    // If we updated ourselves, update the session
    if (user.id === currentUser.id) {
      authService.setSession(updatedUser);
      // In a real app, we'd trigger a top-level state update here too
    }
  };

  const handleUpdateRank = async (user: User, newRank: UserRank) => {
    if (user.rank === UserRank.OWNER && currentUser.rank !== UserRank.OWNER) {
      alert("Only the primary Owner can modify other Owner accounts.");
      return;
    }
    
    const updatedUser = { ...user, rank: newRank };
    await db.set('users', updatedUser);
    setUsers(prev => prev.map(u => u.id === user.id ? updatedUser : u));
  };

  const filteredUsers = useMemo(() => {
    return users.filter(u => {
      const matchesSearch = u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                            u.email.toLowerCase().includes(searchTerm.toLowerCase());
      
      if (activeTab === 'plus') return matchesSearch && u.tier === 'PLUS';
      if (activeTab === 'admins') return matchesSearch && (u.rank === UserRank.ADMIN || u.rank === UserRank.OWNER);
      return matchesSearch;
    });
  }, [users, searchTerm, activeTab]);

  const stats = useMemo(() => ({
    total: users.length,
    plus: users.filter(u => u.tier === 'PLUS').length,
    admins: users.filter(u => u.rank !== UserRank.USER).length,
    plusPercentage: users.length > 0 ? Math.round((users.filter(u => u.tier === 'PLUS').length / users.length) * 100) : 0
  }), [users]);

  if (isLoading) {
    return (
      <div className="flex-1 flex items-center justify-center bg-slate-950">
        <div className="w-8 h-8 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col bg-[#020617] text-white overflow-hidden animate-fade-in">
      {/* Dashboard Header */}
      <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between bg-slate-950/50 backdrop-blur-xl">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight flex items-center gap-3">
            <Icon name="terminal" className="text-blue-500" />
            Nexus Admin Matrix
          </h2>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mt-1">User Management & System Overrides</p>
        </div>
        <button 
          onClick={onClose}
          className="p-2 hover:bg-white/5 rounded-xl text-slate-400 hover:text-white transition-all"
        >
          <Icon name="close" size={24} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
        {/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Total Citizens', value: stats.total, icon: 'user', color: 'text-blue-400' },
            { label: 'Elite Tier (Plus)', value: stats.plus, icon: 'zap', color: 'text-yellow-400' },
            { label: 'System Admins', value: stats.admins, icon: 'shield', color: 'text-purple-400' },
            { label: 'Plus Conversion', value: `${stats.plusPercentage}%`, icon: 'trendingUp', color: 'text-green-400' },
          ].map((s, i) => (
            <div key={i} className="bg-slate-900/50 border border-white/5 p-6 rounded-[24px] shadow-sm relative overflow-hidden group">
              <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-125 transition-transform duration-500">
                <Icon name={s.icon as any} size={100} />
              </div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">{s.label}</p>
              <h4 className={`text-3xl font-bold ${s.color}`}>{s.value}</h4>
            </div>
          ))}
        </div>

        {/* Filters and Actions */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6 items-center justify-between">
          <div className="flex gap-1 p-1 bg-slate-900 rounded-2xl border border-white/5 w-full sm:w-auto">
            {[
              { id: 'all', label: 'All Users' },
              { id: 'plus', label: 'Plus Only' },
              { id: 'admins', label: 'Admins' }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-lg' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-80 group">
            <Icon name="settings" size={16} className="absolute left-4 top-3.5 text-slate-500 group-focus-within:text-blue-500 transition-colors" />
            <input 
              type="text" 
              placeholder="Filter by name or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-900 border border-white/5 rounded-2xl pl-12 pr-4 py-3 text-xs outline-none focus:ring-2 focus:ring-blue-500/50 transition-all placeholder:text-slate-600 font-medium"
            />
          </div>
        </div>

        {/* User Table */}
        <div className="bg-slate-900/50 border border-white/5 rounded-[32px] overflow-hidden shadow-2xl">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-950/50 text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">
                <th className="px-6 py-4">Identity</th>
                <th className="px-6 py-4">Access Level</th>
                <th className="px-6 py-4">Privilege</th>
                <th className="px-6 py-4">Loyalty</th>
                <th className="px-6 py-4 text-right">Overrides</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-white/[0.02] transition-colors group">
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/5 flex items-center justify-center font-bold text-xs text-slate-400 overflow-hidden">
                        {user.avatar ? <img src={user.avatar} className="w-full h-full object-cover" /> : user.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-sm font-bold text-white tracking-tight">{user.name}</p>
                        <p className="text-[10px] text-slate-500 font-medium">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${user.tier === 'PLUS' ? 'bg-yellow-500/10 text-yellow-400 border border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.1)]' : 'bg-slate-800 text-slate-500 border border-white/5'}`}>
                      {user.tier === 'PLUS' && <Icon name="zap" size={10} />}
                      {user.tier}
                    </span>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                      <select 
                        value={user.rank}
                        onChange={(e) => handleUpdateRank(user, e.target.value as UserRank)}
                        disabled={user.rank === UserRank.OWNER && currentUser.rank !== UserRank.OWNER}
                        className="bg-slate-800 border border-white/5 text-[10px] font-bold text-slate-300 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-blue-500/50 disabled:opacity-50"
                      >
                        <option value={UserRank.USER}>USER</option>
                        <option value={UserRank.ADMIN}>ADMIN</option>
                        {user.rank === UserRank.OWNER && <option value={UserRank.OWNER}>OWNER</option>}
                      </select>
                    </div>
                  </td>
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2">
                       <span className="text-[10px] font-bold text-orange-500">{user.streak?.count || 0}d</span>
                       <div className="w-16 h-1 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500" style={{ width: `${Math.min((user.streak?.count || 0) * 10, 100)}%` }}></div>
                       </div>
                    </div>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleToggleTier(user)}
                        title={user.tier === 'FREE' ? 'Upgrade to Plus' : 'Downgrade to Free'}
                        className={`p-2 rounded-xl border transition-all active:scale-95 ${user.tier === 'FREE' ? 'bg-blue-600/10 border-blue-500/30 text-blue-400 hover:bg-blue-600 hover:text-white' : 'bg-slate-800 border-white/5 text-slate-400 hover:bg-red-600 hover:text-white'}`}
                      >
                        <Icon name={user.tier === 'FREE' ? 'zap' : 'close'} size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-20 text-center">
                    <div className="flex flex-col items-center gap-4 opacity-20">
                      <Icon name="user" size={48} />
                      <p className="text-xs font-black uppercase tracking-[0.3em]">No matching entities found</p>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
