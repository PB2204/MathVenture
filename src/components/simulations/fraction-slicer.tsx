
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, Slice, X } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const SLICE_OPTIONS = Array.from({ length: 20 }, (_, i) => i + 1);

type Problem = {
  numerator: number;
  denominator: number;
};

const generateProblem = (): Problem => {
  const denominator = SLICE_OPTIONS[Math.floor(Math.random() * SLICE_OPTIONS.length)];
  const numerator = Math.floor(Math.random() * denominator) + 1;
  return { numerator, denominator };
};

const SliceComponent = ({
  index,
  totalSlices,
  isSelected,
  isCorrect,
  isIncorrect,
  onClick,
}: {
  index: number;
  totalSlices: number;
  isSelected: boolean;
  isCorrect: boolean;
  isIncorrect: boolean;
  onClick: () => void;
}) => {
  const radius = 100;
  const center = 105;
  const angle = 360 / totalSlices;
  const startAngle = index * angle;
  const endAngle = startAngle + angle;

  const polarToCartesian = (centerX: number, centerY: number, radius: number, angleInDegrees: number) => {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
      x: centerX + (radius * Math.cos(angleInRadians)),
      y: centerY + (radius * Math.sin(angleInRadians))
    };
  };

  const start = polarToCartesian(center, center, radius, endAngle);
  const end = polarToCartesian(center, center, radius, startAngle);

  const largeArcFlag = angle <= 180 ? "0" : "1";

  const d = [
    "M", center, center,
    "L", start.x, start.y,
    "A", radius, radius, 0, largeArcFlag, 0, end.x, end.y,
    "Z"
  ].join(" ");

  return (
    <path
      d={d}
      onClick={onClick}
      className={cn(
        "cursor-pointer transition-all duration-200 stroke-primary/50 stroke-2",
        "fill-primary/20",
        isSelected && "fill-cyan-400/50 stroke-cyan-300",
        isCorrect && isSelected && "fill-green-500/50 stroke-green-400",
        isIncorrect && isSelected && "fill-destructive/50 stroke-destructive animate-shake"
      )}
    />
  );
};

type FractionSlicerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function FractionSlicer({ lesson, chapter }: FractionSlicerProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [stage, setStage] = useState<'slicing' | 'selecting'>('slicing');
  const [numberOfSlices, setNumberOfSlices] = useState<number | null>(null);
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setStage('slicing');
    setNumberOfSlices(null);
    setSelectedSlices([]);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSliceSelection = (slices: number) => {
    if (!problem) return;
    setNumberOfSlices(slices);
    if (slices === problem.denominator) {
      addXp(10);
      setTimeout(() => setStage('selecting'), 500);
    } else {
      setTimeout(() => setNumberOfSlices(null), 1000);
    }
  };

  const handleSliceClick = (index: number) => {
    if (stage !== 'selecting' || feedback === 'correct') return;
    setSelectedSlices(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      }
      return [...prev, index];
    });
  };

  const handleVerify = () => {
    if (!problem) return;
    const isCorrect = selectedSlices.length === problem.numerator;
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Represent ${problem.numerator}/${problem.denominator}`,
        userAnswer: `${selectedSlices.length}/${problem.denominator}`,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setSelectedSlices([]);
      }, 1500);
    }
  };
  
  if (!problem) return <div>Loading...</div>

  return (
    <div key={key} className="flex flex-col lg:flex-row gap-8 p-4 font-code">
      <Card className="lg:w-1/3 bg-transparent border-dashed">
        <CardHeader>
          <CardTitle className="font-headline text-primary">Core Calibrator</CardTitle>
          <CardDescription>Follow the instructions to calibrate the energy core.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
            <div className="text-center bg-secondary/30 p-4 rounded-lg">
                <p className="text-muted-foreground">Target Fraction</p>
                <p className="text-5xl font-bold font-code text-primary">
                    {problem.numerator} / {problem.denominator}
                </p>
            </div>
            
            {stage === 'slicing' && (
                <div className="space-y-2">
                    <p className="text-center text-cyan-400">Step 1: Select number of slices (Denominator)</p>
                    <div className="grid grid-cols-5 gap-2">
                        {SLICE_OPTIONS.map(opt => (
                            <Button 
                                key={opt}
                                variant={numberOfSlices === opt ? (opt === problem.denominator ? 'default' : 'destructive') : 'outline'}
                                onClick={() => handleSliceSelection(opt)}
                                className={cn("text-lg", numberOfSlices === opt && opt !== problem.denominator && 'animate-shake')}
                            >
                                {opt}
                            </Button>
                        ))}
                    </div>
                </div>
            )}

            {stage === 'selecting' && (
                 <div className="space-y-4 animate-fade-in-up">
                    <p className="text-center text-green-400">Denominator set! Now select {problem.numerator} slice(s).</p>
                    <Button onClick={handleVerify} className="w-full" disabled={selectedSlices.length === 0 || !!feedback}>
                        <Check className="mr-2" /> Verify Selection
                    </Button>
                 </div>
            )}
            {feedback === 'correct' && (
                 <p className="text-green-400 text-center flex items-center justify-center gap-2"><Check /> Core Calibrated!</p>
            )}
             {feedback === 'incorrect' && (
                 <p className="text-destructive text-center flex items-center justify-center gap-2 animate-shake"><X /> Incorrect selection!</p>
            )}
        </CardContent>
      </Card>
      <div className="flex-1 flex items-center justify-center min-h-[300px] lg:min-h-0">
          <div className="relative w-64 h-64 md:w-80 md:h-80">
            {numberOfSlices ? (
              <svg viewBox="0 0 210 210" className="w-full h-full">
                {Array.from({ length: numberOfSlices }).map((_, i) => (
                  <SliceComponent
                    key={i}
                    index={i}
                    totalSlices={numberOfSlices}
                    isSelected={selectedSlices.includes(i)}
                    isCorrect={feedback === 'correct'}
                    isIncorrect={feedback === 'incorrect'}
                    onClick={() => handleSliceClick(i)}
                  />
                ))}
              </svg>
            ) : (
              <div className="w-full h-full rounded-full bg-primary/10 border-4 border-dashed border-primary/30 flex items-center justify-center">
                <Slice className="w-16 h-16 text-primary/50" />
              </div>
            )}
          </div>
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
