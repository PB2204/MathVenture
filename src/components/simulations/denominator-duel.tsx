
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Shield, AlertTriangle, Eye } from 'lucide-react';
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

const DENOMINATORS = Array.from({ length: 11 }, (_, i) => i + 2); // 2 to 12

const generateProblem = (): Problem => {
  const n = Math.floor(Math.random() * 4) + 1; // 1-4 for numerators
  let d1, d2;
  do {
    d1 = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
    d2 = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  } while (d1 === d2);

  const f1 = { n, d: d1 };
  const f2 = { n, d: d2 };
  
  const correctAnswer = f1.d < f2.d ? 'f1' : 'f2';

  // Randomly swap positions
  if (Math.random() > 0.5) {
      return { f1, f2, correctAnswer };
  } else {
      return { f1: f2, f2: f1, correctAnswer: correctAnswer === 'f1' ? 'f2' : 'f1' };
  }
};

const FractionCircle = ({ n, d, colorClass }: { n: number; d: number; colorClass: string }) => {
    const angle = 360 / d;
    const center = 50;
    const radius = 45;
  
    const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
      const angleInRadians = ((angleInDegrees - 90) * Math.PI) / 180.0;
      return {
        x: centerX + radius * Math.cos(angleInRadians),
        y: centerY + radius * Math.sin(angleInRadians),
      };
    };
  
    return (
      <svg viewBox="0 0 100 100" className="w-24 h-24">
        {Array.from({ length: d }).map((_, i) => {
          const startAngle = i * angle;
          const endAngle = startAngle + angle;
          const start = polarToCartesian(center, center, radius, endAngle);
          const end = polarToCartesian(center, center, radius, startAngle);
          const largeArcFlag = angle <= 180 ? '0' : '1';
  
          const dPath = [
            'M', center, center,
            'L', start.x, start.y,
            'A', radius, radius, 0, largeArcFlag, 0, end.x, end.y,
            'Z'
          ].join(' ');
  
          return (
            <path
              key={i}
              d={dPath}
              className={cn(
                'stroke-primary/50 stroke-1',
                i < n ? colorClass : 'fill-secondary/30'
              )}
            />
          );
        })}
      </svg>
    );
  };

type DenominatorDuelProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function DenominatorDuel({ lesson, chapter }: DenominatorDuelProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedDrone, setSelectedDrone] = useState<'f1' | 'f2' | null>(null);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedDrone(null);
    setShowVisualizer(false);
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
      addXp(20); // More XP for this tricky concept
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
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Denominator Duel</h2>
            <p className="text-muted-foreground">Neutralize the drone with the greater value. Remember: smaller denominators mean bigger pieces!</p>
        </div>

        <div className="flex items-center justify-center gap-6 md:gap-12">
          {(['f1', 'f2'] as const).map((id) => {
            const fraction = id === 'f1' ? f1 : f2;
            const isSelected = selectedDrone === id;
            const isCorrect = problem.correctAnswer === id;

            return (
              <div key={id} className="flex flex-col items-center gap-4">
                <Card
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
                <div className={cn("transition-opacity duration-500", showVisualizer ? 'opacity-100' : 'opacity-0')}>
                    <FractionCircle n={fraction.n} d={fraction.d} colorClass={id === 'f1' ? 'fill-cyan-500/50' : 'fill-red-500/50'} />
                </div>
              </div>
            )
          })}
        </div>

        <div className="h-16 flex flex-col items-center justify-center gap-2">
            {feedback === 'correct' && 
                <p className="text-green-400 flex items-center gap-2 font-bold text-lg animate-fade-in-up">
                    <Check/> Target Neutralized!
                </p>
            }
            {feedback === 'incorrect' && 
                <p className="text-destructive flex items-center gap-2 font-bold text-lg animate-fade-in-up">
                    <AlertTriangle/> Incorrect Logic! Shields Hit!
                </p>
            }
            {!feedback && 
                <Button onClick={() => setShowVisualizer(true)} variant="outline">
                    <Eye className="mr-2"/> Visualizer
                </Button>
            }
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
