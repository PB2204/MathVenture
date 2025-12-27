'use client';

import React, { createContext, useContext, useState, useMemo, useEffect, useCallback } from 'react';

const XP_PER_LEVEL = 500;

export type Log = {
  id: number;
  chapter: string;
  lesson: string;
  question: string;
  userAnswer: string;
  isCorrect: boolean;
  timestamp: string;
};

type GamificationContextType = {
  xp: number;
  level: number;
  addXp: (amount: number) => void;
  logs: Log[];
  addLog: (logEntry: Omit<Log, 'id' | 'timestamp'>) => void;
  deleteLogs: (ids: number[]) => void;
  xpInLevel: number;
  levelProgress: number;
  isLevelingUp: boolean;
  setIsLevelingUp: (isLevelingUp: boolean) => void;
};

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [xp, setXp] = useState(0);
  const [logs, setLogs] = useState<Log[]>([]);
  const [isLevelingUp, setIsLevelingUp] = useState(false);

  useEffect(() => {
    try {
      const savedXp = localStorage.getItem('mathventure-xp');
      if (savedXp) {
        setXp(JSON.parse(savedXp));
      }
      const savedLogs = localStorage.getItem('mathventure-logs');
      if (savedLogs) {
        setLogs(JSON.parse(savedLogs));
      }
    } catch (error) {
      console.error("Could not load data from localStorage", error);
    }
  }, []);

  const saveXp = (newXp: number) => {
    try {
      localStorage.setItem('mathventure-xp', JSON.stringify(newXp));
    } catch (error) {
      console.error("Could not save XP to localStorage", error);
    }
  };

  const saveLogs = (newLogs: Log[]) => {
    try {
      localStorage.setItem('mathventure-logs', JSON.stringify(newLogs));
    } catch (error) {
      console.error("Could not save logs to localStorage", error);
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

  const addLog = useCallback((logEntry: Omit<Log, 'id' | 'timestamp'>) => {
    setLogs(prevLogs => {
      const newLog: Log = {
        ...logEntry,
        id: Date.now() + Math.random(),
        timestamp: new Date().toLocaleString('en-US', { 
            year: 'numeric', 
            month: 'short', 
            day: 'numeric', 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
        }),
      };
      const newLogs = [newLog, ...prevLogs];
      saveLogs(newLogs);
      return newLogs;
    });
  }, []);

  const deleteLogs = useCallback((ids: number[]) => {
    setLogs(prevLogs => {
      const newLogs = prevLogs.filter(log => !ids.includes(log.id));
      saveLogs(newLogs);
      return newLogs;
    });
  }, []);

  const value = useMemo(() => {
    const xpInLevel = xp % XP_PER_LEVEL;
    const levelProgress = (xpInLevel / XP_PER_LEVEL) * 100;
    
    return {
      xp,
      level,
      addXp,
      logs,
      addLog,
      deleteLogs,
      xpInLevel,
      levelProgress,
      isLevelingUp,
      setIsLevelingUp,
    };
  }, [xp, level, addXp, logs, addLog, deleteLogs, isLevelingUp]);

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
}

export function useGamification() {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
}
