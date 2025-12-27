
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, AlertTriangle, RotateCcw, Droplet } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const DENOMINATORS = [2, 3, 4, 6, 8];

type Problem = {
  denominator: number;
  vials: number[];
};

const generateProblem = (): Problem => {
  const denominator = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const vials = new Set<number>([1]);

  // Always include a vial that makes a whole number
  vials.add(denominator);

  // Add other random vials
  while (vials.size < 4) {
    // Numerator is between 1 and denominator (inclusive)
    const randomVial = Math.floor(Math.random() * denominator) + 1;
    vials.add(randomVial);
  }
  
  return {
    denominator,
    vials: Array.from(vials).sort((a,b) => a-b)
  };
};

type FractionFusionLabProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function FractionFusionLab({ lesson, chapter }: FractionFusionLabProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [filledAmount, setFilledAmount] = useState(0);
  const [feedback, setFeedback] = useState<'stabilized' | 'overloaded' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [usedVials, setUsedVials] = useState<number[]>([]);

  const startNewProblem = useCallback(() => {
    const newProblem = generateProblem();
    setProblem(newProblem);
    setFilledAmount(0);
    setUsedVials([]);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAddVial = (numerator: number) => {
    if (!problem || feedback) return;

    const newFilledAmount = filledAmount + numerator;
    setFilledAmount(newFilledAmount);
    setUsedVials(prev => [...prev, numerator]);
    
    if (newFilledAmount === problem.denominator) {
        setFeedback('stabilized');
        addXp(25);
        addLog({
            chapter: chapter.title,
            lesson: lesson.title,
            question: `Combine fractions to make 1 whole (denominator ${problem.denominator}).`,
            userAnswer: `${usedVials.join(`/${problem.denominator} + `)}/${problem.denominator} + ${numerator}/${problem.denominator}`,
            isCorrect: true,
        });
    } else if (newFilledAmount > problem.denominator) {
        setFeedback('overloaded');
        addLog({
            chapter: chapter.title,
            lesson: lesson.title,
            question: `Combine fractions to make 1 whole (denominator ${problem.denominator}).`,
            userAnswer: `${usedVials.join(`/${problem.denominator} + `)}/${problem.denominator} + ${numerator}/${problem.denominator}`,
            isCorrect: false,
        });
    }
  };

  const handleReset = () => {
    setFilledAmount(0);
    setUsedVials([]);
    setFeedback(null);
  }
  
  if (!problem) {
    return <div>Loading...</div>;
  }

  const { denominator, vials } = problem;
  const liquidHeight = Math.min((filledAmount / denominator) * 100, 100);

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Fraction Fusion Lab</h2>
        <p className="text-muted-foreground">Synthesize 1 Whole using {denominator}ths to stabilize the core.</p>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-8 w-full max-w-4xl">
        {/* Fusion Chamber */}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 w-full">
          <Card className="w-48 h-80 bg-secondary/20 border-cyan-500/50 flex flex-col justify-end p-2">
             <div
                className={cn(
                    "w-full rounded-sm transition-all duration-500",
                    feedback === 'stabilized' && 'bg-white shadow-[0_0_20px_#ffffff]',
                    feedback === 'overloaded' && 'bg-destructive shadow-[0_0_20px_#ff0000] animate-shake',
                    !feedback && 'bg-cyan-500'
                )}
                style={{ height: `${liquidHeight}%` }}
            />
          </Card>
           <div className="h-10 text-lg font-bold">
              {feedback === 'stabilized' && (
                <div className="text-center animate-fade-in-up">
                  <p className="text-white flex items-center justify-center gap-2 animate-pulse"><Check/> CORE STABILIZED</p>
                  <Button onClick={startNewProblem} className="mt-2">Next Challenge</Button>
                </div>
              )}
              {feedback === 'overloaded' && (
                <div className="text-center animate-fade-in-up">
                    <p className="text-destructive flex items-center gap-2"><AlertTriangle/> OVERLOAD DETECTED</p>
                    <Button onClick={handleReset} variant="destructive" className="mt-2">Reset Chamber</Button>
                </div>
              )}
            </div>
        </div>

        {/* Energy Vials */}
        <div className="w-full lg:w-1/2">
            <h3 className="text-center text-lg text-cyan-400 mb-4">Energy Vials</h3>
            <div className="grid grid-cols-2 gap-4">
                {vials.map(vialNumerator => (
                    <Button 
                        key={vialNumerator}
                        onClick={() => handleAddVial(vialNumerator)}
                        disabled={!!feedback}
                        className="h-24 text-3xl font-bold flex flex-col"
                    >
                        <Droplet className="w-6 h-6 mb-1"/>
                        <span>{vialNumerator}/{denominator}</span>
                    </Button>
                ))}
            </div>
            <Button onClick={() => { setFilledAmount(0); setUsedVials([]); }} variant="outline" className="w-full mt-4" disabled={!!feedback}>
                <RotateCcw className="mr-2"/> Siphon Chamber
            </Button>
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
