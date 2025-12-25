'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, Slice, X } from 'lucide-react';

const SLICE_OPTIONS = [2, 3, 4, 5, 6, 8, 10, 12];

type Problem = {
  numerator: number;
  denominator: number;
};

const generateProblem = (): Problem => {
  const denominator = SLICE_OPTIONS[Math.floor(Math.random() * SLICE_OPTIONS.length)];
  const numerator = Math.floor(Math.random() * denominator) + 1;
  return { numerator, denominator };
};

const SliceIcon = ({
  index,
  totalSlices,
  isSelected,
  isCorrect,
  isIncorrect,
}: {
  index: number;
  totalSlices: number;
  isSelected: boolean;
  isCorrect: boolean;
  isIncorrect: boolean;
}) => {
  const angle = (360 / totalSlices) * index;
  const skew = totalSlices > 2 ? 90 - 360 / totalSlices : 0;
  
  return (
    <div
      className={cn(
        'absolute w-1/2 h-1/2 top-1/2 left-1/2 origin-top-left transition-all duration-300',
        isSelected && 'scale-110 z-10',
      )}
      style={{ transform: `rotate(${angle}deg) skewX(${skew}deg)` }}
    >
      <div
        className={cn(
          'w-full h-full bg-primary/20 border-2 border-primary/50',
          isSelected && !isIncorrect && 'bg-cyan-400/50 border-cyan-300 shadow-[0_0_15px_#00FFFF]',
          isCorrect && isSelected && 'bg-green-500/50 border-green-400',
          isIncorrect && isSelected && 'bg-destructive/50 border-destructive animate-shake'
        )}
        style={{ clipPath: 'polygon(0% 0%, 100% 0%, 0% 100%)' }}
      />
    </div>
  );
};


export default function FractionSlicer() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [stage, setStage] = useState<'slicing' | 'selecting'>('slicing');
  const [numberOfSlices, setNumberOfSlices] = useState<number | null>(null);
  const [selectedSlices, setSelectedSlices] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp } = useGamification();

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
    if (selectedSlices.length === problem.numerator) {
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
                    <div className="grid grid-cols-4 gap-2">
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
            {numberOfSlices && Array.from({ length: numberOfSlices }).map((_, i) => (
              <div 
                key={i} 
                onClick={() => handleSliceClick(i)}
                className="absolute w-full h-full cursor-pointer group"
              >
                <SliceIcon 
                  index={i} 
                  totalSlices={numberOfSlices}
                  isSelected={selectedSlices.includes(i)}
                  isCorrect={feedback === 'correct'}
                  isIncorrect={feedback === 'incorrect'}
                />
              </div>
            ))}
            {!numberOfSlices && (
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
