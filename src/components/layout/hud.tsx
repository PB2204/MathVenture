'use client';

import { useGamification } from '@/context/gamification-context';
import { Logo } from './logo';
import { Clock } from 'lucide-react';

type HudProps = {
  onHistoryClick: () => void;
};

export function Hud({ onHistoryClick }: HudProps) {
  const { xp, level, xpInLevel, levelProgress } = useGamification();

  const XP_PER_LEVEL = 500;
  const circumference = 2 * Math.PI * 28; // 2 * pi * radius
  const strokeDashoffset = circumference - (circumference * levelProgress) / 100;

  return (
    <header className="fixed top-0 left-0 w-full bg-black/90 backdrop-blur-md border-b border-red-900/50 z-50 p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Left Side: Logo */}
        <div className="flex-shrink-0">
          <Logo />
        </div>

        {/* Right Side: XP and Mission Map */}
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-3">
            <div className="relative w-16 h-16 hidden md:block">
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
            <div className="hidden md:block">
              <span className="text-[10px] font-mono text-red-400">{xpInLevel} / {XP_PER_LEVEL} XP</span>
              <div className="h-1 w-20 bg-gray-800 rounded-full mt-1 overflow-hidden">
                <div 
                  className="h-full bg-red-600 shadow-[0_0_8px_#ff0000] transition-all duration-500"
                  style={{ width: `${levelProgress}%`}}
                ></div>
              </div>
            </div>
          </div>
          <button onClick={onHistoryClick} className="flex items-center gap-2 px-4 py-1.5 border border-red-600 rounded-full text-[10px] text-red-500 uppercase hover:bg-red-600 hover:text-white transition-all">
            <Clock className="h-3 w-3" />
            History Log
          </button>
        </div>
      </div>
    </header>
  );
}
