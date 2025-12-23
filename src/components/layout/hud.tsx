'use client';

import { useGamification } from '@/context/gamification-context';
import { Logo } from './logo';

const XP_PER_LEVEL = 500;

type HudProps = {
  onMissionMapClick: () => void;
};

export function Hud({ onMissionMapClick }: HudProps) {
  const { xp } = useGamification();

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInLevel = xp % XP_PER_LEVEL;
  const levelProgress = (xpInLevel / XP_PER_LEVEL) * 100;
  
  const circumference = 2 * Math.PI * 28; // 2 * pi * radius
  const strokeDashoffset = circumference - (circumference * levelProgress) / 100;

  return (
    <header className="fixed top-0 left-0 w-full bg-black/90 backdrop-blur-md border-b border-red-900/50 z-50 p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        
        {/* Left Side: XP on Desktop, Logo on Mobile */}
        <div className="md:hidden">
          <Logo />
        </div>
        <div className="hidden md:flex items-center gap-3">
          <div className="relative w-16 h-16">
            <svg className="transform -rotate-90 w-full h-full">
              <circle cx="50%" cy="50%" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-800" />
              <circle 
                cx="50%" 
                cy="50%" 
                r="28" 
                stroke="currentColor" 
                strokeWidth="4" 
                fill="transparent" 
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="text-red-600 drop-shadow-[0_0_8px_rgba(220,38,38,0.8)] transition-all duration-500" 
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[10px] text-red-500 font-bold uppercase">Lvl</span>
              <span className="text-sm font-mono text-white">{String(level).padStart(2, '0')}</span>
            </div>
          </div>
          <div>
            <span className="text-[10px] font-mono text-red-400">{xpInLevel} / {XP_PER_LEVEL} XP</span>
            <div className="h-1 w-20 bg-gray-800 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-red-600 shadow-[0_0_8px_#ff0000] transition-all duration-500"
                style={{ width: `${levelProgress}%`}}
              ></div>
            </div>
          </div>
        </div>

        {/* Center: Logo on Desktop */}
        <div className="hidden md:block absolute left-1/2 -translate-x-1/2">
          <Logo />
        </div>

        {/* Right Side: Mission Map Button */}
        <div>
          <button onClick={onMissionMapClick} className="px-4 py-1.5 border border-red-600 rounded-full text-[10px] text-red-500 uppercase hover:bg-red-600 hover:text-white transition-all">
            Mission Map
          </button>
        </div>
      </div>
    </header>
  );
}
