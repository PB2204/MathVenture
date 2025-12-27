
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Cpu, Plus, Minus, Equal, ArrowRight } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  num1: number;
  num2: number;
  operation: '+' | '-';
  answer: number;
};

const generateProblem = (): Problem => {
  const operation = Math.random() > 0.5 ? '+' : '-';
  let num1 = Math.floor(Math.random() * 8999) + 100; // 100-9098
  let num2 = Math.floor(Math.random() * 8999) + 100; // 100-9098

  if (operation === '-') {
    if (num1 < num2) [num1, num2] = [num2, num1]; // Ensure num1 is larger
    if (num1 === num2) num2 -= 10;
  }
  
  if (operation === '+' && num1 + num2 > 10000) {
    num1 = Math.floor(num1 / 2);
    num2 = Math.floor(num2 / 2);
  }

  const answer = operation === '+' ? num1 + num2 : num1 - num2;
  return { num1, num2, operation, answer };
};

type BreakApartBuilderProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function BreakApartBuilder({ lesson, chapter }: BreakApartBuilderProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(0);

  const [h1, setH1] = useState('');
  const [t1, setT1] = useState('');
  const [o1, setO1] = useState('');
  const [h2, setH2] = useState('');
  const [t2, setT2] = useState('');
  const [o2, setO2] = useState('');

  const [hResult, setHResult] = useState('');
  const [tResult, setTResult] = useState('');
  const [oResult, setOResult] = useState('');

  const [showFinalAnswer, setShowFinalAnswer] = useState(false);

  const correct = useMemo(() => {
    if (!problem) return { h1: false, t1: false, o1: false, h2: false, t2: false, o2: false };
    const p1_h = Math.floor(problem.num1 / 100) * 100;
    const p1_t = Math.floor((problem.num1 % 100) / 10) * 10;
    const p1_o = problem.num1 % 10;
    const p2_h = Math.floor(problem.num2 / 100) * 100;
    const p2_t = Math.floor((problem.num2 % 100) / 10) * 10;
    const p2_o = problem.num2 % 10;
    return {
      h1: parseInt(h1) === p1_h,
      t1: parseInt(t1) === p1_t,
      o1: parseInt(o1) === p1_o,
      h2: parseInt(h2) === p2_h,
      t2: parseInt(t2) === p2_t,
      o2: parseInt(o2) === p2_o,
    };
  }, [problem, h1, t1, o1, h2, t2, o2]);

  const allPartsCorrect = useMemo(() => Object.values(correct).every(Boolean), [correct]);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setH1(''); setT1(''); setO1('');
    setH2(''); setT2(''); setO2('');
    setHResult(''); setTResult(''); setOResult('');
    setShowFinalAnswer(false);
    setKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleCalculate = () => {
    if (!problem) return;
    const h = (Math.floor(problem.num1 / 100) * 100) + (problem.operation === '+' ? 1 : -1) * (Math.floor(problem.num2 / 100) * 100);
    const t = (Math.floor((problem.num1 % 100) / 10) * 10) + (problem.operation === '+' ? 1 : -1) * (Math.floor((problem.num2 % 100) / 10) * 10);
    const o = (problem.num1 % 10) + (problem.operation === '+' ? 1 : -1) * (problem.num2 % 10);
    setHResult(String(h));
    setTResult(String(t));
    setOResult(String(o));
    setShowFinalAnswer(true);

    const isCorrect = (h+t+o) === problem.answer;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Solve ${problem.num1} ${problem.operation} ${problem.num2} by breaking apart.`,
        userAnswer: `${h+t+o}`,
        isCorrect,
    });
    
    if (isCorrect) {
      addXp(20);
      setTimeout(startNewProblem, 4000);
    }
  };
  
  if (!problem) return <div>Loading...</div>;

  const OperationIcon = problem.operation === '+' ? Plus : Minus;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Break-Apart Builder</h2>
        <p className="text-muted-foreground">Deconstruct the numbers to solve the problem.</p>
      </div>

      <Card className="bg-secondary/30 border-2 border-dashed border-primary/50 p-6 rounded-lg text-center w-full max-w-md">
        <span className="text-5xl font-bold text-white tracking-wider">
          {problem.num1} {problem.operation} {problem.num2}
        </span>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full max-w-4xl">
        {/* Number 1 */}
        <div className="space-y-3">
          <h3 className="text-center text-2xl font-bold text-white">{problem.num1}</h3>
          <SlotInput value={h1} onChange={setH1} isCorrect={correct.h1} placeholder="100s" />
          <SlotInput value={t1} onChange={setT1} isCorrect={correct.t1} placeholder="10s" />
          <SlotInput value={o1} onChange={setO1} isCorrect={correct.o1} placeholder="1s" />
        </div>

        {/* Operation */}
        <div className="flex items-center justify-center">
            <OperationIcon className="w-16 h-16 text-primary" />
        </div>

        {/* Number 2 */}
        <div className="space-y-3">
          <h3 className="text-center text-2xl font-bold text-white">{problem.num2}</h3>
          <SlotInput value={h2} onChange={setH2} isCorrect={correct.h2} placeholder="100s" />
          <SlotInput value={t2} onChange={setT2} isCorrect={correct.t2} placeholder="10s" />
          <SlotInput value={o2} onChange={setO2} isCorrect={correct.o2} placeholder="1s" />
        </div>
      </div>
      
      {allPartsCorrect && !showFinalAnswer && (
        <Button onClick={handleCalculate} className="mt-4 animate-xp-pulse">
            <Cpu className="mr-2" /> Calculate
        </Button>
      )}

      {showFinalAnswer && (
        <div className="mt-6 w-full max-w-4xl flex flex-col items-center gap-4 animate-fade-in-down">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-center text-white text-xl">
              <div className="bg-secondary/50 p-3 rounded-lg text-center">{hResult}</div>
              <Plus />
              <div className="bg-secondary/50 p-3 rounded-lg text-center">{tResult}</div>
              <Plus />
              <div className="bg-secondary/50 p-3 rounded-lg text-center">{oResult}</div>
            </div>
            <div className="flex items-center gap-4 text-white text-3xl">
                <Equal />
                <span className="p-4 rounded-lg bg-green-500/30 border border-green-500 text-4xl font-bold">
                    {problem.answer}
                </span>
            </div>
        </div>
      )}
    </div>
  );
}

const SlotInput = ({ value, onChange, isCorrect, placeholder }: { value: string, onChange: (v: string) => void, isCorrect: boolean, placeholder: string }) => (
    <div className="relative">
      <Input
        type="number"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className={cn(
            "bg-secondary/50 border-2 border-primary/30 text-center text-lg h-12 focus:bg-secondary/80 focus:border-accent transition-all",
            value && isCorrect && "bg-green-500/20 border-green-500",
            value && !isCorrect && "bg-destructive/20 border-destructive"
        )}
      />
      {isCorrect && <Check className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-green-400" />}
    </div>
)
