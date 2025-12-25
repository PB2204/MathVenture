
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, ScanLine } from 'lucide-react';

type Problem = {
  denominator: number;
  options: number[];
};

const DENOMINATORS = [2, 3, 4, 6, 8];

const generateProblem = (): Problem => {
  const denominator = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  
  const options = new Set<number>([denominator]);
  while(options.size < 3) {
    options.add(DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)]);
  }

  return {
    denominator,
    options: Array.from(options).sort(() => Math.random() - 0.5),
  };
};

export default function UnitFractionUnit() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedOption(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelect = (option: number) => {
    if (feedback || !problem) return;
    
    setSelectedOption(option);

    if (option === problem.denominator) {
      setFeedback('correct');
      addXp(10);
      setTimeout(startNewProblem, 1200);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const { denominator, options } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Unit Fraction Scanner</h2>
        <p className="text-muted-foreground">Scan the highlighted energy cell and identify its value.</p>
      </div>

      <div className="w-full max-w-lg">
        <Card className="bg-secondary/20 border border-primary/20 p-4">
            <div className="flex w-full h-16 bg-black/30 rounded-md">
                {Array.from({ length: denominator }).map((_, i) => (
                    <div 
                        key={i}
                        className={cn(
                            "flex-1 border-r border-primary/30 last:border-r-0 flex items-center justify-center transition-all duration-300",
                            i === 0 && "bg-cyan-500/30",
                            feedback === 'correct' && i === 0 && "bg-green-500/40"
                        )}
                    >
                      {i === 0 && <ScanLine className="w-8 h-8 text-cyan-300" />}
                    </div>
                ))}
            </div>
        </Card>
      </div>
      
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
        {options.map(option => {
          const isSelected = selectedOption === option;
          const isCorrect = problem.denominator === option;

          return (
            <Button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={!!feedback}
              className={cn(
                "h-24 text-4xl font-bold transition-all duration-300 transform",
                "bg-secondary/50 hover:bg-secondary/80 border-2 border-primary/30",
                isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 animate-pulse",
                isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
              )}
            >
              {feedback && isSelected ? (isCorrect ? <Check size={40} /> : <X size={40}/>) : `1/${option}`}
            </Button>
          )
        })}
      </div>
      
      <div className="h-10 mt-2 text-lg font-bold">
        {feedback === 'correct' && <p className="text-green-400 flex items-center gap-2"><Check/> Unit Identified!</p>}
        {feedback === 'incorrect' && <p className="text-destructive flex items-center gap-2 animate-shake"><X/> Scan Failed. Recalibrating...</p>}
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
