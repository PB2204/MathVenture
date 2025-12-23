'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { BrainCircuit, Check, X } from 'lucide-react';
import { useGamification } from '@/context/gamification-context';

type Problem = {
  num1: number;
  num2: number;
  options: number[];
  correctAnswer: number;
};

const generateNewProblem = (): Problem => {
  const num1 = Math.floor(Math.random() * 800) + 101; // 101-900
  const num2 = Math.floor(Math.random() * 800) + 101; // 101-900
  const actualSum = num1 + num2;
  const correctAnswer = Math.round(actualSum / 100) * 100;

  const incorrectAnswers = new Set<number>();
  while (incorrectAnswers.size < 2) {
    const offset = (Math.floor(Math.random() * 3) - 1) * 100; // -100, 0, or 100
    if (offset === 0 && Math.random() > 0.5) continue; // Avoid correct answer too often
    const potentialAnswer = correctAnswer + offset;
    if (potentialAnswer !== correctAnswer && potentialAnswer > 0) {
      incorrectAnswers.add(potentialAnswer);
    }
  }

  const options = [...incorrectAnswers, correctAnswer].sort(() => Math.random() - 0.5);

  return { num1, num2, options, correctAnswer };
};

export default function GreatEstimate() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [key, setKey] = useState(0);
  const { addXp } = useGamification();

  useEffect(() => {
    setProblem(generateNewProblem());
  }, []);

  const handleAnswer = useCallback((selectedOption: number) => {
    if (feedback || !problem) return;

    setSelectedAnswer(selectedOption);

    if (selectedOption === problem.correctAnswer) {
      setFeedback('correct');
      addXp(15);
    } else {
      setFeedback('incorrect');
    }

    setTimeout(() => {
      setFeedback(null);
      setSelectedAnswer(null);
      setProblem(generateNewProblem());
      setKey(prev => prev + 1);
    }, 2000);
  }, [problem, feedback, addXp]);
  

  if (!problem) {
    return (
      <div className="flex items-center justify-center h-full min-h-[300px]">
        <p className="text-muted-foreground">Loading Estimation Engine...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 space-y-12 h-full">
      <div className="text-center space-y-2">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Estimate the Sum</h2>
        <p className="text-muted-foreground">Scan the Data Chips and select the best estimate for the signal.</p>
      </div>
      
      <div 
        key={key}
        className="animate-fade-in-down"
      >
        <Card className="bg-secondary/30 border-2 border-dashed border-primary/50 rounded-lg w-72 h-40 flex items-center justify-center">
          <CardContent className="p-0 flex flex-col items-center justify-center text-center">
            <BrainCircuit className="w-8 h-8 text-primary mb-2" />
            <span className="text-5xl font-mono font-bold text-white tracking-wider">
              {problem.num1} + {problem.num2}
            </span>
          </CardContent>
        </Card>
      </div>

      <div className="flex items-center justify-center gap-4 md:gap-8 w-full max-w-2xl">
        {problem.options.map((option) => {
          const isSelected = selectedAnswer === option;
          const isCorrect = problem.correctAnswer === option;
          
          return (
            <Button
              key={option}
              onClick={() => handleAnswer(option)}
              disabled={!!feedback}
              className={cn(
                "group w-32 h-32 md:w-40 md:h-40 text-4xl font-mono transition-all duration-300 transform rounded-full",
                "bg-secondary/50 border-primary/50 border-2 text-primary",
                "hover:bg-primary/20 hover:shadow-glow-primary",
                // Base blur effect
                "blur-sm hover:blur-none",
                // Feedback states
                feedback && "blur-none", // Remove blur when feedback is shown
                feedback && isCorrect && "bg-green-500/30 border-green-500 text-white animate-pulse",
                feedback === 'correct' && isSelected && "shadow-[0_0_20px_#39FF14]",
                feedback === 'incorrect' && isSelected && "bg-destructive/30 border-destructive animate-shake"
              )}
            >
              <div className='relative flex flex-col items-center justify-center gap-2'>
                {option}
                {feedback && isSelected && (
                  <div className="absolute -top-3 -right-3">
                    {isCorrect ? 
                      <Check className="w-8 h-8 bg-green-500 text-white rounded-full p-1" /> : 
                      <X className="w-8 h-8 bg-destructive text-white rounded-full p-1" />}
                  </div>
                )}
              </div>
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
