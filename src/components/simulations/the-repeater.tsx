
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Plus, Divide, Loader, RefreshCw, Zap } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  number: number;
  count: number;
};

const generateProblem = (): Problem => {
  const number = Math.floor(Math.random() * 8) + 2; // 2 to 9
  const count = Math.floor(Math.random() * 5) + 3; // 3 to 7 times
  return { number, count };
};

type TheRepeaterProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function TheRepeater({ lesson, chapter }: TheRepeaterProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [factor1, setFactor1] = useState('');
  const [factor2, setFactor2] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();
  const [isDivision, setIsDivision] = useState(false);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFactor1('');
    setFactor2('');
    setFeedback(null);
    setKey(Date.now());
    setIsDivision(Math.random() > 0.5); // Randomly choose between mult and div
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSubmit = () => {
    if (!problem || feedback) return;
    
    const numFactor1 = parseInt(factor1);
    const numFactor2 = parseInt(factor2);

    let isCorrect = false;
    let question = "";
    if(isDivision) {
        const dividend = problem.number * problem.count;
        isCorrect = (numFactor1 === dividend && numFactor2 === problem.number);
        question = `Convert ${dividend} - ... to division`;
    } else {
        isCorrect = (numFactor1 === problem.number && numFactor2 === problem.count) || (numFactor1 === problem.count && numFactor2 === problem.number);
        question = `Convert ${Array(problem.count).fill(problem.number).join(' + ')} to multiplication`;
    }

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: question,
        userAnswer: `${factor1} ${isDivision ? '÷' : 'x'} ${factor2}`,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setFactor1('');
        setFactor2('');
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const { number, count } = problem;
  
  let expressionString: string;
  let OperationIcon: React.ElementType;
  let resultString: string;

  if (isDivision) {
      const dividend = number * count;
      expressionString = `${dividend} - ` + Array(count).fill(number).join(' - ');
      OperationIcon = Divide;
      resultString = `${dividend} ÷ ${number} = ${count}`;
  } else {
      expressionString = Array(count).fill(number).join(' + ');
      OperationIcon = X;
      resultString = `${number} x ${count} = ${number * count}`;
  }


  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">The Repeater: De-Link</h2>
        <p className="text-muted-foreground">Convert legacy repeated {isDivision ? 'subtraction' : 'addition'} to a {isDivision ? 'division' : 'multiplication'} link.</p>
      </div>

      <Card className="w-full max-w-2xl bg-secondary/30 border border-primary/20 p-6 text-center">
        <p className="text-3xl font-bold text-cyan-300 tracking-wider">
            {expressionString} = {isDivision ? 0 : number * count}
        </p>
      </Card>
      
      {feedback !== 'correct' ? (
        <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-3">
            <Input
                type="number"
                value={factor1}
                onChange={(e) => setFactor1(e.target.value)}
                className={cn(
                    "w-24 h-24 text-4xl text-center bg-secondary/50 border-2 border-primary/40 focus:bg-secondary/80",
                    feedback === 'incorrect' && 'border-destructive animate-shake'
                )}
                disabled={!!feedback}
            />
            <OperationIcon className="w-8 h-8 text-primary" />
            <Input
                type="number"
                value={factor2}
                onChange={(e) => setFactor2(e.target.value)}
                className={cn(
                    "w-24 h-24 text-4xl text-center bg-secondary/50 border-2 border-primary/40 focus:bg-secondary/80",
                     feedback === 'incorrect' && 'border-destructive animate-shake'
                )}
                disabled={!!feedback}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
            </div>
            <Button onClick={handleSubmit} disabled={!factor1 || !factor2 || !!feedback} size="lg" className="mt-4">
                Create Link
            </Button>
            {feedback === 'incorrect' && <p className="text-destructive mt-2">Incorrect link. Try again.</p>}
        </div>
      ) : (
        <div className="flex flex-col items-center gap-4 animate-fade-in-up">
            <div className="relative flex items-center justify-center">
                <Zap className="text-yellow-400 absolute w-32 h-32 animate-ping opacity-75" />
                <Zap className="text-yellow-400 w-24 h-24" />
            </div>
            <p className="text-3xl font-bold text-green-400">
                {resultString}
            </p>
            <p className="text-lg text-green-300">Link successful!</p>
            <Button onClick={startNewProblem} className="mt-4">
                <RefreshCw className="mr-2"/>
                New Legacy Code
            </Button>
        </div>
      )}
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
