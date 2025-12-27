
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Shield, Crosshair } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Fraction = {
  n: number; // numerator
  d: number; // denominator
};

type Problem = {
  f1: Fraction;
  f2: Fraction;
  correctAnswer: 'f1' | 'f2';
};

const DENOMINATORS = [3, 4, 5, 6, 8, 10, 12];

const generateProblem = (): Problem => {
  const d = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  let n1, n2;
  do {
    n1 = Math.floor(Math.random() * (d - 1)) + 1;
    n2 = Math.floor(Math.random() * (d - 1)) + 1;
  } while (n1 === n2);

  const f1 = { n: n1, d };
  const f2 = { n: n2, d };
  
  const correctAnswer = n1 > n2 ? 'f1' : 'f2';

  // Randomly swap positions
  if (Math.random() > 0.5) {
      return { f1, f2, correctAnswer };
  } else {
      return { f1: f2, f2: f1, correctAnswer: correctAnswer === 'f1' ? 'f2' : 'f1' };
  }
};

type NumeratorKnightProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function NumeratorKnight({ lesson, chapter }: NumeratorKnightProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedDrone, setSelectedDrone] = useState<'f1' | 'f2' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedDrone(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelect = (drone: 'f1' | 'f2') => {
    if (feedback || !problem) return;
    
    setSelectedDrone(drone);
    const isCorrect = drone === problem.correctAnswer;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Which is greater? ${problem.f1.n}/${problem.f1.d} or ${problem.f2.n}/${problem.f2.d}`,
        userAnswer: drone === 'f1' ? `${problem.f1.n}/${problem.f1.d}` : `${problem.f2.n}/${problem.f2.d}`,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 1500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setSelectedDrone(null);
      }, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const { f1, f2 } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
        <div className="text-center">
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Numerator Knight</h2>
            <p className="text-muted-foreground">Target and neutralize the drone with the greater value.</p>
        </div>

        <div className="flex items-center justify-center gap-6 md:gap-12">
          {(['f1', 'f2'] as const).map((id) => {
            const fraction = id === 'f1' ? f1 : f2;
            const isSelected = selectedDrone === id;
            const isCorrect = problem.correctAnswer === id;

            return (
              <Card
                key={id}
                onClick={() => handleSelect(id)}
                className={cn(
                  "w-40 h-40 md:w-48 md:h-48 bg-secondary/30 border-2 p-4 cursor-pointer transition-all duration-300 transform hover:scale-105 hover:border-primary",
                  isSelected && feedback === 'correct' && "border-green-500 bg-green-950/50 shadow-[0_0_20px_#39FF14]",
                  isSelected && feedback === 'incorrect' && "border-destructive bg-red-950/50 animate-shake",
                  !isSelected && !!feedback && 'opacity-50'
                )}
              >
                <CardContent className="p-0 flex flex-col items-center justify-center h-full gap-2">
                    <span className="text-5xl md:text-6xl font-bold text-white">{fraction.n}/{fraction.d}</span>
                    {isSelected && feedback && (
                      <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                        {isCorrect ? 
                          <Check className="w-16 h-16 text-green-400"/> :
                          <X className="w-16 h-16 text-destructive"/>
                        }
                      </div>
                    )}
                </CardContent>
              </Card>
            )
          })}
        </div>

        <div className="h-16 flex flex-col items-center justify-center gap-2">
            {feedback === 'correct' && 
                <p className="text-green-400 flex items-center gap-2 font-bold text-lg animate-fade-in-up">
                    <Crosshair/> Target Neutralized!
                </p>
            }
            {feedback === 'incorrect' && 
                <p className="text-destructive flex items-center gap-2 font-bold text-lg animate-fade-in-up">
                    <Shield/> Shields Hit! Incorrect target.
                </p>
            }
            {!feedback && <p className="text-muted-foreground">Select the larger fraction.</p>}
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
