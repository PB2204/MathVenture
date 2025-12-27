
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Divide, Loader, RefreshCw, Zap, Link2 } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  f1: number;
  f2: number;
  product: number;
};

const generateProblem = (): Problem => {
  const f1 = Math.floor(Math.random() * 8) + 2; // 2-9
  let f2 = Math.floor(Math.random() * 8) + 2; // 2-9
  if (f1 === f2) {
    f2 = f2 > 2 ? f2 -1 : f2 + 1; // Avoid squares for now
  }
  return { f1, f2, product: f1 * f2 };
};

const parseEquation = (input: string): { n1: number, n2: number, n3: number, op: string } | null => {
    const cleanedInput = input.replace(/\s/g, '');
    
    const multMatch = cleanedInput.match(/(\d+)\*(\d+)=(\d+)/);
    if (multMatch) return { n1: parseInt(multMatch[1]), n2: parseInt(multMatch[2]), n3: parseInt(multMatch[3]), op: '*' };

    const divMatch = cleanedInput.match(/(\d+)\/(\d+)=(\d+)/);
    if (divMatch) return { n1: parseInt(divMatch[1]), n2: parseInt(divMatch[2]), n3: parseInt(divMatch[3]), op: '/' };
    
    return null;
}

type FactFamilyTreeProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function FactFamilyTree({ lesson, chapter }: FactFamilyTreeProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [inputs, setInputs] = useState<string[]>(['', '', '', '']);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  const startNewProblem = useCallback(() => {
    setIsComplete(false);
    setProblem(generateProblem());
    setInputs(['', '', '', '']);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const allPossibleFacts = useMemo(() => {
    if (!problem) return new Set<string>();
    const { f1, f2, product } = problem;
    // Canonical representation for comparison
    return new Set([
        `${Math.min(f1, f2)}*${Math.max(f1, f2)}=${product}`,
        `${product}/${f1}=${f2}`,
        `${product}/${f2}=${f1}`,
    ]);
  }, [problem]);
  
  const handleInputChange = (index: number, value: string) => {
    if (isComplete || feedback) return;
    const newInputs = [...inputs];
    newInputs[index] = value;
    setInputs(newInputs);
  };

  const handleVerify = () => {
    if (!problem) return;
    
    const userFacts = new Set<string>();
    
    for (const input of inputs) {
      const parsed = parseEquation(input);
      if (parsed) {
        let factString: string;
        if (parsed.op === '*') {
          // Normalize multiplication to handle commutativity
          const smaller = Math.min(parsed.n1, parsed.n2);
          const larger = Math.max(parsed.n1, parsed.n2);
          factString = `${smaller}*${larger}=${parsed.n3}`;
        } else {
          factString = `${parsed.n1}/${parsed.n2}=${parsed.n3}`;
        }
        
        // Add both original and normalized multiplication to userFacts
        if (parsed.op === '*') {
             userFacts.add(`${parsed.n1}*${parsed.n2}=${parsed.n3}`);
             userFacts.add(`${parsed.n2}*${parsed.n1}=${parsed.n3}`);
        } else {
            userFacts.add(factString);
        }
      }
    }

    const correctFacts = [
        `${problem.f1}*${problem.f2}=${problem.product}`,
        `${problem.f2}*${problem.f1}=${problem.product}`,
        `${problem.product}/${problem.f1}=${problem.f2}`,
        `${problem.product}/${problem.f2}=${problem.f1}`,
    ]

    const isCorrect = userFacts.size === 4 && correctFacts.every(fact => userFacts.has(fact));

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Fact family for ${problem.f1}, ${problem.f2}, ${problem.product}`,
        userAnswer: inputs.join(', '),
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      setIsComplete(true);
      addXp(40);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
      }, 1500);
    }
  };

  const allInputsFilled = useMemo(() => inputs.every(input => input.trim() !== ''), [inputs]);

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
        {inputs.map((input, i) => (
          <Input
            key={i}
            value={input}
            onChange={(e) => handleInputChange(i, e.target.value)}
            placeholder="e.g. 7 * 9 = 63"
            className={cn(
              "h-14 text-2xl text-center bg-secondary/50 border-primary/30",
              feedback === 'correct' && "border-green-500 bg-green-950/50",
              feedback === 'incorrect' && "border-destructive bg-red-950/50 animate-shake"
            )}
            disabled={isComplete || !!feedback}
          />
        ))}
      </div>

       <div className="h-16 flex items-center justify-center">
         {!isComplete && (
            <Button onClick={handleVerify} disabled={!allInputsFilled || !!feedback} size="lg">
              Verify Circuit
            </Button>
         )}
         {isComplete && (
           <div className="flex flex-col items-center gap-4 text-center animate-fade-in-up">
              <p className="text-2xl text-green-400 font-bold">Circuit Complete!</p>
              <p className="text-muted-foreground">Loading new circuit...</p>
           </div>
         )}
         {feedback === 'incorrect' && (
            <p className="text-destructive text-lg animate-shake">Incorrect wiring. Please re-check the facts.</p>
         )}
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
