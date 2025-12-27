
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Box, Circle } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type ModelType = 'area' | 'set';
type Option = {
  numerator: number;
  denominator: number;
  type: ModelType;
  isCorrect: boolean;
};

type Problem = {
  target: {
    numerator: number;
    denominator: number;
  };
  options: Option[];
};

const DENOMINATORS = [2, 3, 4, 5, 6, 8, 10, 12];

const generateProblem = (): Problem => {
  const targetDenominator = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const targetNumerator = Math.floor(Math.random() * targetDenominator) + 1;

  const correctOption: Option = {
    numerator: targetNumerator,
    denominator: targetDenominator,
    type: Math.random() > 0.5 ? 'area' : 'set',
    isCorrect: true,
  };

  const options: Option[] = [correctOption];
  while (options.length < 3) {
    const randomDenom = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
    let randomNum = Math.floor(Math.random() * randomDenom) + 1;

    // Avoid duplicates
    const isDuplicate = options.some(opt => opt.numerator === randomNum && opt.denominator === randomDenom);
    if (!isDuplicate) {
        options.push({
            numerator: randomNum,
            denominator: randomDenom,
            type: Math.random() > 0.5 ? 'area' : 'set',
            isCorrect: false,
        });
    }
  }

  return {
    target: { numerator: targetNumerator, denominator: targetDenominator },
    options: options.sort(() => Math.random() - 0.5),
  };
};

const AreaModel = ({ n, d }: { n: number, d: number }) => (
    <div className="flex w-full h-12 bg-black/30 rounded-md">
        {Array.from({ length: d }).map((_, i) => (
            <div
                key={i}
                className={cn(
                    "flex-1 border-r border-primary/30 last:border-r-0 flex items-center justify-center transition-all duration-300",
                    i < n && "bg-cyan-500/30"
                )}
            />
        ))}
    </div>
);

const SetModel = ({ n, d }: { n: number, d: number }) => (
    <div className="grid grid-cols-5 gap-1.5 w-full h-12 items-center">
        {Array.from({ length: d }).map((_, i) => (
            <div key={i} className={cn("w-5 h-5 rounded-full", i < n ? "bg-red-500/80" : "bg-secondary")}/>
        ))}
    </div>
);

type WholesAndPartsProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function WholesAndParts({ lesson, chapter }: WholesAndPartsProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedOption, setSelectedOption] = useState<Option | null>(null);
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

  const handleSelect = (option: Option) => {
    if (feedback || !problem) return;
    
    setSelectedOption(option);
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Find the model for ${problem.target.numerator}/${problem.target.denominator}`,
        userAnswer: `Model of ${option.numerator}/${option.denominator}`,
        isCorrect: option.isCorrect,
    });

    if (option.isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 1500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
          setFeedback(null);
          setSelectedOption(null);
      }, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const { target, options } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Data Detective: Wholes & Parts</h2>
        <p className="text-muted-foreground">Find the model that matches the target fraction.</p>
      </div>

      <Card className="w-full max-w-sm bg-secondary/30 border-2 border-dashed border-primary/50 p-6 text-center">
        <p className="text-sm text-cyan-300">Target Signature</p>
        <p className="text-6xl font-bold text-white tracking-wider">
            {target.numerator}/{target.denominator}
        </p>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
        {options.map((option, i) => {
          const isSelected = selectedOption === option;
          
          return (
            <Card
              key={i}
              onClick={() => handleSelect(option)}
              className={cn(
                "p-4 bg-secondary/20 border-2 border-primary/30 cursor-pointer hover:border-primary transition-all",
                isSelected && feedback === 'correct' && "border-green-500 bg-green-950/50 shadow-lg scale-105",
                isSelected && feedback === 'incorrect' && "border-destructive bg-red-950/50 animate-shake"
              )}
            >
              <CardContent className="p-0 flex flex-col items-center justify-center gap-4 min-h-[6rem]">
                  {option.type === 'area' 
                    ? <AreaModel n={option.numerator} d={option.denominator} />
                    : <SetModel n={option.numerator} d={option.denominator} />
                  }
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="h-10 mt-2 text-lg font-bold">
        {feedback === 'correct' && <p className="text-green-400 flex items-center gap-2"><Check/> Match Confirmed!</p>}
        {feedback === 'incorrect' && <p className="text-destructive flex items-center gap-2 animate-shake"><X/> No Match. Recalibrating...</p>}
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
