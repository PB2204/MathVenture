
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, ScanLine } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  numerator: number;
  denominator: number;
  options: { numerator: number; denominator: number }[];
};

const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];

const generateProblem = (): Problem => {
  const denominator = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const numerator = Math.floor(Math.random() * (denominator - 1)) + 1; // 1 to denominator-1

  const correctOption = { numerator, denominator };
  const options = new Set<string>([`${numerator}/${denominator}`]);
  
  while(options.size < 3) {
    const randomDenom = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
    let randomNum;
    if (randomDenom === denominator) {
      // Ensure different numerator for same denominator
      do {
        randomNum = Math.floor(Math.random() * (randomDenom - 1)) + 1;
      } while (randomNum === numerator);
    } else {
      randomNum = Math.floor(Math.random() * (randomDenom - 1)) + 1;
    }

    if (randomNum > 0) {
        options.add(`${randomNum}/${randomDenom}`);
    }
  }

  const parsedOptions = Array.from(options).map(opt => {
      const [num, den] = opt.split('/');
      return { numerator: parseInt(num), denominator: parseInt(den) };
  })

  return {
    numerator,
    denominator,
    options: parsedOptions.sort(() => Math.random() - 0.5),
  };
};

type UnitFractionUnitProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function UnitFractionUnit({ lesson, chapter }: UnitFractionUnitProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const { addXp, addLog } = useGamification();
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

  const handleSelect = (option: {numerator: number, denominator: number}) => {
    if (feedback || !problem) return;
    
    const optionString = `${option.numerator}/${option.denominator}`;
    setSelectedOption(optionString);

    const isCorrect = option.numerator === problem.numerator && option.denominator === problem.denominator;

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Identify the fraction for the highlighted cells.`,
        userAnswer: optionString,
        isCorrect,
    });
    
    if (isCorrect) {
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
  
  const { numerator, denominator, options } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Fraction Scanner</h2>
        <p className="text-muted-foreground">Scan the highlighted energy cells and identify the fraction.</p>
      </div>

      <div className="w-full max-w-lg">
        <Card className="bg-secondary/20 border border-primary/20 p-4">
            <div className="flex w-full h-16 bg-black/30 rounded-md">
                {Array.from({ length: denominator }).map((_, i) => (
                    <div 
                        key={i}
                        className={cn(
                            "flex-1 border-r border-primary/30 last:border-r-0 flex items-center justify-center transition-all duration-300",
                            i < numerator && "bg-cyan-500/30",
                            feedback === 'correct' && i < numerator && "bg-green-500/40"
                        )}
                    >
                      {i < numerator && <ScanLine className="w-8 h-8 text-cyan-300" />}
                    </div>
                ))}
            </div>
        </Card>
      </div>
      
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
        {options.map(option => {
          const optionString = `${option.numerator}/${option.denominator}`;
          const isSelected = selectedOption === optionString;
          const isCorrect = option.numerator === numerator && option.denominator === denominator;

          return (
            <Button
              key={optionString}
              onClick={() => handleSelect(option)}
              disabled={!!feedback}
              className={cn(
                "h-24 text-4xl font-bold transition-all duration-300 transform",
                "bg-secondary/50 hover:bg-secondary/80 border-2 border-primary/30",
                isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 animate-pulse",
                isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
              )}
            >
              {feedback && isSelected ? (isCorrect ? <Check size={40} /> : <X size={40}/>) : optionString}
            </Button>
          )
        })}
      </div>
      
      <div className="h-10 mt-2 text-lg font-bold">
        {feedback === 'correct' && <p className="text-green-400 flex items-center gap-2"><Check/> Value Identified!</p>}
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
