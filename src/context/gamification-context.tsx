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
  isLevelingUp: boolean;
  setIsLevelingUp: (isLevelingUp: boolean) => void;
};

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [xp, setXp] = useState(0);
  const [isLevelingUp, setIsLevelingUp] = useState(false);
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
  
  const level = useMemo(() => Math.floor(xp / XP_PER_LEVEL) + 1, [xp]);
  
  const addXp = useCallback((amount: number) => {
    const currentLevel = Math.floor(xp / XP_PER_LEVEL) + 1;
    const newXp = xp + amount;
    const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;

    if (newLevel > currentLevel) {
      setIsLevelingUp(true);
    }
    
    setXp(newXp);
    saveXp(newXp);
  }, [xp]);


  const value = useMemo(() => {
    const xpInLevel = xp % XP_PER_LEVEL;
    const levelProgress = (xpInLevel / XP_PER_LEVEL) * 100;
    
    return {
      xp,
      level,
      addXp,
      xpInLevel,
      levelProgress,
      isLevelingUp,
      setIsLevelingUp,
    };
  }, [xp, level, addXp, isLevelingUp]);

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
}

export function useGamification() {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
}
