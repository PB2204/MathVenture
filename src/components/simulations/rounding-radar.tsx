
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { Target, TrendingDown, TrendingUp } from 'lucide-react';
import { useGamification } from '@/context/gamification-context';
import type { Chapter, Lesson } from '@/lib/syllabus';

const generateNewProblem = () => {
  let number;
  do {
    number = Math.floor(Math.random() * 99899) + 100; // Random number between 100 and 99998
  } while (number % 5 === 0 && (number/10) % 5 === 0);

  const roundTo = Math.pow(10, Math.floor(Math.random() * (Math.floor(Math.log10(number)) -1)) + 1 ); // Round to 10s, 100s, 1000s etc.

  const lowerBound = Math.floor(number / roundTo) * roundTo;
  const upperBound = lowerBound + roundTo;
  const correctAnswer =
    number - lowerBound < upperBound - number ? lowerBound : upperBound;
  return {
    number,
    options: [lowerBound, upperBound],
    correctAnswer,
    roundTo,
  };
};

type RoundingRadarProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function RoundingRadar({ lesson, chapter }: RoundingRadarProps) {
  const [problem, setProblem] = useState<{ number: number; options: number[]; correctAnswer: number; roundTo: number } | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(0);
  const { addXp, addLog } = useGamification();

  useEffect(() => {
    setProblem(generateNewProblem());
  }, []);

  const handleAnswer = useCallback((selectedOption: number) => {
    if (feedback || !problem) return; // Prevent multiple clicks

    const isCorrect = selectedOption === problem.correctAnswer;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Round ${problem.number} to the nearest ${problem.roundTo}`,
        userAnswer: `${selectedOption}`,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(10);
    } else {
      setFeedback('incorrect');
    }

    // After a short delay, generate a new problem
    setTimeout(() => {
      setFeedback(null);
      setProblem(generateNewProblem());
      setKey(prev => prev + 1);
    }, 1500);
  }, [problem, feedback, addXp, addLog, chapter.title, lesson.title]);

  if (!problem) {
    return (
      <div className="flex items-center justify-center h-full min-h-[300px]">
        <p className="text-muted-foreground">Loading Simulation...</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center p-4 md:p-8 space-y-12 h-full">
      <div className="text-center space-y-2">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Incoming Object</h2>
        <p className="text-muted-foreground">Neutralize the meteor by rounding to the nearest {problem.roundTo}.</p>
      </div>
      
      {/* Meteor */}
      <div 
        key={key}
        className="animate-fade-in-down"
      >
        <Card className={cn(
          "bg-secondary/30 border-2 rounded-full w-48 h-48 flex items-center justify-center transition-all duration-500",
          feedback === 'correct' && "border-green-500 shadow-[0_0_30px_#39FF14] scale-110",
          feedback === 'incorrect' && "border-destructive shadow-[0_0_30px_#FF0000] animate-shake"
        )}>
          <CardContent className="p-0 flex flex-col items-center justify-center text-center">
             <Target className="w-8 h-8 text-primary mb-2" />
            <span className="text-6xl font-mono font-bold text-white">{problem.number}</span>
          </CardContent>
        </Card>
      </div>


      {/* Gravity Wells / Targets */}
      <div className="flex items-center justify-center gap-8 md:gap-16 w-full max-w-lg">
        {problem.options.map((option) => (
          <Button
            key={option}
            onClick={() => handleAnswer(option)}
            disabled={!!feedback}
            className={cn(
              "w-48 h-24 text-3xl font-mono transition-all duration-300 transform hover:scale-110",
              "bg-secondary/50 border-primary/50 border-2 text-primary",
              "hover:bg-primary/20 hover:shadow-glow-primary",
              feedback && option === problem.correctAnswer && "bg-green-500/30 border-green-500 text-white animate-pulse",
              feedback === 'incorrect' && option !== problem.correctAnswer && "bg-destructive/30 border-destructive"
            )}
          >
            <div className='flex flex-col items-center justify-center gap-2'>
              {option < problem.number ? <TrendingDown /> : <TrendingUp />}
              {option}
            </div>
          </Button>
        ))}
      </div>
      
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
