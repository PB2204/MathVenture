
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, AlertTriangle, RotateCcw, Droplet, Plus } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const MAX_VOLUME = 25;
const VIAL_OPTIONS = [1, 5, 10];

type Problem = {
  targetVolume: number;
};

const generateProblem = (): Problem => {
  const targetVolume = Math.floor(Math.random() * (MAX_VOLUME - 5)) + 5;
  return { targetVolume };
};

type LiquidLabProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function LiquidLab({ lesson, chapter }: LiquidLabProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [filledAmount, setFilledAmount] = useState(0);
  const [feedback, setFeedback] = useState<'stabilized' | 'overloaded' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [usedVials, setUsedVials] = useState<number[]>([]);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFilledAmount(0);
    setUsedVials([]);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAddVial = (amount: number) => {
    if (!problem || feedback) return;

    const newFilledAmount = filledAmount + amount;
    setFilledAmount(newFilledAmount);
    const newUsedVials = [...usedVials, amount];
    setUsedVials(newUsedVials);
    
    const isCorrect = newFilledAmount === problem.targetVolume;
    const isOver = newFilledAmount > problem.targetVolume;
    
    if (isCorrect || isOver) {
        addLog({
            chapter: chapter.title,
            lesson: lesson.title,
            question: `Fill beaker to ${problem.targetVolume}L`,
            userAnswer: `${newUsedVials.join('L + ')}L = ${newFilledAmount}L`,
            isCorrect: isCorrect,
        });
    }

    if (isCorrect) {
        setFeedback('stabilized');
        addXp(25);
    } else if (isOver) {
        setFeedback('overloaded');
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

  const { targetVolume } = problem;
  const liquidHeight = Math.min((filledAmount / MAX_VOLUME) * 100, 100);

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Liquid Lab</h2>
        <p className="text-muted-foreground">Fill the beaker to the precise target volume.</p>
      </div>

      <div className="flex flex-col lg:flex-row items-center gap-8 w-full max-w-4xl">
        {/* Fusion Chamber */}
        <div className="flex-1 flex flex-col items-center justify-center gap-4 w-full">
            <div className="text-center">
                <p className="text-muted-foreground">Target Volume</p>
                <p className="text-5xl font-bold text-primary">{targetVolume} L</p>
            </div>
            <div className="relative w-48 h-80 bg-secondary/20 border-x-4 border-b-4 border-cyan-500/50 p-1 flex flex-col justify-end">
                {/* Markings */}
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="absolute left-[-2rem] w-6 text-right text-cyan-400/50" style={{bottom: `${(i+1)*20}%`}}>
                        {(i+1) * (MAX_VOLUME/5)}L
                    </div>
                ))}

                <div
                    className={cn(
                        "w-full rounded-sm transition-all duration-500 relative overflow-hidden",
                        feedback === 'stabilized' && 'bg-green-400 shadow-[0_0_20px_#39FF14]',
                        feedback === 'overloaded' && 'bg-destructive shadow-[0_0_20px_#ff0000] animate-shake',
                        !feedback && 'bg-cyan-500'
                    )}
                    style={{ height: `${liquidHeight}%` }}
                >
                    <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-white/30" />
                </div>
            </div>
            <div className="h-16 text-lg font-bold text-center">
                <p className="text-white text-3xl">{filledAmount}L / {MAX_VOLUME}L</p>
                {feedback === 'stabilized' && (
                    <div className="text-center animate-fade-in-up mt-2">
                        <p className="text-green-400 flex items-center justify-center gap-2 animate-pulse"><Check/> Target Volume Reached!</p>
                        <Button onClick={startNewProblem} className="mt-2">Next Canister</Button>
                    </div>
                )}
                {feedback === 'overloaded' && (
                    <div className="text-center animate-fade-in-up mt-2">
                        <p className="text-destructive flex items-center gap-2"><AlertTriangle/> OVERLOAD! System Purging...</p>
                        <Button onClick={handleReset} variant="destructive" className="mt-2">Emergency Purge</Button>
                    </div>
                )}
            </div>
        </div>

        {/* Energy Vials */}
        <div className="w-full lg:w-1/2">
            <h3 className="text-center text-lg text-cyan-400 mb-4">Fuel Canisters</h3>
            <div className="grid grid-cols-1 gap-4">
                {VIAL_OPTIONS.map(amount => (
                    <Button 
                        key={amount}
                        onClick={() => handleAddVial(amount)}
                        disabled={!!feedback}
                        className="h-24 text-3xl font-bold flex items-center justify-center gap-2"
                        variant="outline"
                    >
                        <Plus />
                        <Droplet className="w-8 h-8"/>
                        <span>{amount} L</span>
                    </Button>
                ))}
            </div>
            <Button onClick={handleReset} variant="outline" className="w-full mt-4" disabled={!!feedback}>
                <RotateCcw className="mr-2"/> Empty Beaker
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
