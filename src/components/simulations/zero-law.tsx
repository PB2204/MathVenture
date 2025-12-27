
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Divide, Loader, RefreshCw, Shield, AlertTriangle, ShieldCheck, ShieldClose } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type ProblemType = 'valid' | 'invalid-zero' | 'valid-one' | 'valid-zero';

type Problem = {
  text: string;
  type: ProblemType;
};

const generateProblem = (): Problem => {
    const typeIndex = Math.floor(Math.random() * 4);
    const num = Math.floor(Math.random() * 9) + 1; // 1-9

    switch(typeIndex) {
        case 0: // Invalid: n / 0
            return { text: `${num} ÷ 0`, type: 'invalid-zero'};
        case 1: // Valid: n / 1
            return { text: `${num} ÷ 1`, type: 'valid-one'};
        case 2: // Valid: 0 / n
            return { text: `0 ÷ ${num}`, type: 'valid-zero'};
        case 3: // Valid: n / n
        default:
            return { text: `${num} ÷ ${num}`, type: 'valid'};
    }
};

type ZeroLawProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function ZeroLaw({ lesson, chapter }: ZeroLawProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [action, setAction] = useState<'authorized' | 'terminated' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setAction(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAuthorize = () => {
    if (feedback || !problem) return;
    setAction('authorized');
    const isCorrect = problem.type !== 'invalid-zero';

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Is "${problem.text}" a valid operation?`,
        userAnswer: 'Authorize',
        isCorrect,
    });
    
    if(isCorrect) {
        setFeedback('correct');
        addXp(10);
        setTimeout(startNewProblem, 1500);
    } else {
        setFeedback('incorrect');
        setTimeout(startNewProblem, 2000);
    }
  }

  const handleTerminate = () => {
     if (feedback || !problem) return;
     setAction('terminated');
     const isCorrect = problem.type === 'invalid-zero';

     addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Is "${problem.text}" a valid operation?`,
        userAnswer: 'Terminate',
        isCorrect,
    });

     if(isCorrect) {
        setFeedback('correct');
        addXp(20); // More XP for catching the error
        setTimeout(startNewProblem, 1500);
    } else {
        setFeedback('incorrect');
        setTimeout(startNewProblem, 2000);
    }
  }

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const getCardClass = () => {
    if (!feedback) return "border-primary/50";
    if(feedback === 'correct' && action === 'terminated') return "border-green-500 bg-green-950/50";
    if(feedback === 'incorrect' && action === 'terminated') return "border-yellow-500 bg-yellow-950/50";
    if(feedback === 'correct' && action === 'authorized') return "border-green-500 bg-green-950/50";
    if(feedback === 'incorrect' && action === 'authorized') return "border-destructive bg-red-950/50 animate-shake";
    return "border-primary/50";
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Security Protocol: The Zero Law</h2>
        <p className="text-muted-foreground">Analyze and process incoming data streams.</p>
      </div>

      <Card className={cn("w-full max-w-sm bg-secondary/30 border-2 border-dashed p-6 text-center transition-all", getCardClass())}>
        <p className="text-sm text-cyan-300">Incoming Equation</p>
        <p className="text-6xl font-bold text-white tracking-wider">
            {problem.text}
        </p>
      </Card>
      
      <div className="flex items-center gap-4">
         <Button onClick={handleAuthorize} disabled={!!feedback} className="w-40 h-16 text-lg bg-green-700/50 border-2 border-green-500 hover:bg-green-600/50 text-white">
            <ShieldCheck className="mr-2"/> Authorize
         </Button>
         <Button onClick={handleTerminate} disabled={!!feedback} className="w-40 h-16 text-lg bg-red-700/50 border-2 border-red-500 hover:bg-red-600/50 text-white">
            <ShieldClose className="mr-2"/> Terminate
         </Button>
      </div>

      <div className="h-10 mt-4 text-xl font-bold text-center">
        {feedback === 'correct' && action === 'terminated' && 
            <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> System Protected! Division by zero is a universal violation.</p>}
        {feedback === 'correct' && action === 'authorized' && 
            <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> Valid equation authorized.</p>}
        {feedback === 'incorrect' && action === 'authorized' && 
            <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><AlertTriangle /> System Error! Cannot divide by zero.</p>}
        {feedback === 'incorrect' && action === 'terminated' &&
            <p className="text-yellow-400 flex items-center gap-2 animate-fade-in-up"><AlertTriangle /> Warning! A valid equation was terminated.</p>}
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
