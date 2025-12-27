
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Divide, Loader, RefreshCw, Shield } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Fact = {
  text: string;
  isCorrect: boolean;
};

type Problem = {
  dividend: number;
  divisor: number;
  quotient: number;
  options: Fact[];
};

const generateProblem = (): Problem => {
  let divisor, quotient, dividend;
  do {
    divisor = Math.floor(Math.random() * 90) + 10; // 10-99
    quotient = Math.floor(Math.random() * 8) + 2; // 2-9
    dividend = divisor * quotient;
  } while (dividend < 100 || dividend > 9999);


  const correctOption: Fact = {
    text: `${divisor} × ${quotient} = ${dividend}`,
    isCorrect: true,
  };

  const options = new Set<string>([correctOption.text]);
  while (options.size < 3) {
    const wrongQuotient = Math.floor(Math.random() * 9) + 2;
    if (wrongQuotient !== quotient) {
      options.add(`${divisor} × ${wrongQuotient} = ${divisor * wrongQuotient}`);
    }
  }

  const shuffledOptions = Array.from(options)
    .map(text => ({
      text,
      isCorrect: text === correctOption.text,
    }))
    .sort(() => Math.random() - 0.5);

  return {
    dividend,
    divisor,
    quotient,
    options: shuffledOptions,
  };
};

type InverseInvadersProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function InverseInvaders({ lesson, chapter }: InverseInvadersProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedText, setSelectedText] = useState<string | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedText(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelect = (option: Fact) => {
    if (feedback || !problem) return;

    setSelectedText(option.text);
    const isCorrect = option.isCorrect;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Find the inverse of ${problem.dividend} ÷ ${problem.divisor}`,
        userAnswer: option.text,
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
        setSelectedText(null);
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Inverse Invaders</h2>
        <p className="text-muted-foreground">Neutralize the division virus with a multiplication shield.</p>
      </div>

      <Card className={cn(
          "w-64 bg-red-950/50 border-2 border-dashed border-destructive/50 p-6 text-center transition-all",
          feedback === 'correct' && 'opacity-0 scale-50 -translate-y-10'
      )}>
        <p className="text-sm text-red-400">Virus Detected</p>
        <p className="text-5xl font-bold text-white tracking-wider flex items-center justify-center gap-2">
          {problem.dividend} <Divide className="h-8 w-8" /> {problem.divisor}
        </p>
      </Card>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-4xl">
        {problem.options.map(option => {
          const isSelected = selectedText === option.text;
          
          return (
            <Button
              key={option.text}
              onClick={() => handleSelect(option)}
              disabled={!!feedback}
              className={cn(
                "h-24 text-2xl font-bold transition-all duration-300 transform flex items-center justify-center gap-2",
                "bg-cyan-900/50 hover:bg-cyan-900/80 border-2 border-cyan-500/50 text-cyan-300",
                "hover:shadow-[0_0_15px_rgba(0,255,255,0.5)]",
                isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 text-white animate-pulse",
                isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
              )}
            >
                <Shield />
                <span>{option.text}</span>
            </Button>
          )
        })}
      </div>
       
       <div className="h-10 mt-4 text-xl font-bold">
         {feedback === 'correct' && <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> Virus Neutralized!</p>}
         {feedback === 'incorrect' && <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X /> Shield Failed!</p>}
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
