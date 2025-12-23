'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Zap, Plus, Equal, Check, X, RefreshCw, Loader } from 'lucide-react';

type Problem = {
  factor1: number;
  factor2: number;
  breakdown1: number;
  breakdown2: number;
  product: number;
};

const generateProblem = (): Problem => {
  const factor1 = Math.floor(Math.random() * 5) + 5; // 5-9
  const factor2 = Math.floor(Math.random() * 5) + 5; // 5-9
  const breakdown1 = Math.floor(Math.random() * (factor1 - 2)) + 2; // 2 to factor1-1
  const breakdown2 = factor1 - breakdown1;
  const product = factor1 * factor2;
  return { factor1, factor2, breakdown1, breakdown2, product };
};

export default function DistributiveLaser() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [part1, setPart1] = useState('');
  const [part2, setPart2] = useState('');
  const [total, setTotal] = useState('');
  const [step, setStep] = useState(0); // 0: initial, 1: parts solved, 2: total solved
  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setPart1('');
    setPart2('');
    setTotal('');
    setStep(0);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const checkParts = () => {
    if (!problem) return;
    const isPart1Correct = parseInt(part1) === problem.breakdown1 * problem.factor2;
    const isPart2Correct = parseInt(part2) === problem.breakdown2 * problem.factor2;
    if (isPart1Correct && isPart2Correct) {
      addXp(10);
      setStep(1);
    } else {
        // Maybe add some feedback for incorrect parts later
    }
  };

  const checkTotal = () => {
    if (!problem) return;
    const correctTotal = (problem.breakdown1 * problem.factor2) + (problem.breakdown2 * problem.factor2);
    if (parseInt(total) === correctTotal) {
      addXp(15);
      setStep(2);
    }
  }
  
  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const { factor1, factor2, breakdown1, breakdown2, product } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">The Distributive Laser</h2>
        <p className="text-muted-foreground">Slice the problem, solve the parts, then fuse the result.</p>
      </div>

      <Card className="w-full max-w-sm bg-secondary/30 border-2 border-dashed border-primary/50 p-6 text-center">
        <p className="text-5xl font-bold text-white tracking-wider">
            {factor1} <X className="inline-block" /> {factor2}
        </p>
      </Card>

      {/* Step 1: Breakdown */}
      <div className="flex flex-col items-center gap-4 text-center">
        <p className="text-muted-foreground">Laser Slice Activated:</p>
        <div className="flex items-center justify-center gap-2 md:gap-4 flex-wrap text-2xl font-bold">
            <span className="text-white">(</span>
            <span className="text-cyan-400">{breakdown1} <X className="inline-block" /> {factor2}</span>
            <span className="text-white">)</span>
            <Plus className="text-primary"/>
            <span className="text-white">(</span>
            <span className="text-red-400">{breakdown2} <X className="inline-block" /> {factor2}</span>
            <span className="text-white">)</span>
        </div>
      </div>
      
      {/* Step 2: Solve Parts */}
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-4">
            <Input 
                type="number" 
                value={part1} 
                onChange={e => setPart1(e.target.value)}
                onBlur={checkParts}
                placeholder="?"
                className={cn("w-24 h-16 text-2xl text-center bg-cyan-950/50 border-2 border-cyan-500/50", step > 0 && "border-green-500")}
                disabled={step > 0}
            />
             <Plus className="text-primary"/>
             <Input 
                type="number" 
                value={part2} 
                onChange={e => setPart2(e.target.value)}
                onBlur={checkParts}
                placeholder="?"
                className={cn("w-24 h-16 text-2xl text-center bg-red-950/50 border-2 border-red-500/50", step > 0 && "border-green-500")}
                disabled={step > 0}
            />
        </div>
        {step > 0 && <p className="text-green-400 flex items-center gap-2"><Check /> Sub-cores charged!</p>}
      </div>

       {/* Step 3: Fuse Total */}
       {step > 0 && (
         <div className="flex flex-col items-center gap-4 animate-fade-in-up">
            <Equal className="text-primary w-10 h-10 my-2" />
            <div className="flex items-center gap-4">
                <Input 
                    type="number" 
                    value={total} 
                    onChange={e => setTotal(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && checkTotal()}
                    placeholder="Total"
                    className="w-40 h-16 text-3xl text-center bg-secondary/50 border-primary/50"
                    disabled={step === 2}
                />
                <Button onClick={checkTotal} disabled={step === 2 || !total}>Fuse</Button>
            </div>
         </div>
       )}
       
       {step === 2 && (
         <div className="flex flex-col items-center gap-4 text-center animate-fade-in-up">
            <p className="text-2xl text-green-400 font-bold">Fusion Complete: {product}</p>
            <Button onClick={startNewProblem} variant="outline" className="mt-2">
                <RefreshCw className="mr-2"/> Next Problem
            </Button>
         </div>
       )}

    </div>
  );
}
