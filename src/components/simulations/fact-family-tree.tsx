'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Divide, Loader, RefreshCw, Zap, Link2 } from 'lucide-react';

type Problem = {
  f1: number;
  f2: number;
  product: number;
};

const generateProblem = (): Problem => {
  const f1 = Math.floor(Math.random() * 8) + 2; // 2-9
  const f2 = Math.floor(Math.random() * 8) + 2; // 2-9
  if (f1 === f2) return generateProblem(); // Avoid squares for now
  return { f1, f2, product: f1 * f2 };
};

const parseEquation = (input: string): { n1: number, n2: number, n3: number, op: string } | null => {
    const multMatch = input.match(/(\d+)\s*\*\s*(\d+)\s*=\s*(\d+)/);
    if (multMatch) return { n1: parseInt(multMatch[1]), n2: parseInt(multMatch[2]), n3: parseInt(multMatch[3]), op: '*' };

    const divMatch = input.match(/(\d+)\s*\/\s*(\d+)\s*=\s*(\d+)/);
    if (divMatch) return { n1: parseInt(divMatch[1]), n2: parseInt(divMatch[2]), n3: parseInt(divMatch[3]), op: '/' };
    
    return null;
}

export default function FactFamilyTree() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [inputs, setInputs] = useState<string[]>(['', '', '', '']);
  const [correctFacts, setCorrectFacts] = useState<string[]>([]);
  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  const startNewProblem = useCallback(() => {
    setIsComplete(false);
    setProblem(generateProblem());
    setInputs(['', '', '', '']);
    setCorrectFacts([]);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const allPossibleFacts = useMemo(() => {
    if (!problem) return [];
    const { f1, f2, product } = problem;
    return new Set([
        `${f1}*${f2}=${product}`,
        `${f2}*${f1}=${product}`,
        `${product}/${f1}=${f2}`,
        `${product}/${f2}=${f1}`,
    ]);
  }, [problem]);
  
  useEffect(() => {
    if (correctFacts.length === 4) {
      setIsComplete(true);
      const timer = setTimeout(() => {
        startNewProblem();
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [correctFacts, startNewProblem]);

  const handleInputChange = (index: number, value: string) => {
    if (isComplete) return;

    const newInputs = [...inputs];
    newInputs[index] = value;
    setInputs(newInputs);

    const parsed = parseEquation(value.replace(/\s/g, ''));
    if (!parsed || !problem) return;

    const { n1, n2, n3, op } = parsed;
    let factString = '';

    if(op === '*') {
        factString = `${Math.min(n1, n2)}*${Math.max(n1, n2)}=${n3}`;
    } else {
        factString = `${n1}/${n2}=${n3}`;
    }

    if (allPossibleFacts.has(factString) && !correctFacts.includes(factString)) {
        setCorrectFacts(prev => [...prev, factString]);
        addXp(10);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const { f1, f2, product } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Fact Family Tree</h2>
        <p className="text-muted-foreground">Rewire the circuit by entering all 4 related facts.</p>
      </div>
      
      <div className="relative w-72 h-72">
        {[f1, f2, product].map((num, i) => {
            const angle = (i * 2 * Math.PI) / 3 - Math.PI / 2;
            const x = 50 + 40 * Math.cos(angle);
            const y = 50 + 40 * Math.sin(angle);
            return (
                <Card 
                    key={num} 
                    className="absolute w-20 h-20 flex items-center justify-center bg-secondary/50 border-2 border-primary/50 rounded-full"
                    style={{ left: `calc(${x}% - 2.5rem)`, top: `calc(${y}% - 2.5rem)`}}
                >
                    <span className="text-3xl font-bold text-white">{num}</span>
                </Card>
            )
        })}
        {isComplete && <Link2 className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-24 text-green-400 animate-pulse" />}
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-2xl">
        {inputs.map((input, i) => {
            const parsed = parseEquation(input.replace(/\s/g, ''));
            let isCorrect = false;
            if(parsed) {
                 const { n1, n2, n3, op } = parsed;
                let factString = '';
                 if(op === '*') factString = `${Math.min(n1, n2)}*${Math.max(n1, n2)}=${n3}`;
                else factString = `${n1}/${n2}=${n3}`;
                isCorrect = allPossibleFacts.has(factString);
            }
            return (
                <Input
                    key={i}
                    value={input}
                    onChange={(e) => handleInputChange(i, e.target.value)}
                    placeholder="e.g. 7 * 9 = 63"
                    className={cn(
                        "h-14 text-2xl text-center bg-secondary/50 border-primary/30",
                        input && isCorrect && "border-green-500 bg-green-950/50",
                        input && !isCorrect && "border-destructive bg-red-950/50"
                    )}
                    disabled={isComplete}
                />
            )
        })}
      </div>

       {isComplete && (
         <div className="flex flex-col items-center gap-4 mt-4 text-center animate-fade-in-up">
            <p className="text-2xl text-green-400 font-bold">Circuit Complete!</p>
            <p className="text-muted-foreground">Loading new circuit...</p>
         </div>
       )}
    </div>
  );
}
