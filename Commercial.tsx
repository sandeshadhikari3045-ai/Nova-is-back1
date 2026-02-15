
import React, { useEffect, useState } from 'react';
import { Logo } from './Logo.tsx';
import { playCommercialSound } from '../services/audioService.ts';

interface CommercialProps {
  onComplete: () => void;
}

export const Commercial: React.FC<CommercialProps> = ({ onComplete }) => {
  const [phase, setPhase] = useState(0);
  const [progress, setProgress] = useState(0);
  const [glitch, setGlitch] = useState(false);

  useEffect(() => {
    playCommercialSound();

    const startTime = Date.now();
    const totalDuration = 19000; 

    const progressInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const p = Math.min((elapsed / totalDuration) * 100, 100);
      setProgress(p);

      // Phonk-style rapid cuts and transitions
      if (p < 15) setPhase(0);
      else if (p < 32) setPhase(1);
      else if (p < 50) setPhase(2);
      else if (p < 70) setPhase(3);
      else setPhase(4);

      // Sync glitches with beat (roughly 124 BPM)
      if (Math.floor(elapsed / 480) % 4 === 0 && Math.random() > 0.7) {
        setGlitch(true);
        setTimeout(() => setGlitch(false), 50);
      }

      if (elapsed >= totalDuration + 1000) {
        clearInterval(progressInterval);
        onComplete();
      }
    }, 50);

    return () => {
      clearInterval(progressInterval);
    };
  }, [onComplete]);

  return (
    <div className={`fixed inset-0 z-[200] bg-black flex items-center justify-center overflow-hidden cursor-none select-none transition-all duration-75 ${glitch ? 'invert scale-[1.05] brightness-150' : ''}`}>
      
      {/* Dynamic Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className={`absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.3)_0%,transparent_70%)] animate-pulse transition-all duration-[2s] ${phase === 4 ? 'bg-blue-900/40' : ''}`}></div>
        <div className="absolute inset-0 neural-bg opacity-20"></div>
        
        {/* Rapid Kinetic Overlay */}
        <div className="absolute inset-0 mix-blend-screen opacity-40">
          {[...Array(20)].map((_, i) => (
            <div 
              key={i} 
              className="absolute h-[2px] bg-white animate-[moveHorizontal_0.3s_infinite]" 
              style={{ 
                top: `${i * 5}%`, 
                width: '400px', 
                left: '-100%', 
                animationDelay: `${i * 0.05}s`,
                opacity: Math.random() * 0.5
              }}
            ></div>
          ))}
        </div>
      </div>

      <div className="relative z-10 w-full max-w-7xl h-full flex flex-col items-center justify-center px-4">
        
        <div className={`w-full transition-all duration-100 ${glitch ? 'translate-x-4 skew-x-6' : ''}`}>
          
          {/* Phase 0: The Awakening */}
          {phase === 0 && (
            <div className="flex flex-col items-center animate-in zoom-in-150 fade-in duration-300">
              <div className="relative mb-8">
                <div className="absolute inset-0 bg-blue-600 blur-[150px] opacity-60 animate-ping"></div>
                <Logo size={240} className="relative z-10 drop-shadow-[0_0_80px_rgba(59,130,246,0.9)]" />
              </div>
              <h1 className="text-8xl sm:text-[16rem] font-black text-white tracking-tighter uppercase italic">NOVA</h1>
              <div className="h-3 w-64 bg-white mt-4 animate-width"></div>
            </div>
          )}

          {/* Phase 1: Heavy Bass / Pro Power */}
          {phase === 1 && (
            <div className="flex flex-col items-center animate-in slide-in-from-right-96 fade-in duration-150">
               <div className="text-blue-500 font-black text-sm tracking-[2em] uppercase mb-12">Universal Engine</div>
               <h2 className="text-6xl sm:text-[12rem] font-black text-white leading-none tracking-tighter uppercase text-center">
                 UNMATCHED <br />
                 <span className="text-blue-600 outline-text">STRENGTH.</span>
               </h2>
               <div className="mt-12 flex gap-2">
                  {[...Array(12)].map((_, i) => (
                    <div key={i} className="w-2 h-24 bg-white animate-pulse" style={{ animationDelay: `${i * 0.03}s` }}></div>
                  ))}
               </div>
            </div>
          )}

          {/* Phase 2: Synthesis & Rhythm */}
          {phase === 2 && (
            <div className="flex flex-col items-center animate-in scale-150 fade-in duration-150">
               <div className="text-purple-500 font-black text-sm tracking-[2em] uppercase mb-12">Creative Nexus</div>
               <h2 className="text-6xl sm:text-[10rem] font-black text-white leading-none tracking-tighter uppercase text-center italic">
                 DREAM <br />
                 <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500">BEYOND.</span>
               </h2>
               <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120vw] h-[20vh] bg-white/5 -rotate-12 blur-3xl"></div>
            </div>
          )}

          {/* Phase 3: Pure Intelligence */}
          {phase === 3 && (
            <div className="flex flex-col items-center animate-in slide-in-from-top-96 fade-in duration-150">
               <div className="text-slate-500 font-black text-sm tracking-[2em] uppercase mb-12">Deep Learning Core</div>
               <h2 className="text-7xl sm:text-[14rem] font-black text-white leading-none tracking-tighter uppercase">
                 ULTIMATE <br />
                 <span className="text-blue-600">OMEGA.</span>
               </h2>
               <div className="mt-8 flex items-center gap-6">
                 <div className="w-12 h-12 bg-white rounded-full"></div>
                 <div className="w-12 h-12 bg-blue-600 rounded-full animate-ping"></div>
                 <div className="w-12 h-12 bg-white rounded-full"></div>
               </div>
            </div>
          )}

          {/* Phase 4: Cinematic Credits (Gozalo Slowed Vibes) */}
          {phase === 4 && (
            <div className="flex flex-col items-center animate-in fade-in zoom-in-75 duration-1000">
               <Logo size={100} className="mb-12 opacity-50" />
               <h3 className="text-5xl sm:text-9xl font-black text-white tracking-tighter mb-4 uppercase">NOVA <span className="text-blue-600">OMEGA</span></h3>
               <div className="h-px w-64 bg-white/30 mb-24"></div>
               
               <div className="flex flex-col items-center space-y-8">
                  <span className="text-sm font-black text-slate-400 uppercase tracking-[2em] mb-4">A Film by NPj Systems</span>
                  <div className="relative group">
                    <div className="absolute -inset-10 bg-blue-600/30 blur-[120px] rounded-full animate-pulse group-hover:bg-blue-600/50 transition-all"></div>
                    <span className="text-2xl font-black text-blue-400 uppercase tracking-[1.5em] mb-2 block text-center opacity-70">Directed by</span>
                    <span className="text-4xl sm:text-[9rem] font-black text-white tracking-widest uppercase block drop-shadow-[0_0_60px_rgba(255,255,255,0.4)] leading-tight text-center">
                      Sandesh <br className="sm:hidden" /> Adhikari
                    </span>
                  </div>
               </div>

               <div className="mt-32 flex flex-col items-center">
                  <span className="text-[10px] font-black text-white/20 uppercase tracking-[1em] mb-4">Soundtrack Inspired by Passo Bem Solto & Gozalo</span>
                  <div className="px-8 py-3 bg-white/5 border border-white/10 rounded-full backdrop-blur-3xl border-blue-500/20">
                    <span className="text-[10px] font-black text-blue-500 uppercase tracking-[0.8em]">Link Established . . .</span>
                  </div>
               </div>
            </div>
          )}
        </div>
      </div>

      {/* Cinematic Frame Bars */}
      <div className="absolute inset-0 pointer-events-none z-[100] flex flex-col justify-between">
        <div className="h-20 sm:h-32 bg-black border-b border-white/10 shadow-[0_10px_50px_rgba(0,0,0,1)]"></div>
        <div className="h-20 sm:h-32 bg-black border-t border-white/10 shadow-[0_-10px_50px_rgba(0,0,0,1)] flex flex-col items-center justify-center gap-4">
          <div className="w-[90%] sm:w-[60%] h-[2px] bg-white/10 rounded-full relative overflow-hidden">
            <div 
              className="absolute inset-y-0 left-0 bg-blue-600 transition-all duration-100 ease-linear shadow-[0_0_20px_rgba(37,99,235,1)]"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
          <div className="flex justify-between w-[90%] sm:w-[60%] text-[8px] font-black text-white/30 uppercase tracking-[0.5em]">
            <span>NPj Core v3.2</span>
            <span>All Rights Reserved 2025</span>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes moveHorizontal {
          from { transform: translateX(-100%); }
          to { transform: translateX(500%); }
        }
        .neural-bg {
          background-image: radial-gradient(circle at 1.5px 1.5px, rgba(255,255,255,0.1) 1px, transparent 0);
          background-size: 40px 40px;
        }
        .outline-text {
          -webkit-text-stroke: 2px white;
          color: transparent;
        }
        .animate-width {
          animation: widthGrow 0.3s ease-out forwards;
        }
        @keyframes widthGrow {
          from { width: 0; }
          to { width: 16rem; }
        }
      `}</style>
    </div>
  );
};
