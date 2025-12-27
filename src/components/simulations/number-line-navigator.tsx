
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, X, MapPin } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  numerator: number;
  denominator: number;
};

const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];

const generateProblem = (): Problem => {
  const denominator = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const numerator = Math.floor(Math.random() * denominator) + 1;
  return { numerator, denominator };
};

type NumberLineNavigatorProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function NumberLineNavigator({ lesson, chapter }: NumberLineNavigatorProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [selectedTick, setSelectedTick] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setSelectedTick(null);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleTickClick = (numerator: number) => {
    if (feedback || !problem) return;

    setSelectedTick(numerator);
    const isCorrect = numerator === problem.numerator;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Locate ${problem.numerator}/${problem.denominator} on the number line.`,
        userAnswer: `${numerator}/${problem.denominator}`,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setSelectedTick(null);
      }, 1500);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { numerator, denominator } = problem;
  const numberLineTicks = Array.from({ length: denominator + 1 }, (_, i) => i);

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Number Line Navigator</h2>
        <p className="text-muted-foreground">Place the beacon at the correct fraction.</p>
      </div>

      <Card className="w-full max-w-md bg-secondary/30 border border-primary/20 p-4 text-center">
        <p className="text-lg text-cyan-300">Target Beacon</p>
        <p className="text-5xl font-bold text-white">
          {numerator}/{denominator}
        </p>
      </Card>
      
      <div className="w-full max-w-4xl relative pt-12 pb-8">
        {/* Number Line */}
        <div className="w-full h-1.5 bg-primary shadow-glow-primary rounded-full" />
        
        {/* Ticks and Buttons */}
        <div className="absolute top-0 left-0 w-full h-full flex justify-between">
          {numberLineTicks.map(tickNumerator => {
            const isSelected = selectedTick === tickNumerator;
            const isCorrect = feedback === 'correct' && isSelected;
            const isIncorrect = feedback === 'incorrect' && isSelected;
            
            return (
              <div 
                key={tickNumerator}
                className="h-full flex flex-col items-center justify-start relative"
                style={{
                    left: `${(tickNumerator / denominator) * 100}%`,
                    position: 'absolute'
                }}
              >
                {/* Tick Mark */}
                <div className="w-0.5 h-4 bg-primary"/>
                {/* Tick Label */}
                <span className="mt-2 text-sm text-white">{tickNumerator}/{denominator}</span>
                {/* Beacon Placeholder */}
                <button
                  onClick={() => handleTickClick(tickNumerator)}
                  disabled={!!feedback}
                  className="w-8 h-8 rounded-full border-2 border-primary/50 absolute top-12 hover:bg-primary/30 transition-colors"
                />
                
                {isSelected && (
                  <MapPin 
                    className={cn(
                        "w-10 h-10 absolute top-10 transition-all duration-300",
                        isCorrect && "text-green-400 animate-pulse",
                        isIncorrect && "text-destructive animate-shake"
                    )}
                  />
                )}
                {isCorrect && <div className="absolute top-0 w-0.5 h-12 bg-green-400 animate-beam-up" />}
              </div>
            );
          })}
        </div>
      </div>
      
      <div className="h-10 mt-4">
        {feedback === 'correct' && (
          <p className="text-green-400 text-lg flex items-center gap-2 animate-fade-in-up">
            <Check /> Correct Beacon Placement!
          </p>
        )}
        {feedback === 'incorrect' && (
          <p className="text-destructive text-lg flex items-center gap-2 animate-shake">
            <X /> Incorrect Position. Recalibrating...
          </p>
        )}
      </div>

       <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px); }
          20%, 40%, 60%, 80% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
        @keyframes beam-up {
            from {
                height: 0;
                opacity: 1;
            }
            to {
                height: 3rem;
                opacity: 0;
            }
        }
        .animate-beam-up {
            animation: beam-up 0.7s ease-out forwards;
        }
      `}</style>
    </div>
  );
}
