
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, ScanEye } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Fraction = {
  n: number; // numerator
  d: number; // denominator
};

type Problem = {
  f1: Fraction;
  f2: Fraction;
  correctOperator: '<' | '>' | '=';
};

const DENOMINATORS = Array.from({ length: 19 }, (_, i) => i + 2); // 2 to 20

const generateProblem = (): Problem => {
  let f1: Fraction, f2: Fraction;
  const sameDenominator = Math.random() > 0.3; // 70% chance of same denominator

  if (sameDenominator) {
    const d = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
    let n1, n2;
    do {
      n1 = Math.floor(Math.random() * d) + 1;
      n2 = Math.floor(Math.random() * d) + 1;
    } while (n1 === n2);
    f1 = { n: n1, d };
    f2 = { n: n2, d };
  } else { // Same numerator
    const n = Math.floor(Math.random() * 4) + 1; // 1-4 for numerators
    let d1, d2;
    do {
      d1 = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
      d2 = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
    } while (d1 === d2);
    f1 = { n, d: d1 };
    f2 = { n, d: d2 };
  }

  const val1 = f1.n / f1.d;
  const val2 = f2.n / f2.d;
  let correctOperator: '<' | '>' | '=';
  if (val1 < val2) correctOperator = '<';
  else if (val1 > val2) correctOperator = '>';
  else correctOperator = '=';

  return { f1, f2, correctOperator };
};

const FractionBar = ({ n, d, colorClass }: { n: number; d: number; colorClass: string }) => (
    <div className="w-full h-12 bg-secondary/50 rounded-md flex overflow-hidden border-2 border-primary/30">
        {Array.from({ length: d }).map((_, i) => (
            <div
                key={i}
                className={cn(
                    "flex-1 border-r border-primary/20 last:border-r-0 transition-all duration-500",
                    i < n && colorClass
                )}
            />
        ))}
    </div>
);

type GreatComparisonProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function GreatComparison({ lesson, chapter }: GreatComparisonProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<string | null>(null);
  const [showVisualizer, setShowVisualizer] = useState(false);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedOperator(null);
    setShowVisualizer(false);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelect = (operator: '<' | '>' | '=') => {
    if (feedback || !problem) return;
    
    setSelectedOperator(operator);
    const isCorrect = operator === problem.correctOperator;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Compare ${problem.f1.n}/${problem.f1.d} and ${problem.f2.n}/${problem.f2.d}`,
        userAnswer: operator,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 1200);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
          setFeedback(null);
          setSelectedOperator(null);
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const operators: ('<' | '>' | '=')[] = ['<', '>', '='];

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
        <div className="text-center">
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">The Great Comparison</h2>
            <p className="text-muted-foreground">Choose the correct symbol to open the security gate.</p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 w-full max-w-3xl">
            <div className="flex-1 w-full space-y-3">
                <Card className="w-full h-24 bg-cyan-950/30 border-2 border-cyan-500/50 flex items-center justify-center">
                    <span className="text-6xl font-bold text-cyan-300">{problem.f1.n}/{problem.f1.d}</span>
                </Card>
                {showVisualizer && <FractionBar n={problem.f1.n} d={problem.f1.d} colorClass="bg-cyan-500/70" />}
            </div>

             <div className="flex md:flex-col gap-3">
                {operators.map(op => {
                    const isSelected = selectedOperator === op;
                    const isCorrect = problem.correctOperator === op;
                    return (
                        <Button
                            key={op}
                            onClick={() => handleSelect(op)}
                            disabled={!!feedback}
                            className={cn(
                                "w-16 h-16 text-4xl font-black transition-all",
                                "bg-secondary/50 hover:bg-secondary border-2 border-primary/40",
                                isSelected && feedback === 'correct' && "bg-green-500/50 border-green-400",
                                isSelected && feedback === 'incorrect' && "bg-destructive/50 border-destructive animate-shake"
                            )}
                        >
                            {op}
                        </Button>
                    );
                })}
            </div>

            <div className="flex-1 w-full space-y-3">
                <Card className="w-full h-24 bg-red-950/30 border-2 border-red-500/50 flex items-center justify-center">
                    <span className="text-6xl font-bold text-red-300">{problem.f2.n}/{problem.f2.d}</span>
                </Card>
                {showVisualizer && <FractionBar n={problem.f2.n} d={problem.f2.d} colorClass="bg-red-500/70" />}
            </div>
        </div>

        <div className="h-16 flex flex-col items-center justify-center gap-2">
            <Button variant="outline" onClick={() => setShowVisualizer(s => !s)} disabled={showVisualizer}>
                <ScanEye className="mr-2"/> Scan
            </Button>
            {feedback && (
                <div className="text-xl font-bold">
                    {feedback === 'correct' ?
                        <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check/> Gate Unlocked!</p> :
                        <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X/> Access Denied!</p>
                    }
                </div>
            )}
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
