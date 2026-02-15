
import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { AppMode, ChatSession, ModelType, User, UserRank } from './types.ts';
import { Sidebar } from './components/Sidebar.tsx';
import { ChatInterface } from './components/ChatInterface.tsx';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { Icon } from './components/Icon.tsx';
import { Logo } from './components/Logo.tsx';
import { Auth } from './components/Auth.tsx';
import { CheckoutModal } from './components/CheckoutModal.tsx';
import { NexusAdminPanel } from './components/NexusAdminPanel.tsx';
import { authService } from './services/authService.ts';
import { chatService } from './services/chatService.ts';
import { db } from './services/db.ts';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(() => authService.getSession());
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [currentMode, setCurrentMode] = useState<AppMode>(AppMode.CHAT);
  const [showCheckout, setShowCheckout] = useState(false);
  const [isVersionMenuOpen, setIsVersionMenuOpen] = useState(false);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const loadData = useCallback(async (user: User) => {
    const userSessions = await chatService.getSessions(user.id);
    setSessions(userSessions);
    if (userSessions.length > 0 && !activeSessionId) {
      setActiveSessionId(userSessions[0].id);
    }
  }, [activeSessionId]);

  useEffect(() => {
    const startup = async () => {
      await db.init();
      const sessionUser = authService.getSession();
      if (sessionUser) {
        const updated = await authService.calculateStreak(sessionUser);
        setCurrentUser(updated);
        await loadData(updated);
      }
      setIsAuthChecking(false);
    };
    startup();

    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsVersionMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [loadData]);

  const handleLogin = async (user: User) => {
    setCurrentUser(user);
    await loadData(user);
  };

  const handleLogout = () => {
    authService.logout();
    setCurrentUser(null);
    setActiveSessionId(null);
    setSessions([]);
    setIsMenuOpen(false);
  };

  const handleUpgradeSuccess = async () => {
    if (currentUser) {
      const updatedUser: User = { ...currentUser, tier: 'PLUS' };
      setCurrentUser(updatedUser);
      await authService.updateUserInDB(updatedUser);
      authService.setSession(updatedUser);
    }
    setShowCheckout(false);
    setIsVersionMenuOpen(false);
  };

  const handleForceUnlockPlus = useCallback(async () => {
    if (currentUser && (currentUser.rank === UserRank.OWNER || currentUser.rank === UserRank.ADMIN)) {
      const updatedUser: User = { ...currentUser, tier: 'PLUS' };
      setCurrentUser(updatedUser);
      await authService.updateUserInDB(updatedUser);
      authService.setSession(updatedUser);
    }
  }, [currentUser]);

  const handleNewChat = useCallback(async () => {
    if (!currentUser) return;
    const newSession = await chatService.createSession(currentUser.id);
    setSessions(prev => [newSession, ...prev]);
    setActiveSessionId(newSession.id);
    setIsMenuOpen(false);
    setCurrentMode(AppMode.CHAT);
  }, [currentUser]);

  const handleUpdateSession = useCallback(async (updated: ChatSession) => {
    await db.set('sessions', updated);
    setSessions(prev => prev.map(s => s.id === updated.id ? updated : s));
  }, []);

  const handleDeleteSession = useCallback(async (id: string) => {
    await chatService.deleteSession(id);
    setSessions(prev => prev.filter(s => s.id !== id));
    if (activeSessionId === id) setActiveSessionId(null);
  }, [activeSessionId]);

  const activeSession = useMemo(() => 
    sessions.find(s => s.id === activeSessionId),
    [sessions, activeSessionId]
  );

  if (isAuthChecking) {
    return <div className="min-h-screen bg-white flex items-center justify-center"><Logo size={40} className="animate-pulse" /></div>;
  }

  if (!currentUser) {
    return <Auth onLogin={handleLogin} />;
  }

  const isPrivileged = currentUser.rank === UserRank.OWNER || currentUser.rank === UserRank.ADMIN;

  return (
    <div className="flex flex-col h-screen bg-white text-black overflow-hidden relative font-sans">
      {/* Nexus Admin Command Bar - Visible for Admin and Owner */}
      {isPrivileged && (
        <NexusAdminPanel 
          user={currentUser} 
          onForceUnlockPlus={handleForceUnlockPlus}
          onOpenDashboard={() => setCurrentMode(AppMode.DASHBOARD)}
        />
      )}

      <div className="flex flex-1 overflow-hidden">
        <aside className={`fixed inset-y-0 left-0 w-72 z-50 bg-white border-r border-gray-100 transition-transform duration-300 ${isMenuOpen ? 'translate-x-0' : '-translate-x-full'}`}>
          <Sidebar 
            currentMode={currentMode}
            setMode={(mode) => { setCurrentMode(mode); setIsMenuOpen(false); }}
            sessions={sessions}
            activeSessionId={activeSessionId}
            onSelectSession={(id) => { setActiveSessionId(id); setIsMenuOpen(false); }}
            onNewChat={handleNewChat}
            onDeleteSession={handleDeleteSession}
            currentUser={currentUser}
            onLogout={handleLogout}
            onUpdateVoice={async (v) => {
              const updated = { ...currentUser, preferredVoice: v };
              setCurrentUser(updated);
              await authService.updateUserInDB(updated);
              authService.setSession(updated);
            }}
            onShowUpgrade={() => setShowCheckout(true)}
          />
        </aside>

        <div className="flex-1 flex flex-col min-w-0 bg-white">
          {currentMode === AppMode.DASHBOARD && isPrivileged ? (
            <AdminDashboard 
              currentUser={currentUser} 
              onClose={() => setCurrentMode(AppMode.CHAT)} 
            />
          ) : (
            <>
              <header className="h-14 px-4 flex items-center justify-between border-b border-gray-100/50 relative z-30">
                <div className="flex items-center gap-2">
                  <button onClick={() => setIsMenuOpen(true)} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg">
                    <Icon name="menu" size={20} />
                  </button>
                  <div className="relative" ref={menuRef}>
                    <button onClick={() => setIsVersionMenuOpen(!isVersionMenuOpen)} className="flex items-center gap-1.5 px-3 py-1.5 hover:bg-gray-100 rounded-xl text-gray-700 transition-all font-medium">
                      <span className={`text-sm font-bold ${currentUser.tier === 'PLUS' ? 'text-blue-600' : ''}`}>Nova {currentUser.tier === 'PLUS' ? 'Plus' : 'Omega'}</span>
                      <Icon name="chevronRight" size={14} className={`rotate-90 transition-transform duration-200 ${isVersionMenuOpen ? 'rotate-[-90deg]' : 'rotate-90'}`} />
                    </button>
                    {isVersionMenuOpen && (
                      <div className="absolute top-full left-0 mt-2 w-64 bg-white border border-gray-100 shadow-2xl rounded-2xl py-2 animate-fade-in origin-top-left">
                        <div className="px-4 py-2 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Version Control</div>
                        <button 
                          onClick={() => setIsVersionMenuOpen(false)}
                          className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-left transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-gray-50 flex items-center justify-center text-gray-400"><Icon name="cpu" size={18} /></div>
                            <div>
                              <p className="text-sm font-bold text-gray-800">Nova Omega</p>
                              <p className="text-[10px] text-gray-400">Stable v3.2</p>
                            </div>
                          </div>
                          {currentUser.tier === 'FREE' && <Icon name="checkCircle" size={16} className="text-blue-600" />}
                        </button>
                        <button onClick={() => currentUser.tier === 'FREE' ? setShowCheckout(true) : setIsVersionMenuOpen(false)} className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 text-left transition-colors">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${currentUser.tier === 'PLUS' ? 'bg-blue-100 text-blue-600' : 'bg-purple-50 text-purple-600'}`}><Icon name="zap" size={18} /></div>
                            <div>
                              <p className="text-sm font-bold text-gray-800">Nova Plus</p>
                              <p className="text-[10px] text-gray-400">Extreme v3.5</p>
                            </div>
                          </div>
                          {currentUser.tier === 'PLUS' ? <Icon name="checkCircle" size={16} className="text-blue-600" /> : <span className="text-[10px] bg-black text-white px-2 py-0.5 rounded font-black">$10</span>}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg"><Icon name="user" size={20} /></button>
                  <button onClick={handleNewChat} className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg border border-dashed border-gray-300"><Icon name="plus" size={18} /></button>
                </div>
              </header>

              <main className="flex-1 overflow-hidden">
                <ChatInterface 
                  session={activeSession || { id: 'landing', userId: currentUser.id, title: 'New Chat', messages: [], model: ModelType.FLASH, lastUpdated: Date.now() }} 
                  onUpdateSession={handleUpdateSession}
                  onNewChat={handleNewChat}
                />
              </main>
            </>
          )}
        </div>
      </div>

      {showCheckout && <CheckoutModal onClose={() => setShowCheckout(false)} onSuccess={handleUpgradeSuccess} planName="Nova Plus" price="$10/mo" />}
      {isMenuOpen && <div className="fixed inset-0 bg-black/20 backdrop-blur-sm z-[45]" onClick={() => setIsMenuOpen(false)} />}
    </div>
  );
};

export default App;
