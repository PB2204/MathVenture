
'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useGamification } from '@/context/gamification-context';
import { cn } from '@/lib/utils';
import { Clock, Check, RefreshCw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  hour: number;
  minute: number;
};

const generateProblem = (): Problem => {
  return {
    hour: Math.floor(Math.random() * 12) + 1,
    minute: Math.floor(Math.random() * 60),
  };
};

const formatTime = (h: number, m: number) => `${h}:${String(m).padStart(2, '0')}`;

type TimeTellerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function TimeTeller({ lesson, chapter }: TimeTellerProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userHour, setUserHour] = useState(12);
  const [userMinute, setUserMinute] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const clockRef = useRef<HTMLDivElement>(null);
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setUserHour(12);
    setUserMinute(0);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleInteraction = (e: React.MouseEvent | React.TouchEvent) => {
    if (!clockRef.current || feedback) return;
  
    const rect = clockRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
  
    const x = clientX - rect.left - rect.width / 2;
    const y = clientY - rect.top - rect.height / 2;
  
    let angle = Math.atan2(y, x) * (180 / Math.PI) + 90;
    if (angle < 0) angle += 360;
  
    const minute = Math.round(angle / 6) % 60;
  
    const hourValue = (angle / 360) * 12;
    let hour = Math.floor(hourValue) + 1;
    if (hour > 12) hour = hour - 12;
    const preciseHour = Math.floor(angle / 30);
    hour = preciseHour === 0 ? 12 : preciseHour;

    if (userMinute > 50 && minute < 10) {
      const nextHour = (userHour % 12) + 1;
      setUserHour(nextHour);
    } else if (userMinute < 10 && minute > 50) {
      let prevHour = userHour - 1;
      if (prevHour === 0) prevHour = 12;
      setUserHour(prevHour);
    }
    
    setUserMinute(minute);
  };
  
  const handleMouseDown = (e: React.MouseEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleInteraction(e);
  };
  
  const handleMouseMove = (e: React.MouseEvent) => {
    if (isDragging) {
      e.preventDefault();
      handleInteraction(e);
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    setIsDragging(true);
    handleInteraction(e);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (isDragging) {
      e.preventDefault();
      handleInteraction(e);
    }
  };

  const handleSubmit = () => {
    if (!problem || feedback) return;

    const isCorrect = problem.hour === userHour && problem.minute === userMinute;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Set time to ${formatTime(problem.hour, problem.minute)}`,
        userAnswer: formatTime(userHour, userMinute),
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => setFeedback(null), 1500);
    }
  };


  if (!problem) return <div>Loading...</div>;

  const minuteDeg = userMinute * 6;
  const hourDeg = (userHour % 12) * 30 + userMinute * 0.5;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Time-Sync Calibration</h2>
        <p className="text-muted-foreground">Rotate the clock hands to match the target time.</p>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-8 w-full max-w-4xl">
        <Card className="lg:w-1/3 bg-secondary/30 p-6 space-y-4">
          <div className="text-center">
            <p className="text-lg text-cyan-300">Target Time</p>
            <p className="text-6xl font-bold text-white">{formatTime(problem.hour, problem.minute)}</p>
          </div>
          <div className="text-center">
            <p className="text-lg text-red-400">Current Time</p>
            <p className="text-6xl font-bold text-white">{formatTime(userHour, userMinute)}</p>
          </div>
          <Button onClick={handleSubmit} disabled={!!feedback} className="w-full">
            <Check className="mr-2" />
            Time-Lock
          </Button>
          {feedback && (
            <p className={cn(
                "text-center text-lg font-bold",
                feedback === 'correct' ? "text-green-400" : "text-destructive animate-shake"
            )}>
                {feedback === 'correct' ? "Time-Lock Engaged!" : "Calibration Failed!"}
            </p>
          )}
        </Card>

        <div className="flex-1 flex items-center justify-center">
          <div
            ref={clockRef}
            className="relative w-72 h-72 md:w-80 md:h-80 bg-black/50 rounded-full border-4 border-primary/30 cursor-pointer"
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
            onMouseLeave={handleMouseUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleMouseUp}
          >
            {/* Hour Markers */}
            {Array.from({ length: 12 }).map((_, i) => (
              <div
                key={i}
                className="absolute w-full h-full"
                style={{ transform: `rotate(${i * 30}deg)` }}
              >
                <div className="absolute top-2 left-1/2 -translate-x-1/2 w-1 h-4 bg-primary/50" />
              </div>
            ))}
             {/* Minute Markers */}
            {Array.from({ length: 60 }).map((_, i) => {
                if (i % 5 === 0) return null;
                return (
                  <div
                    key={i}
                    className="absolute w-full h-full"
                    style={{ transform: `rotate(${i * 6}deg)` }}
                  >
                    <div className="absolute top-1 left-1/2 -translate-x-1/2 w-0.5 h-2 bg-primary/30" />
                  </div>
                )
            })}

            {/* Center Pivot */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-primary rounded-full z-10" />

            {/* Hands */}
            <div
              className="absolute bottom-1/2 left-1/2 -translate-x-1/2 w-1.5 h-20 bg-white rounded-t-full origin-bottom"
              style={{ transform: `rotate(${hourDeg}deg)` }}
            />
            <div
              className="absolute bottom-1/2 left-1/2 -translate-x-1/2 w-1 h-32 bg-red-500 rounded-t-full origin-bottom"
              style={{ transform: `rotate(${minuteDeg}deg)` }}
            />
             {feedback === 'correct' && (
                <div className="absolute inset-0 rounded-full border-4 border-green-500 animate-pulse" />
             )}
          </div>
        </div>
      </div>
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-8px); }
          20%, 40%, 60%, 80% { transform: translateX(8px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
