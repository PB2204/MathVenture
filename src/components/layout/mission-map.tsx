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
              <span>Pilot's Handbook</span>
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Choose a Sector: Pick a Chapter on your dashboard to start a mission.
              <br />
              Earn Power Cells: Complete lessons to gain XP and Level Up!
              <br />
              Use Your Tools: If you get stuck, look for the 'Array Builder' or 'Fraction Slicer' in your toolbox.
              <br />
              Save the Progress: Your 'Power Core' (XP bar) saves your journey automatically.
            </p>
          </div>

          {/* Privacy Card */}
          <div className="border border-red-900/50 p-4 bg-red-950/10 rounded-xl animate-fade-in-up" style={{ animationDelay: '200ms' }}>
            <h3 className="text-red-500 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">🛡️</span>
              <span>Security Protocol</span>
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              We protect your secret identity!
              <br />
              No Spies: We don't sell your data to aliens or strangers.
              <br />
              Top Secret: We only keep your score and your level so you can pick up where you left off.
              <br />
              Guardians: Your parents are the commanders. They can ask us to delete your data anytime.
            </p>
          </div>

          {/* DMCA Card */}
          <div className="border border-red-900/50 p-4 bg-red-950/10 rounded-xl animate-fade-in-up" style={{ animationDelay: '300ms' }}>
            <h3 className="text-red-500 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">⚖️</span>
              <span>Galaxy Laws</span>
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Everything you see here—the art, the music, and the math—is protected by Galaxy Law.
              <br />
              No Copying: Please don't copy our code or art to make your own game without asking.
              <br />
              Reporting: If you think we used something of yours by mistake, tell your parent to send us a 'Signal' (email), and we will fix it immediately!
            </p>
          </div>

          {/* About Card */}
          <div className="border border-red-900/50 p-4 bg-red-950/10 rounded-xl animate-fade-in-up" style={{ animationDelay: '400ms' }}>
            <h3 className="text-red-500 font-bold mb-2 uppercase tracking-widest flex items-center gap-2">
              <span className="animate-pulse">🛠️</span>
              <span>Creator Logs</span>
            </h3>
            <p className="text-gray-300 text-sm leading-relaxed">
              Mathventure was built by a team of Earthlings who believe math is a superpower.
            </p>
          </div>
        </div>

        <div className="mt-auto pt-6 text-center text-[10px] text-red-900 uppercase tracking-widest font-mono flex justify-between">
          <span>System Status: Online | Version 1.0.2-Cyber</span>
          <span>System Time: {currentTime}</span>
        </div>
      </div>
    </div>
  );
};
