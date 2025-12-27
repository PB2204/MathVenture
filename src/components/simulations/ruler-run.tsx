
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Ruler, Ship } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  length: number; // in quarter inches, e.g., 11 quarters = 2 3/4
  options: number[];
};

const MAX_INCHES = 4;
const QUARTERS_PER_INCH = 4;
const TOTAL_QUARTERS = MAX_INCHES * QUARTERS_PER_INCH;

// Function to format a quarter-inch value into a mixed number string
const formatFraction = (quarters: number): string => {
    if (quarters === 0) return '0';
    const inches = Math.floor(quarters / QUARTERS_PER_INCH);
    const remainingQuarters = quarters % QUARTERS_PER_INCH;
  
    if (remainingQuarters === 0) {
      return `${inches}`;
    }
  
    let numerator = remainingQuarters;
    let denominator = QUARTERS_PER_INCH;
  
    if (numerator % 2 === 0) {
      numerator /= 2;
      denominator /= 2;
    }
  
    if (inches === 0) {
      return `${numerator}/${denominator}`;
    }
  
    return `${inches} ${numerator}/${denominator}`;
  };


const generateProblem = (): Problem => {
  const lengthInQuarters = Math.floor(Math.random() * (TOTAL_QUARTERS - 3)) + 4; // Length from 1 to 4 inches
  
  const options = new Set<number>([lengthInQuarters]);
  while (options.size < 3) {
    const randomOffset = Math.floor(Math.random() * 5) - 2; // -2, -1, 0, 1, 2
    if (randomOffset === 0) continue;
    const newOption = lengthInQuarters + randomOffset;
    if (newOption > 0 && newOption <= TOTAL_QUARTERS) {
      options.add(newOption);
    }
  }

  return {
    length: lengthInQuarters,
    options: Array.from(options).sort((a,b) => a-b),
  };
};

const RulerComponent = () => (
    <div className="w-full h-12 bg-secondary/30 border-2 border-primary/30 rounded-lg relative flex items-center px-2">
      {Array.from({ length: MAX_INCHES * QUARTERS_PER_INCH + 1 }).map((_, i) => {
        const isInchMark = i % QUARTERS_PER_INCH === 0;
        const isHalfInchMark = i % (QUARTERS_PER_INCH / 2) === 0;
        
        let height = '25%';
        if (isInchMark) height = '75%';
        else if (isHalfInchMark) height = '50%';
        
        return (
          <div key={i} className="h-full flex items-end" style={{ width: `${100 / TOTAL_QUARTERS}%` }}>
            <div className="w-0.5 bg-primary/80" style={{ height }}>
                {isInchMark && i > 0 && (
                    <span className="absolute -bottom-6 -translate-x-1/2 text-white">{i / QUARTERS_PER_INCH}</span>
                )}
            </div>
          </div>
        );
      })}
       <span className="absolute -bottom-6 left-0 -translate-x-1/2 text-white">0</span>
    </div>
);

type RulerRunProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function RulerRun({ lesson, chapter }: RulerRunProps) {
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
    const isCorrect = option === problem.length;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Measure the bolt. Correct length: ${formatFraction(problem.length)} in`,
        userAnswer: `${formatFraction(option)} in`,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setSelectedOption(null);
      }, 1500);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }
  
  const boltWidth = (problem.length / TOTAL_QUARTERS) * 100;

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
        <div className="text-center">
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Ruler Run</h2>
            <p className="text-muted-foreground">Measure the Cyber-Bolt to the nearest quarter inch.</p>
        </div>

        <div className="w-full max-w-2xl space-y-4">
            {/* The object to be measured */}
            <div className="h-10 bg-cyan-600/50 border-2 border-cyan-400 rounded-md shadow-[0_0_15px_#00ffff]" style={{width: `${boltWidth}%`}}>
                <div className="w-full h-full flex items-center justify-center text-cyan-200">
                    <Ruler />
                </div>
            </div>
            {/* The Ruler */}
            <RulerComponent />
        </div>

        <Card className="w-full max-w-2xl bg-secondary/20 p-4">
            <CardContent className="p-0">
                <p className="text-center mb-4 text-muted-foreground">Select the correct measurement:</p>
                <div className="grid grid-cols-3 gap-4">
                    {problem.options.map(option => {
                        const isSelected = selectedOption === option;
                        const isCorrect = problem.length === option;

                        return (
                            <Button
                                key={option}
                                onClick={() => handleSelect(option)}
                                disabled={!!feedback}
                                className={cn(
                                    "h-20 text-2xl font-bold transition-all duration-300",
                                    "bg-secondary/50 hover:bg-secondary/80 border-2 border-primary/30",
                                    isSelected && feedback === 'correct' && "bg-green-500/80 border-green-400 animate-pulse",
                                    isSelected && feedback === 'incorrect' && "bg-destructive/80 border-destructive animate-shake"
                                )}
                            >
                                {feedback && isSelected ? (isCorrect ? <Check size={32} /> : <X size={32} />) : `${formatFraction(option)} in`}
                            </Button>
                        )
                    })}
                </div>
            </CardContent>
        </Card>

        <div className="h-10 mt-2 text-lg font-bold">
            {feedback === 'correct' && <p className="text-green-400 flex items-center gap-2"><Ship className="animate-pulse" /> Part Installed!</p>}
            {feedback === 'incorrect' && <p className="text-destructive flex items-center gap-2 animate-shake"><X/> Measurement mismatch. Try again.</p>}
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
