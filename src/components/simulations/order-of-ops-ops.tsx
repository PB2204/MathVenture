
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Loader, AlertTriangle, Bomb, BrainCircuit, Equal } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Operation = '+' | '-' | 'x' | '÷';
type Problem = {
  p1: number;
  p2: number;
  p3: number;
  op1: Operation;
  op2: Operation;
  parentheses: 'first' | 'last';
  intermediateAnswer: number;
  finalAnswer: number;
  expression: string;
};

const generateProblem = (): Problem => {
  const p1 = Math.floor(Math.random() * 10) + 1; // 1-10
  const p3 = Math.floor(Math.random() * 5) + 2; // 2-6
  const p2_base = Math.floor(Math.random() * 5) + 2; // 2-6
  const p2 = p2_base * p3; // Ensure division is clean if it happens

  const op1: Operation = Math.random() > 0.5 ? '+' : '-';
  const op2: Operation = Math.random() > 0.5 ? 'x' : '÷';
  const parentheses = Math.random() > 0.5 ? 'first' : 'last';

  let intermediateAnswer: number;
  let finalAnswer: number;
  let expression: string;

  if (parentheses === 'first') {
      intermediateAnswer = op1 === '+' ? p1 + p2 : p1 - p2;
      finalAnswer = op2 === 'x' ? intermediateAnswer * p3 : intermediateAnswer / p3;
      expression = `(${p1} ${op1} ${p2}) ${op2} ${p3}`;
  } else { // 'last'
      intermediateAnswer = op2 === 'x' ? p2 * p3 : p2 / p3;
      finalAnswer = op1 === '+' ? p1 + intermediateAnswer : p1 - intermediateAnswer;
      expression = `${p1} ${op1} (${p2} ${op2} ${p3})`;
  }

  // Ensure final answer is a positive integer
  if (finalAnswer <= 0 || finalAnswer % 1 !== 0) {
      return generateProblem();
  }

  return { p1, p2, p3, op1, op2, parentheses, intermediateAnswer, finalAnswer, expression };
};

type OrderOfOpsOpsProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function OrderOfOpsOps({ lesson, chapter }: OrderOfOpsOpsProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [step, setStep] = useState(0); // 0: select part, 1: solve part, 2: solve final, 3: complete
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setStep(0);
    setUserInput('');
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handlePartSelect = (selectedPart: 'first' | 'last') => {
    if (step !== 0 || !problem) return;
    const isCorrect = selectedPart === problem.parentheses;
    if (isCorrect) {
      setStep(1);
      addXp(5);
    } else {
      setFeedback('incorrect');
      addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Which part of ${problem.expression} to solve first?`,
        userAnswer: `The ${selectedPart} part`,
        isCorrect: false,
      });
      setTimeout(() => setFeedback(null), 1200);
    }
  };
  
  const handleIntermediateSubmit = () => {
    if (step !== 1 || !problem) return;
    const isCorrect = parseInt(userInput) === problem.intermediateAnswer;
    if (isCorrect) {
      addXp(10);
      setStep(2);
      setUserInput('');
      setFeedback(null);
    } else {
      setFeedback('incorrect');
      setTimeout(() => setFeedback(null), 1200);
    }
  }

  const handleFinalSubmit = () => {
    if (step !== 2 || !problem) return;
    const isCorrect = parseInt(userInput) === problem.finalAnswer;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Solve: ${problem.expression}`,
        userAnswer: `${problem.intermediateAnswer} -> ${userInput}`,
        isCorrect,
    });
    if(isCorrect) {
        addXp(15);
        setStep(3);
        setFeedback('correct');
        setTimeout(startNewProblem, 2500);
    } else {
        setFeedback('incorrect');
        setTimeout(() => setFeedback(null), 1200);
    }
  }


  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const { p1, p2, p3, op1, op2, parentheses, intermediateAnswer } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Order of Ops Ops</h2>
        <p className="text-muted-foreground">Defuse the logic bomb by solving the expression step-by-step.</p>
      </div>

       <Card className={cn(
           "w-full max-w-xl bg-secondary/30 border-2 border-dashed p-4 md:p-6 text-center transition-all min-h-[100px]",
           feedback === 'incorrect' ? 'border-destructive animate-shake' : 'border-primary/50'
        )}>
         {step < 2 ? (
            <div className="flex items-center justify-center gap-2 text-3xl md:text-5xl font-bold text-white">
                {parentheses === 'first' ? (
                    <>
                    <button onClick={() => handlePartSelect('first')} className="p-2 rounded-md hover:bg-primary/20 disabled:hover:bg-transparent" disabled={step > 0}>
                        ({p1} {op1} {p2})
                    </button>
                    <span>{op2} {p3}</span>
                    </>
                ) : (
                    <>
                    <span>{p1} {op1}</span>
                    <button onClick={() => handlePartSelect('last')} className="p-2 rounded-md hover:bg-primary/20 disabled:hover:bg-transparent" disabled={step > 0}>
                        ({p2} {op2} {p3})
                    </button>
                    </>
                )}
            </div>
         ) : (
            <div className="flex items-center justify-center gap-2 text-3xl md:text-5xl font-bold text-white">
                {parentheses === 'first' ? (
                    <>
                        <span className="text-green-400">{intermediateAnswer}</span>
                        <span>{op2} {p3}</span>
                    </>
                ) : (
                     <>
                        <span>{p1} {op1}</span>
                        <span className="text-green-400">{intermediateAnswer}</span>
                    </>
                )}
            </div>
         )}
      </Card>
      
      <div className="h-28 flex flex-col items-center justify-center gap-4">
        {step === 0 && <p className="text-cyan-400 text-lg animate-pulse">Click the part to solve first.</p>}

        {step === 1 && (
            <div className="flex items-center gap-3 animate-fade-in-up">
                <Input
                    type="number"
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleIntermediateSubmit()}
                    placeholder="Result?"
                    className="w-40 h-16 text-3xl text-center"
                    autoFocus
                />
                <Button onClick={handleIntermediateSubmit} size="lg">Solve</Button>
            </div>
        )}

        {step === 2 && (
             <div className="flex items-center gap-3 animate-fade-in-up">
                <Equal className="w-8 h-8 text-primary"/>
                <Input
                    type="number"
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleFinalSubmit()}
                    placeholder="Final Answer?"
                    className={cn("w-48 h-20 text-4xl text-center", feedback === 'incorrect' && 'border-destructive')}
                    autoFocus
                />
                <Button onClick={handleFinalSubmit} size="lg" className="h-20">Defuse</Button>
            </div>
        )}

        {step === 3 && feedback === 'correct' && (
             <p className="text-2xl text-green-400 flex items-center gap-2 animate-fade-in-up"><Check size={30}/> Bomb Defused! System stable.</p>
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
