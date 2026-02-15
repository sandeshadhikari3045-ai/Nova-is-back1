
import React, { useState } from 'react';
import { Icon } from './Icon.tsx';
import { Logo } from './Logo.tsx';

interface CheckoutModalProps {
  onClose: () => void;
  onSuccess: () => void;
  planName: string;
  price: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onClose, onSuccess, planName, price }) => {
  const [step, setStep] = useState<'details' | 'processing' | 'success'>('details');
  const [cardName, setCardName] = useState('');

  const handlePay = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess();
      }, 2000);
    }, 2500);
  };

  const handleInstantUnlock = () => {
    setStep('processing');
    setTimeout(() => {
      setStep('success');
      setTimeout(() => {
        onSuccess();
      }, 1500);
    }, 1000);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" onClick={onClose}></div>
      
      <div className="relative w-full max-w-lg bg-slate-900 border border-white/10 rounded-[32px] shadow-2xl overflow-hidden animate-in zoom-in duration-300">
        {step === 'details' && (
          <div className="p-8">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <Logo size={32} />
                <h3 className="text-xl font-bold text-white">Nova Checkout</h3>
              </div>
              <button onClick={onClose} className="p-2 text-slate-500 hover:text-white transition-colors">
                <Icon name="close" size={20} />
              </button>
            </div>

            <div className="bg-slate-800/50 rounded-2xl p-6 mb-8 border border-white/5">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest">Subscription Plan</p>
                  <h4 className="text-2xl font-bold text-white mt-1">{planName}</h4>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-white">{price}</p>
                  <p className="text-[10px] text-slate-500 font-bold">Billed Monthly</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Cardholder Name</label>
                <input 
                  type="text" 
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all" 
                  placeholder="Sandesh Adhikari"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest ml-1">Card Information</label>
                <div className="relative">
                  <input 
                    type="text" 
                    className="w-full bg-slate-950 border border-white/10 rounded-xl px-4 py-3 pl-12 text-white text-sm focus:ring-2 focus:ring-blue-500/50 outline-none transition-all" 
                    placeholder="4242 4242 4242 4242"
                    readOnly
                    value="4242 4242 4242 4242"
                  />
                  <Icon name="creditCard" className="absolute left-4 top-3 text-slate-500" size={18} />
                </div>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <button 
                onClick={handlePay}
                className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl shadow-xl shadow-blue-500/20 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Icon name="shield" size={18} />
                Pay {price} Securely
              </button>
              
              {/* Dev Instant Unlock Button */}
              <button 
                onClick={handleInstantUnlock}
                className="w-full py-4 bg-slate-800 hover:bg-slate-700 text-blue-400 font-black text-[10px] uppercase tracking-[0.3em] rounded-2xl border border-blue-500/20 shadow-lg active:scale-[0.98] transition-all flex items-center justify-center gap-2"
              >
                <Icon name="zap" size={14} />
                Authorized Dev Unlock (Evaluation)
              </button>
              
              <div className="flex items-center justify-center gap-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                <Icon name="google" size={12} />
                Secured by Nova Payment Studio
              </div>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="p-20 flex flex-col items-center justify-center text-center space-y-6">
            <div className="w-16 h-16 border-4 border-blue-600/30 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="space-y-2">
              <h4 className="text-xl font-bold text-white uppercase tracking-tight">Authenticating Link...</h4>
              <p className="text-slate-400 text-sm">Synthesizing Omega Plus access tokens.</p>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="p-20 flex flex-col items-center justify-center text-center space-y-6 animate-in zoom-in duration-500">
            <div className="w-20 h-20 bg-blue-500/10 rounded-full flex items-center justify-center text-blue-500 border border-blue-500/20">
              <Icon name="zap" size={48} />
            </div>
            <div className="space-y-2">
              <h4 className="text-2xl font-bold text-white tracking-tight">Access Granted</h4>
              <p className="text-slate-400 text-sm font-medium uppercase tracking-widest">Nova Plus features initialized.</p>
            </div>
            <div className="pt-4 flex flex-col items-center text-[10px] font-bold text-slate-600 uppercase tracking-[0.3em]">
              <Logo size={24} className="mb-2 grayscale opacity-50 animate-pulse" />
              Establishing Omega Core...
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
