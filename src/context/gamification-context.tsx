'use client';

import React, { createContext, useContext, useState, useMemo, useEffect } from 'react';
import { syllabus } from '@/lib/syllabus';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle } from 'lucide-react';

const XP_PER_LESSON = 100;

const totalLessons = syllabus.reduce((acc, chapter) => acc + chapter.lessons.length, 0);
const maxXP = totalLessons * XP_PER_LESSON;

type GamificationContextType = {
  xp: number;
  progress: number;
  completedLessons: Set<string>;
  completeLesson: (lessonId: string) => void;
  isLessonCompleted: (lessonId: string) => boolean;
};

const GamificationContext = createContext<GamificationContextType | undefined>(undefined);

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    try {
      const savedData = localStorage.getItem('mathventure-progress');
      if (savedData) {
        setCompletedLessons(new Set(JSON.parse(savedData)));
      }
    } catch (error) {
      console.error("Could not load progress from localStorage", error);
    }
  }, []);

  const saveProgress = (lessons: Set<string>) => {
    try {
      localStorage.setItem('mathventure-progress', JSON.stringify(Array.from(lessons)));
    } catch (error) {
      console.error("Could not save progress to localStorage", error);
    }
  };

  const completeLesson = (lessonId: string) => {
    if (completedLessons.has(lessonId)) return;

    const newCompletedLessons = new Set(completedLessons);
    newCompletedLessons.add(lessonId);
    setCompletedLessons(newCompletedLessons);
    saveProgress(newCompletedLessons);
    
    toast({
      title: "Lesson Complete!",
      description: `You've earned ${XP_PER_LESSON} XP!`,
      className: 'bg-[#0a3d13] border-[#39FF14] text-white',
    });
  };
  
  const isLessonCompleted = (lessonId: string) => {
    return completedLessons.has(lessonId);
  }

  const value = useMemo(() => {
    const xp = completedLessons.size * XP_PER_LESSON;
    const progress = maxXP > 0 ? (xp / maxXP) * 100 : 0;
    return {
      xp,
      progress,
      completedLessons,
      completeLesson,
      isLessonCompleted
    };
  }, [completedLessons, completeLesson, isLessonCompleted]);

  return <GamificationContext.Provider value={value}>{children}</GamificationContext.Provider>;
}

export function useGamification() {
  const context = useContext(GamificationContext);
  if (context === undefined) {
    throw new Error('useGamification must be used within a GamificationProvider');
  }
  return context;
}
