
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, KeyRound, ArrowRight, RectangleHorizontal } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  factor1: number | null;
  factor2: number | null;
  product: number;
  answer: number;
  knownSide: 'width' | 'length';
};

const generateProblem = (): Problem => {
  let factor1, factor2, product;
  do {
    factor1 = Math.floor(Math.random() * 8) + 2; // length: 2-9
    factor2 = Math.floor(Math.random() * 90) + 10; // width: 10-99
    product = factor1 * factor2;
  } while (product < 100 || product > 9999);
  
  if (Math.random() > 0.5) {
    // Missing length
    return { factor1: null, factor2, product, answer: factor1, knownSide: 'width' };
  } else {
    // Missing width
    return { factor1, factor2: null, product, answer: factor2, knownSide: 'length' };
  }
};

type UnknownVariableProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function UnknownVariable({ lesson, chapter }: UnknownVariableProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setUserInput('');
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSubmit = () => {
    if (!problem || feedback) return;

    const userAnswer = parseInt(userInput, 10);
    if (isNaN(userAnswer)) return;

    const isCorrect = userAnswer === problem.answer;
    
    addLog({
      chapter: chapter.title,
      lesson: lesson.title,
      question: `Area=${problem.product}, ${problem.knownSide}=${problem.knownSide === 'length' ? problem.factor1 : problem.factor2}. Find unknown side.`,
      userAnswer: userInput,
      isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(25);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setUserInput('');
      }, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Forensic Engineering</h2>
        <p className="text-muted-foreground">Use the area and one side to find the unknown side length.</p>
      </div>

      <Card className="w-full max-w-lg bg-secondary/30 border-2 border-dashed border-primary/50 p-6 text-center">
        <div className="flex items-center justify-around gap-4">
            <div className='text-center'>
                <p className="text-sm text-cyan-300">Total Area</p>
                <p className="text-5xl font-bold text-white">{problem.product}</p>
            </div>
            <ArrowRight className="w-8 h-8 text-primary"/>
            <div className='flex items-center gap-2'>
                <RectangleHorizontal className="w-10 h-10 text-cyan-300"/>
                <div className='text-left'>
                    <p className="text-lg font-bold text-white">
                        {problem.knownSide === 'length' ? `Length: ${problem.factor1}` : `Length: ?`}
                    </p>
                    <p className="text-lg font-bold text-white">
                        {problem.knownSide === 'width' ? `Width: ${problem.factor2}` : `Width: ?`}
                    </p>
                </div>
            </div>
        </div>
      </Card>
      
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-3">
            <KeyRound className={cn("w-10 h-10 transition-colors", feedback === 'correct' ? 'text-green-400' : 'text-primary')} />
            <Input
                type="number"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Length"
                className={cn(
                    "w-32 h-16 text-3xl text-center bg-secondary/50 border-2 border-primary/40 focus:bg-secondary/80",
                    feedback === 'correct' && 'border-green-500 bg-green-950/50',
                    feedback === 'incorrect' && 'border-destructive bg-red-950/50 animate-shake'
                )}
                disabled={!!feedback}
            />
            <Button onClick={handleSubmit} disabled={!userInput || !!feedback}>
                Decrypt
            </Button>
        </div>
        <div className="h-6 mt-2">
            {feedback === 'correct' && <p className="text-green-400 flex items-center gap-2"><Check/> Correct! Blueprint restored.</p>}
            {feedback === 'incorrect' && <p className="text-destructive flex items-center gap-2 animate-shake"><X/> Corrupted data. Recalculating...</p>}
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
