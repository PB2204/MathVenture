'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Zap } from 'lucide-react';

const ELITE_FACTORS = [3, 4, 6, 7, 8, 9, 11, 12];
const OTHER_FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];

type Problem = {
  factor1: number;
  factor2: number;
  answer: number;
  options: number[];
};

const generateProblem = (): Problem => {
  let factor1, factor2, answer;
  do {
    factor1 = ELITE_FACTORS[Math.floor(Math.random() * ELITE_FACTORS.length)];
    factor2 = OTHER_FACTORS[Math.floor(Math.random() * OTHER_FACTORS.length)];
    answer = factor1 * factor2;
  } while (answer < 100 || answer > 9999);


  const options = new Set<number>([answer]);
  while (options.size < 3) {
    const wrongAnswerOffset = (Math.floor(Math.random() * 5) - 2) * factor1;
    const wrongAnswer = answer + wrongAnswerOffset;
    if (wrongAnswer > 0 && wrongAnswer !== answer) {
      options.add(wrongAnswer);
    }
  }

  return {
    factor1,
    factor2,
    answer,
    options: Array.from(options).sort(() => Math.random() - 0.5),
  };
};

export default function FactFire() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedAnswer(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAnswer = (option: number) => {
    if (feedback) return;
    
    setSelectedAnswer(option);
    
    if (option === problem?.answer) {
      setFeedback('correct');
      addXp(10 + streak); // Bonus XP for streaks
      setStreak(prev => prev + 1);
      setTimeout(startNewProblem, 800);
    } else {
      setFeedback('incorrect');
      setStreak(0);
      setTimeout(startNewProblem, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Fact Fire</h2>
        <p className="text-muted-foreground">Hit the correct target to score!</p>
      </div>

      <div className="absolute top-4 right-4 text-yellow-400 font-bold flex items-center gap-2">
        <Zap />
        Streak: {streak}
      </div>

      <Card className="w-full max-w-sm bg-secondary/30 border-2 border-dashed border-primary/50 p-6 text-center">
        <p className="text-6xl font-bold text-white tracking-wider">
            {problem.factor1} <X className="inline-block h-12 w-12" /> {problem.factor2}
        </p>
      </Card>
      
      <div className="grid grid-cols-3 gap-4 w-full max-w-lg">
        {problem.options.map(option => {
          const isSelected = selectedAnswer === option;
          const isCorrect = problem.answer === option;

          return (
            <Button
              key={option}
              onClick={() => handleAnswer(option)}
              disabled={!!feedback}
              className={cn(
                "h-24 text-4xl font-bold transition-all duration-300 transform",
                "bg-secondary/50 hover:bg-secondary/80 border-2 border-primary/30",
                isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 animate-pulse",
                isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
              )}
            >
              {feedback && isSelected ? (isCorrect ? <Check size={40} /> : <X size={40}/>) : option}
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
