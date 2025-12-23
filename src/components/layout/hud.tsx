'use client';

import { useGamification } from '@/context/gamification-context';
import { Logo } from './logo';
import Link from 'next/link';

const XP_PER_LEVEL = 500;

export function Hud() {
  const { xp } = useGamification();

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInLevel = xp % XP_PER_LEVEL;
  const levelProgress = (xpInLevel / XP_PER_LEVEL) * 100;
  
  const strokeDashoffset = 175 - (175 * levelProgress) / 100;

  return (
    <header className="fixed top-0 left-0 w-full h-20 bg-black/80 backdrop-blur-md border-b border-red-900/30 flex items-center justify-between px-8 z-50">
      {/* Left: XP HUD */}
      <div className="flex items-center gap-4">
        <div className="relative w-16 h-16">
          {/* Outer Glowing Ring */}
          <svg className="transform -rotate-90 w-16 h-16">
            <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="4" fill="transparent" className="text-gray-800" />
            <circle 
              cx="32" 
              cy="32" 
              r="28" 
              stroke="currentColor" 
              strokeWidth="4" 
              fill="transparent" 
              strokeDasharray="175" 
              strokeDashoffset={strokeDashoffset}
              className="text-red-600 drop-shadow-[0_0_8px_rgba(220,38,38,0.8)] transition-all duration-500" 
            />
          </svg>
          {/* Level Text */}
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-[10px] uppercase font-bold text-red-500 font-mono">Lvl</span>
            <span className="text-sm font-mono font-bold text-white">{String(level).padStart(2, '0')}</span>
          </div>
        </div>
        <div className="flex flex-col">
           <span className="text-xs font-mono text-red-400">{xpInLevel} / {XP_PER_LEVEL} XP</span>
           <div className="h-1 w-24 bg-gray-800 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-red-600 shadow-[0_0_10px_#ef4444] transition-all duration-500"
                style={{ width: `${levelProgress}%`}}
              ></div>
           </div>
        </div>
      </div>

      {/* Center: Branding */}
      <div className="absolute left-1/2 -translate-x-1/2">
        <Logo />
      </div>
      

      {/* Right: Quick Actions */}
      <div className="flex gap-4">
        <Link href="/"
          className="px-4 py-1 border border-red-600/50 rounded-full text-[10px] text-red-500 uppercase tracking-tighter hover:bg-red-600 hover:text-white transition-all shadow-[0_0_10px_rgba(220,38,38,0.2)]"
        >
          Mission Map
        </Link>
      </div>
    </header>
  );
}
