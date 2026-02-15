import React from 'react';

interface LogoProps {
  className?: string;
  size?: number;
}

export const Logo: React.FC<LogoProps> = ({ className = "", size = 32 }) => {
  return (
    <div 
      className={`relative flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-[0_0_8px_rgba(37,99,235,0.5)]"
      >
        <defs>
          <linearGradient id="logo-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3b82f6" />
            <stop offset="100%" stopColor="#1d4ed8" />
          </linearGradient>
          <filter id="glow">
            <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        
        {/* Outer Orbit */}
        <circle 
          cx="50" 
          cy="50" 
          r="45" 
          stroke="currentColor" 
          strokeWidth="1.5" 
          strokeDasharray="4 8" 
          className="opacity-20 text-blue-400"
        />
        
        {/* Main Nova Shape */}
        <path
          d="M50 5 L58 42 L95 50 L58 58 L50 95 L42 58 L5 50 L42 42 Z"
          fill="url(#logo-gradient)"
          filter="url(#glow)"
        />
        
        {/* Inner Core */}
        <circle cx="50" cy="50" r="12" fill="white" className="opacity-90" />
        
        {/* Central Sparkle */}
        <path
          d="M50 35 L53 47 L65 50 L53 53 L50 65 L47 53 L35 50 L47 47 Z"
          fill="#1d4ed8"
        />
      </svg>
    </div>
  );
};