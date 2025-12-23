'use client';

import React, { useEffect, useState } from 'react';

type MissionMapProps = {
  isOpen: boolean;
  onClose: () => void;
};

export const MissionMap: React.FC<MissionMapProps> = ({ isOpen, onClose }) => {
  const [currentTime, setCurrentTime] = useState('');

  useEffect(() => {
    if (isOpen) {
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          onClose();
        }
      };

      document.addEventListener('keydown', handleKeyDown);

      const timer = setInterval(() => {
        setCurrentTime(new Date().toLocaleTimeString());
      }, 1000);

      return () => {
        document.removeEventListener('keydown', handleKeyDown);
        clearInterval(timer);
      };
    }
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[100] bg-black/95 flex flex-col p-6 animate-fade-in-up"
      onClick={onClose}
    >
      <div
        className="relative w-full h-full max-w-5xl mx-auto flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header of Overlay */}
        <div className="flex justify-between items-center border-b border-red-600 pb-4 mb-6">
          <h2 className="text-2xl font-black text-white italic">MISSION HUD : COMMAND CENTER</h2>
          <button
            onClick={onClose}
            className="w-10 h-10 flex items-center justify-center rounded-full bg-red-600/50 hover:bg-red-600 text-white text-3xl font-bold transition-colors"
            aria-label="Close Mission Map"
          >
            ×
          </button>
        </div>

        {/* Grid of Terminals */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 overflow-y-auto pr-2">
          {/* User Guide Card */}
          <div className="border border-cyan-500/50 p-4 bg-cyan-950/20 rounded-xl shadow-[0_0_15px_rgba(0,255,255,0.2)] animate-fade-in-up" style={{ animationDelay: '100ms' }}>
            <h3 className="text-cyan-400 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">🚀</span>
              <span>The Pilot’s Handbook</span>
            </h3>
            <p className="text-sm text-gray-400 mb-2 italic">Mission Objective: Mastering the Navigation of Mathventure.</p>
            <p className="text-gray-300 text-sm leading-relaxed">
              Welcome to the cockpit, Pilot! This handbook is your primary tactical guide to navigating the twelve Cyber-Kingdoms of third-grade mathematics. Each kingdom represents a core mathematical domain required by the California Common Core Standards, ranging from Addition and Subtraction Within 1,000 to the complex structures of Two-Dimensional Shapes. To begin your journey, select a "Sector" from your Command Dashboard. Each sector contains a sequence of missions (lessons) designed to build your "Power Level". As you progress, you will earn Experience Points (XP). Your XP is displayed in the Power Core HUD at the top-left of your screen. If a mission feels too difficult, do not panic! Use your built-in tools like the Fraction Slicer for Chapter 8 or the Interactive Ruler for Chapter 10.
            </p>
          </div>

          {/* Privacy Card */}
          <div className="border border-red-900/50 p-4 bg-red-950/10 rounded-xl animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <h3 className="text-red-500 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">🛡️</span>
              <span>The Security Protocol</span>
            </h3>
            <p className="text-sm text-gray-400 mb-2 italic">Mission Objective: Total Protection of the Pilot’s Secret Identity.</p>
            <p className="text-gray-300 text-sm leading-relaxed">
              In the world of Mathventure, your privacy is our highest priority. We operate under a strict "No-Spy" policy. We only store the "Telemetry Data" necessary for your mission success: your username, your current XP, and your progress through the chapters. We do not collect real-world addresses, phone numbers, or private photos. We recognize that parents are the "Supreme Commanders" of this mission. Parents have the right to review, edit, or request the total "System Wipe" (deletion) of a student's account at any time.
            </p>
          </div>

          {/* DMCA Card */}
          <div className="border border-red-900/50 p-4 bg-red-950/10 rounded-xl animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <h3 className="text-red-500 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">⚖️</span>
              <span>The Galaxy Laws</span>
            </h3>
            <p className="text-sm text-gray-400 mb-2 italic">Mission Objective: Respecting Intellectual Property Across the Universe.</p>
            <p className="text-gray-300 text-sm leading-relaxed">
              Every pixel, line of code, and mathematical simulation in Mathventure is protected by the Laws of the Galaxy (Digital Millennium Copyright Act). All artwork, including our custom "Cyber-Kingdom" icons and the "Neon Red" user interface, belongs to the creators. We ask that all Pilots and Commanders respect this work by not copying, redistributing, or "hacking" our assets. Using this platform means you agree to play fairly. This means no "cheat codes" to fake your XP and no sharing of account credentials.
            </p>
          </div>

          {/* About Card */}
          <div className="border border-red-900/50 p-4 bg-red-950/10 rounded-xl animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <h3 className="text-red-500 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">🛠️</span>
              <span>The Creator Logs</span>
            </h3>
             <p className="text-sm text-gray-400 mb-2 italic">Mission Objective: The History of the Mathventure Project.</p>
            <p className="text-gray-300 text-sm leading-relaxed">
              Mathventure was hand-crafted by a team of dedicated Earthlings who believe that mathematics is the ultimate superpower. Our mission was to bridge the gap between "hard work" and "epic play," ensuring that the California Common Core Standards are not just hurdles to jump over, but worlds to be conquered. The Architect of this universe was Pabitra Banerjee (sdepabitra.me). The core engine was developed by MB WEBBER'S (mbwebbers.dev). Together, they spent countless hours mapping out every chapter, from the logic of Chapter 6 to the precision of Chapter 12.
            </p>
          </div>
        </div>

        <div className="mt-auto pt-6 text-center text-[10px] text-red-500 uppercase tracking-widest font-mono flex justify-between">
          <span>System Status: Online | Version 1.0.2-Cyber</span>
          <span>System Time: {currentTime}</span>
        </div>
      </div>
    </div>
  );
};
