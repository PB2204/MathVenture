
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Bot, RefreshCw, X } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  jumps: number;
  jumpSize: number;
  total: number;
};

const generateProblem = (): Problem => {
  const jumps = Math.floor(Math.random() * 5) + 3; // 3 to 7 jumps
  const jumpSize = Math.floor(Math.random() * 8) + 2; // jumps of 2 to 9
  return {
    jumps,
    jumpSize,
    total: jumps * jumpSize,
  };
};

type NumberLineJumperProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function NumberLineJumper({ lesson, chapter }: NumberLineJumperProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [correctJumps, setCorrectJumps] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setCorrectJumps([]);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleNumberClick = (num: number) => {
    if (feedback || !problem) return;

    const nextJumpValue = (correctJumps.length + 1) * problem.jumpSize;
    const isCorrect = num === nextJumpValue;

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Jump ${correctJumps.length + 1} of ${problem.jumps} (size: ${problem.jumpSize})`,
        userAnswer: `Jumped to ${num}`,
        isCorrect,
    });
    
    if (isCorrect) {
      const newJumps = [...correctJumps, num];
      setCorrectJumps(newJumps);
      addXp(5);

      if (newJumps.length === problem.jumps) {
        setFeedback('correct');
        setTimeout(startNewProblem, 2000);
      }
    } else {
      setFeedback('incorrect');
      setTimeout(() => setFeedback(null), 1000);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  const numberLineWidth = problem.total + 2;

  const numberLineTicks = Array.from({ length: numberLineWidth + 1 }, (_, i) => i);

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Number Line Jumper</h2>
        <p className="text-muted-foreground">Command the bot to jump along the grid.</p>
      </div>

      <Card className="w-full max-w-md bg-secondary/30 border border-primary/20 p-4 text-center">
        <p className="text-lg text-cyan-300">
          Mission: Make <span className="font-bold text-white text-xl">{problem.jumps}</span> jumps of <span className="font-bold text-white text-xl">{problem.jumpSize}</span>.
        </p>
      </Card>
      
      <div className="w-full max-w-5xl overflow-x-auto pb-8">
        <div className="relative pt-12" style={{ width: `${numberLineWidth * 4}rem` }}>
          {/* Arcs */}
          {correctJumps.map((jump, index) => {
            const startX = (index * problem.jumpSize);
            const endX = jump;
            const width = (endX - startX) * 4;
            return (
              <div 
                key={index}
                className="absolute h-12 border-t-2 border-r-2 border-l-2 border-cyan-400 rounded-t-full"
                style={{
                    left: `${startX * 4}rem`,
                    width: `${width}rem`,
                    bottom: '2.5rem',
                    boxShadow: '0 0 8px #00FFFF',
                }}
              />
            )
          })}
          
          {/* Robot */}
           <Bot 
            className="w-10 h-10 text-cyan-400 absolute transition-all duration-500"
            style={{ 
                left: `${(correctJumps[correctJumps.length - 1] || 0) * 4 - 1.25}rem`,
                bottom: '3rem',
                filter: 'drop-shadow(0 0 5px #00FFFF)'
            }}
           />

          {/* Number Line */}
          <div className="w-full h-1 bg-primary shadow-glow-primary relative">
            {numberLineTicks.map(tickValue => {
              const isJumpTarget = (tickValue / problem.jumpSize) > 0 && tickValue % problem.jumpSize === 0;
              const isJumped = correctJumps.includes(tickValue);

              return (
                <div
                  key={tickValue}
                  className="absolute -top-1/2 flex flex-col items-center -translate-x-1/2"
                  style={{ left: `${(tickValue / numberLineWidth) * 100}%` }}
                >
                  <div className={cn("w-0.5 bg-primary", tickValue % 5 === 0 ? "h-4" : "h-2")} />
                  <span className="mt-2 text-xs text-white">
                    {tickValue % 5 === 0 || tickValue === 0 ? tickValue : ''}
                  </span>
                  
                  <button
                    onClick={() => handleNumberClick(tickValue)}
                    className={cn(
                        "absolute -bottom-8 w-6 h-6 rounded-full border-2 border-transparent transition-all",
                        isJumpTarget && "border-primary/50 hover:bg-primary/50",
                        isJumped && "bg-cyan-400/50 border-cyan-400",
                        feedback === 'incorrect' && "animate-shake"
                    )}
                    disabled={!isJumpTarget || isJumped || !!feedback}
                  />
                </div>
              );
            })}
          </div>
          
          {/* Result Display */}
          <div className="mt-12 text-center text-2xl font-bold">
            <span className="text-white">{problem.jumps}</span>
            <X className="inline-block mx-2 text-primary"/>
            <span className="text-white">{problem.jumpSize}</span>
            <span className="mx-2 text-primary">=</span>
             {feedback === 'correct' ?
                <span className="text-green-400 animate-pulse">{problem.total}</span>
                : <span className="text-white">?</span>
            }
          </div>
        </div>
      </div>
      
       {feedback === 'correct' && (
         <p className="text-green-400 flex items-center gap-2"><Check /> Correct! Path completed.</p>
       )}
       <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
