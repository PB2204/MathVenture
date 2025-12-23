'use client';

import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

const XP_PER_LEVEL = 500;

type GamificationContextType = {
  xp: number;
  level: number;
  addXp: (amount: number) => void;
  xpInLevel: number;
  levelProgress: number;
};

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [xp, setXp] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedXp = localStorage.getItem('mathventure-xp');
      if (savedXp) {
        setXp(JSON.parse(savedXp));
      }
    } catch (error) {
      console.error("Could not load XP from localStorage", error);
    }
  }, []);

  const saveXp = (newXp: number) => {
    try {
      localStorage.setItem('mathventure-xp', JSON.stringify(newXp));
    } catch (error) {
      console.error("Could not save XP to localStorage", error);
    }
  };
  
  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  
  const addXp = useCallback((amount: number) => {
    const newXp = xp + amount;
    const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;

    if (newLevel > level) {
      toast({
        title: "Level Up!",
        description: `You've reached Level ${newLevel}!`,
        className: 'bg-[#0a3d13] border-[#39FF14] text-white',
      });
    }
    
    setXp(newXp);
    saveXp(newXp);
  }, [xp, level, toast]);


  const value = useMemo(() => {
    const xpInLevel = xp % XP_PER_LEVEL;
    const levelProgress = (xpInLevel / XP_PER_LEVEL) * 100;
    
    return {
      xp,
      level,
      addXp,
      xpInLevel,
      levelProgress,
    };
  }, [xp, level, addXp]);

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
}

export function useGamification() {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
}
