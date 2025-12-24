'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Loader, AlertTriangle, Bomb, BrainCircuit } from 'lucide-react';

type Operation = '+' | '-' | 'x' | '÷';
type Problem = {
  p1: number;
  p2: number;
  p3: number;
  op1: Operation;
  op2: Operation;
  parentheses: 'first' | 'last';
  correctPart: 'p1_op_p2' | 'p2_op_p3';
  answer: number;
};

const generateProblem = (): Problem => {
  const p1 = Math.floor(Math.random() * 10) + 1; // 1-10
  const p2_base = Math.floor(Math.random() * 5) + 2; // 2-6
  const p3 = Math.floor(Math.random() * 5) + 2; // 2-6
  const p2 = p2_base * p3; // Ensure division is clean

  const op1: Operation = Math.random() > 0.5 ? '+' : '-';
  const op2: Operation = Math.random() > 0.5 ? 'x' : '÷';

  const parentheses = Math.random() > 0.5 ? 'first' : 'last';

  let answer: number;
  if (parentheses === 'first') {
      const firstResult = op1 === '+' ? p1 + p2 : p1 - p2;
      answer = op2 === 'x' ? firstResult * p3 : firstResult / p3;
  } else {
      const firstResult = op2 === 'x' ? p2 * p3 : p2 / p3;
      answer = op1 === '+' ? p1 + firstResult : p1 - firstResult;
  }

  return {
    p1, p2, p3, op1, op2, parentheses,
    correctPart: parentheses === 'first' ? 'p1_op_p2' : 'p2_op_p3',
    answer
  };
};

export default function OrderOfOpsOps() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelect = (part: 'p1_op_p2' | 'p2_op_p3') => {
    if (feedback || !problem) return;

    if (part === problem.correctPart) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 1500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
          setFeedback(null)
      }, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const ExpressionPart = ({ part, onClick, isCorrect }: {part: React.ReactNode, onClick: () => void, isCorrect: boolean}) => {
    const isIncorrectChoice = feedback === 'incorrect' && !isCorrect;
    return (
        <button 
            onClick={onClick}
            disabled={!!feedback}
            className={cn(
                "p-2 rounded-md transition-all duration-300",
                !feedback && "hover:bg-primary/20",
                feedback === 'correct' && isCorrect && "bg-green-900/50",
                isIncorrectChoice && "bg-destructive/50 animate-shake"
            )}
        >
            {part}
        </button>
    )
  }

  const { p1, p2, p3, op1, op2, parentheses, correctPart } = problem;
  
  const fullExpression = (
    <div className="flex items-center justify-center gap-2 text-3xl md:text-5xl font-bold text-white">
      {parentheses === 'first' ? (
        <>
          <span className="text-primary">(</span>
          <ExpressionPart part={<>{p1} {op1} {p2}</>} onClick={() => handleSelect('p1_op_p2')} isCorrect={correctPart === 'p1_op_p2'} />
          <span className="text-primary">)</span>
          <ExpressionPart part={<>{op2} {p3}</>} onClick={() => handleSelect('p2_op_p3')} isCorrect={correctPart === 'p2_op_p3'}/>
        </>
      ) : (
        <>
          <ExpressionPart part={<>{p1} {op1}</>} onClick={() => handleSelect('p1_op_p2')} isCorrect={correctPart === 'p1_op_p2'}/>
          <span className="text-primary">(</span>
          <ExpressionPart part={<>{p2} {op2} {p3}</>} onClick={() => handleSelect('p2_op_p3')} isCorrect={correctPart === 'p2_op_p3'}/>
          <span className="text-primary">)</span>
        </>
      )}
    </div>
  );

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Order of Ops Ops</h2>
        <p className="text-muted-foreground">Defuse the logic bomb by solving the correct part first.</p>
      </div>

       <Card className="w-full max-w-xl bg-secondary/30 border-2 border-dashed border-primary/50 p-6 text-center">
         {fullExpression}
      </Card>
      
      <div className="h-20 mt-4 text-2xl font-bold flex flex-col items-center justify-center text-center">
        {feedback === 'correct' && 
            <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check size={30}/> Bomb Defused! System stable.</p>}
        {feedback === 'incorrect' && 
            <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><AlertTriangle size={30}/> System Overload! Recalibrating...</p>}
        {!feedback &&
            <p className="text-cyan-400 flex items-center gap-2 animate-pulse"><BrainCircuit size={30}/> Awaiting analysis...</p>
        }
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
