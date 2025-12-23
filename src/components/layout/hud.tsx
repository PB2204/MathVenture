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
  
  const circumference = 2 * Math.PI * 28; // 2 * pi * radius
  const strokeDashoffset = circumference - (circumference * levelProgress) / 100;

  return (
    <header className="fixed top-0 left-0 w-full bg-black/90 backdrop-blur-md border-b border-red-900/50 z-50 p-4">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Left: XP HUD - We shrink this on mobile */}
        <div className="flex items-center gap-3 self-start md:self-center">
          <div className="relative w-12 h-12 md:w-16 md:h-16">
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
              <span className="text-[8px] md:text-[10px] text-red-500 font-bold uppercase">Lvl</span>
              <span className="text-xs md:text-sm font-mono text-white">{String(level).padStart(2, '0')}</span>
            </div>
          </div>
          <div className="hidden sm:block"> {/* Hide detailed XP text on very small screens */}
            <span className="text-[10px] font-mono text-red-400">{xpInLevel} / {XP_PER_LEVEL} XP</span>
            <div className="h-1 w-20 bg-gray-800 rounded-full mt-1 overflow-hidden">
              <div 
                className="h-full bg-red-600 shadow-[0_0_8px_#ff0000] transition-all duration-500"
                style={{ width: `${levelProgress}%`}}
              ></div>
            </div>
          </div>
        </div>

        {/* Center: Brand - Ensure it has its own space */}
        <div className="order-first md:order-none">
          <Logo />
        </div>

        {/* Right: Mission Map Button */}
        <div className="self-end md:self-center">
          <Link href="/" className="px-4 py-1.5 border border-red-600 rounded-full text-[10px] text-red-500 uppercase hover:bg-red-600 hover:text-white transition-all">
            Mission Map
          </Link>
        </div>
      </div>
    </header>
  );
}
