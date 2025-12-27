
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Rocket, Zap } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  factor1: number; // Single digit
  factor2: number; // Multiple of 10
  product: number;
  options: number[];
};

const generateProblem = (): Problem => {
  let factor1, factor2_base, product;
  do {
    factor1 = Math.floor(Math.random() * 8) + 2; // 2-9
    factor2_base = Math.floor(Math.random() * 90) + 10; // 10-99
    product = factor1 * (factor2_base * 10);
  } while (product < 100 || product > 9999);
  
  const factor2 = factor2_base * 10;

  const options = new Set<number>([factor2]);
  while (options.size < 4) {
    const random_base = Math.floor(Math.random() * 90) + 10;
    options.add(random_base * 10);
  }

  return {
    factor1,
    factor2,
    product,
    options: Array.from(options).sort(() => Math.random() - 0.5),
  };
};

type MultiplesOf10ThrusterProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function MultiplesOf10Thruster({ lesson, chapter }: MultiplesOf10ThrusterProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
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

  const handleSelect = (option: number) => {
    if (feedback || !problem) return;
    
    setSelectedOption(option);
    const isCorrect = option === problem.factor2;
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `What number makes ${problem.factor1} x ? = ${problem.product}`,
        userAnswer: `${option}`,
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
          setSelectedOption(null);
      }, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Multiples of 10 Thruster</h2>
        <p className="text-muted-foreground">Select the correct fuel injector to reach target power.</p>
      </div>

      <div className="relative flex flex-col items-center gap-4">
        <Card className="w-64 bg-secondary/30 border-2 border-dashed border-primary/50 p-4 text-center">
            <p className="text-sm text-cyan-300">Target Power</p>
            <p className="text-5xl font-bold text-white tracking-wider">
                {problem.product}
            </p>
        </Card>
        
        <Rocket className={cn("w-16 h-16 text-white transition-all duration-1000", feedback === 'correct' && 'translate-y-[-200px] opacity-0 scale-50')}/>

        <Card className="w-64 bg-secondary/30 border-2 border-dashed border-primary/50 p-4 text-center">
            <p className="text-sm text-cyan-300">Base Factor</p>
            <p className="text-5xl font-bold text-white tracking-wider">
                {problem.factor1} <X className="inline-block" /> ?
            </p>
        </Card>
      </div>
      
      <div className="flex items-center justify-center gap-3">
        {problem.options.map(option => {
          const isSelected = selectedOption === option;
          const isCorrect = problem?.factor2 === option;

          return (
            <Button
              key={option}
              onClick={() => handleSelect(option)}
              disabled={!!feedback}
              className={cn(
                "h-20 w-24 text-2xl font-bold transition-all duration-300 transform",
                "bg-cyan-900/50 hover:bg-cyan-900/80 border-2 border-cyan-500/50 text-cyan-300",
                "hover:shadow-[0_0_15px_rgba(0,255,255,0.5)]",
                isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 text-white animate-pulse",
                isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
              )}
            >
              {feedback && isSelected ? (isCorrect ? <Check size={32} /> : <X size={32}/>) : option}
            </Button>
          )
        })}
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
