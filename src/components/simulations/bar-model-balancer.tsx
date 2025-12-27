
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Divide, Loader, RefreshCw, Layers, ShieldCheck, ShieldAlert } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  dividend: number;
  divisor: number;
  quotient: number;
};

const generateProblem = (): Problem => {
  const quotient = Math.floor(Math.random() * 90) + 10; // 10-99
  const divisor = Math.floor(Math.random() * 8) + 2; // 2-9
  const dividend = divisor * quotient;

  return { dividend, divisor, quotient };
};

type BarModelBalancerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function BarModelBalancer({ lesson, chapter }: BarModelBalancerProps) {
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

    const isCorrect = userAnswer === problem.quotient;
    addLog({
      chapter: chapter.title,
      lesson: lesson.title,
      question: `Solve ${problem.dividend} / ${problem.divisor}`,
      userAnswer: userInput,
      isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setUserInput('');
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Bar Model Balancer</h2>
        <p className="text-muted-foreground">Repair the structural girder by calculating the number of blocks needed.</p>
      </div>

      <div className="w-full max-w-2xl space-y-6">
        <Card className="bg-secondary/30 border-2 border-dashed border-primary/50 p-4 text-center">
            <p className="text-sm text-cyan-300">Total Girder Length</p>
            <p className="text-4xl font-bold text-white tracking-wider">
                {problem.dividend}
            </p>
        </Card>

        <div className="flex flex-col md:flex-row items-center justify-around gap-4">
            <Card className="bg-secondary/30 border border-primary/20 p-4 text-center">
                <p className="text-sm text-cyan-300">Support Block Size</p>
                <p className="text-3xl font-bold text-white tracking-wider">
                    {problem.divisor}
                </p>
            </Card>

            {feedback !== 'correct' && <Divide className="w-8 h-8 text-primary rotate-90 md:rotate-0" />}
            
            <Card className={cn(
                "bg-secondary/30 border border-primary/20 p-4 text-center transition-all",
                 feedback === 'correct' && 'border-green-500 bg-green-950/50'
            )}>
                <p className={cn("text-sm transition-colors", feedback === 'correct' ? 'text-green-400' : 'text-cyan-300' )}>
                    Number of Blocks Needed
                </p>
                {feedback === 'correct' ? (
                     <p className="text-3xl font-bold text-white tracking-wider">{problem.quotient}</p>
                ) : (
                    <p className="text-3xl font-bold text-white tracking-wider">?</p>
                )}
            </Card>
        </div>
      </div>
      
      <div className="flex flex-col items-center gap-4 mt-4">
        <div className="flex items-center gap-3">
            <Layers className={cn("w-10 h-10 transition-colors", feedback === 'correct' ? 'text-green-400' : 'text-primary')} />
            <Input
                type="number"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Blocks"
                className={cn(
                    "w-36 h-16 text-3xl text-center bg-secondary/50 border-2 border-primary/40 focus:bg-secondary/80",
                    feedback === 'correct' && 'border-green-500 bg-green-950/50',
                    feedback === 'incorrect' && 'border-destructive bg-red-950/50 animate-shake'
                )}
                disabled={!!feedback}
            />
            <Button onClick={handleSubmit} disabled={!userInput || !!feedback}>
                Repair
            </Button>
        </div>
        <div className="h-8 mt-2">
            {feedback === 'correct' && 
                <p className="text-green-400 flex items-center gap-2 font-bold text-lg animate-fade-in-up">
                    <ShieldCheck/> Girder Repaired!
                </p>
            }
            {feedback === 'incorrect' && 
                <p className="text-destructive flex items-center gap-2 font-bold text-lg animate-shake">
                    <ShieldAlert/> Structural Imbalance!
                </p>
            }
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
