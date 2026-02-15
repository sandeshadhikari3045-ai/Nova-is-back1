
import React, { useState, useEffect } from 'react';
import { authService } from '../services/authService.ts';
import { User } from '../types.ts';
import { Icon } from './Icon.tsx';
import { Logo } from './Logo.tsx';
import { Commercial } from './Commercial.tsx';

interface AuthProps {
  onLogin: (user: User) => void;
}

export const Auth: React.FC<AuthProps> = ({ onLogin }) => {
  const [showCommercial, setShowCommercial] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);

  // Skip commercial if already seen in this session
  useEffect(() => {
    const seen = sessionStorage.getItem('nova_commercial_seen');
    if (seen) {
      setShowCommercial(false);
    }
  }, []);

  const handleCommercialComplete = () => {
    setShowCommercial(false);
    sessionStorage.setItem('nova_commercial_seen', 'true');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      if (isLogin) {
        const user = await authService.login(email, password);
        onLogin(user);
      } else {
        const user = await authService.register(email, password, name);
        onLogin(user);
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setError(null);
    setIsGoogleLoading(true);
    try {
      const user = await authService.loginWithGoogle();
      onLogin(user);
    } catch (err: any) {
      setError("Google authentication failed.");
    } finally {
      setIsGoogleLoading(false);
    }
  };

  if (showCommercial) {
    return <Commercial onComplete={handleCommercialComplete} />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6 font-sans overflow-y-auto">
      <div className="w-full max-w-md bg-white border border-gray-200 rounded-[32px] p-8 sm:p-10 shadow-2xl shadow-gray-200/50 relative z-10 animate-fade-in my-8">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center mb-6">
            <Logo size={64} />
          </div>
          <h2 className="text-3xl font-bold text-black tracking-tight">
            {isLogin ? 'Nova Omega' : 'Join the Nexus'}
          </h2>
          <p className="text-gray-500 mt-2 text-sm font-medium">
            {isLogin ? 'Access world-class intelligence' : 'Create an account to start collaborating'}
          </p>
        </div>

        <div className="space-y-4 mb-8">
          <button
            onClick={handleGoogleLogin}
            disabled={isGoogleLoading || isLoading}
            className="w-full flex items-center justify-center gap-4 px-4 py-4 bg-white border border-gray-200 hover:bg-gray-50 disabled:bg-gray-50 disabled:text-gray-400 text-black font-bold rounded-2xl transition-all shadow-sm active:scale-[0.98] group"
          >
            {isGoogleLoading ? (
              <div className="w-5 h-5 border-2 border-gray-200 border-t-black rounded-full animate-spin"></div>
            ) : (
              <>
                <Icon name="google" className="text-blue-600 group-hover:scale-110 transition-transform" size={20} />
                <span className="text-[15px]">Continue with Google</span>
              </>
            )}
          </button>

          <div className="flex items-center gap-4 py-2">
            <div className="flex-1 h-px bg-gray-100"></div>
            <span className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.2em]">Secure Entry</span>
            <div className="flex-1 h-px bg-gray-100"></div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="bg-red-50 border border-red-100 text-red-600 text-xs py-3.5 px-4 rounded-xl flex items-center gap-2 animate-shake">
              <Icon name="xCircle" size={14} />
              {error}
            </div>
          )}

          {!isLogin && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3.5 text-black text-sm focus:bg-white focus:ring-4 focus:ring-black/5 focus:border-black transition-all placeholder:text-gray-300 outline-none"
                placeholder="Sandesh Adhikari"
              />
            </div>
          )}

          <div className="space-y-2">
            <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3.5 text-black text-sm focus:bg-white focus:ring-4 focus:ring-black/5 focus:border-black transition-all placeholder:text-gray-300 outline-none"
              placeholder="name@nexus.com"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between ml-1">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Password</label>
              {isLogin && <button type="button" className="text-[11px] font-bold text-gray-400 hover:text-black transition-colors">Forgot Access?</button>}
            </div>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3.5 text-black text-sm focus:bg-white focus:ring-4 focus:ring-black/5 focus:border-black transition-all placeholder:text-gray-300 outline-none"
              placeholder="••••••••"
            />
          </div>

          {!isLogin && (
            <div className="space-y-2">
              <label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest ml-1">Confirm Identity</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-xl px-4 py-3.5 text-black text-sm focus:bg-white focus:ring-4 focus:ring-black/5 focus:border-black transition-all placeholder:text-gray-300 outline-none"
                placeholder="••••••••"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading || isGoogleLoading}
            className="w-full bg-black hover:bg-gray-900 disabled:bg-gray-100 disabled:text-gray-400 text-white font-bold py-4 rounded-2xl transition-all shadow-xl active:scale-[0.99] flex items-center justify-center gap-2 mt-4"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
            ) : (
              <span>{isLogin ? 'Enter Portal' : 'Create Identity'}</span>
            )}
          </button>
        </form>

        <div className="mt-10 pt-8 border-t border-gray-100 text-center">
          <p className="text-gray-400 text-sm font-medium">
            {isLogin ? "New to the Omega Core?" : "Already part of the Nexus?"}
            <button
              onClick={() => {
                setIsLogin(!isLogin);
                setError(null);
              }}
              className="ml-2 text-black font-bold hover:underline transition-all"
            >
              {isLogin ? 'Register Now' : 'Sign In'}
            </button>
          </p>
        </div>
      </div>
      
      <div className="fixed bottom-8 text-[11px] text-gray-300 font-bold uppercase tracking-[0.5em] hidden sm:block">
        NPj Universal Intelligence Network
      </div>
    </div>
  );
};
