
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Zap, Divide } from 'lucide-react';
import { useParams } from 'next/navigation';
import type { Chapter, Lesson } from '@/lib/syllabus';

const ELITE_FACTORS = [3, 4, 6, 7, 8, 9, 11, 12];
const OTHER_FACTORS = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const DIVISORS = [2, 3, 4, 5, 6, 7, 8, 9];

type MultiplicationProblem = {
  text: string;
  answer: number;
  options: number[];
  type: 'multiplication';
};

type DivisionOption = {
    dividend: number;
    divisor: number;
    isCorrect: boolean;
}

type DivisionProblem = {
    text: string; // Target quotient
    answer: number; // Correct dividend
    target: number;
    options: DivisionOption[];
    type: 'division';
}

type Problem = MultiplicationProblem | DivisionProblem;


const generateMultiplicationProblem = (): Omit<MultiplicationProblem, 'type'> => {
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
    text: `${factor1} × ${factor2}`,
    answer,
    options: Array.from(options).sort(() => Math.random() - 0.5),
  };
};

const generateDivisionProblem = (): Omit<DivisionProblem, 'type'> => {
    const targetQuotient = DIVISORS[Math.floor(Math.random() * DIVISORS.length)];
    const correctDivisor = Math.floor(Math.random() * 8) + 2;
    const correctDividend = targetQuotient * correctDivisor;
    
    const correctOption: DivisionOption = {
        dividend: correctDividend,
        divisor: correctDivisor,
        isCorrect: true,
    };

    const options: DivisionOption[] = [correctOption];
    
    while(options.length < 3) {
        const wrongDivisor = DIVISORS.filter(d => d !== correctDivisor)[Math.floor(Math.random() * (DIVISORS.length - 1))];
        const wrongQuotient = targetQuotient + (Math.random() > 0.5 ? 1 : -1) * (Math.floor(Math.random() * 2) + 1) ;
        const wrongDividend = wrongQuotient * wrongDivisor;

        if (wrongDividend !== correctDividend && wrongQuotient > 0 && wrongDividend > 0) {
            options.push({
                dividend: wrongDividend,
                divisor: wrongDivisor,
                isCorrect: false,
            });
        }
    }

    return {
        text: `Find path = ${targetQuotient}`,
        answer: correctDividend,
        target: targetQuotient,
        options: options.sort(() => Math.random() - 0.5),
    }
}

type FactFireProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function FactFire({ lesson, chapter }: FactFireProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const params = useParams();
  const lessonId = params.lessonId;
  const chapterId = params.chapterId;
  
  const isDivisionMode = chapterId === '7' && lessonId === '1';

  const startNewProblem = useCallback(() => {
    if (isDivisionMode) {
        setProblem({ ...generateDivisionProblem(), type: 'division' });
    } else {
        setProblem({ ...generateMultiplicationProblem(), type: 'multiplication' });
    }
    setFeedback(null);
    setSelectedAnswer(null);
    setKey(Date.now());
  }, [isDivisionMode]);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAnswer = (option: number | DivisionOption) => {
    if (feedback || !problem) return;
    
    let answerValue: number;
    let isCorrect: boolean;
    let userAnswerText: string;

    if (typeof option === 'number') { // Multiplication mode
        answerValue = option;
        isCorrect = option === problem.answer;
        userAnswerText = `${option}`;
    } else { // Division mode
        answerValue = option.dividend;
        isCorrect = option.isCorrect;
        userAnswerText = `${option.dividend} ÷ ${option.divisor}`;
    }

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: problem.text,
        userAnswer: userAnswerText,
        isCorrect,
    });
    
    setSelectedAnswer(answerValue);
    
    if (isCorrect) {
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
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">{isDivisionMode ? 'The Divider' : 'Fact Fire'}</h2>
        <p className="text-muted-foreground">
            {isDivisionMode ? 'Choose the path that matches the target quotient.' : 'Hit the correct target to score!'}
        </p>
      </div>

      <div className="absolute top-4 right-4 text-yellow-400 font-bold flex items-center gap-2">
        <Zap />
        Streak: {streak}
      </div>

      <Card className="w-full max-w-sm bg-secondary/30 border-2 border-dashed border-primary/50 p-6 text-center">
        <p className="text-6xl font-bold text-white tracking-wider">
            {problem.text}
        </p>
      </Card>
      
      <div className="grid grid-cols-3 gap-4 w-full max-w-2xl">
        {problem.type === 'multiplication' ? problem.options.map(option => {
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
        }) : 
        problem.options.map((option) => {
            const isSelected = selectedAnswer === option.dividend;
            return (
              <Button
                key={`${option.dividend}-${option.divisor}`}
                onClick={() => handleAnswer(option)}
                disabled={!!feedback}
                className={cn(
                  "h-24 text-2xl md:text-3xl font-bold transition-all duration-300 transform",
                  "bg-secondary/50 hover:bg-secondary/80 border-2 border-primary/30",
                  isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 animate-pulse",
                  isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
                )}
              >
                {feedback && isSelected 
                    ? (option.isCorrect ? <Check size={40} /> : <X size={40}/>) 
                    : `${option.dividend} ÷ ${option.divisor}`}
              </Button>
            );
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
