
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Zap } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Expression = {
  text: string;
  value: number;
};

const generateExpression = (): Expression => {
  const f1 = Math.floor(Math.random() * 9) + 2; // 2-10
  const f2 = Math.floor(Math.random() * 9) + 2; // 2-10
  return {
    text: `${f1} x ${f2}`,
    value: f1 * f2,
  };
};

type Problem = {
  expr1: Expression;
  expr2: Expression;
  correctOperator: '<' | '>' | '=';
};

const generateProblem = (): Problem => {
  let expr1 = generateExpression();
  let expr2 = generateExpression();

  // Ensure expressions are not identical, makes it more interesting
  while (expr1.value === expr2.value) {
    expr2 = generateExpression();
  }
  
  let correctOperator: '<' | '>' | '=';
  if (expr1.value < expr2.value) correctOperator = '<';
  else if (expr1.value > expr2.value) correctOperator = '>';
  else correctOperator = '=';

  return { expr1, expr2, correctOperator };
};

type MultiplyOrBustProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function MultiplyOrBust({ lesson, chapter }: MultiplyOrBustProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<string | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setSelectedOperator(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelect = (operator: '<' | '>' | '=') => {
    if (feedback || !problem) return;
    
    setSelectedOperator(operator);
    const isCorrect = operator === problem.correctOperator;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Compare ${problem.expr1.text} and ${problem.expr2.text}`,
        userAnswer: operator,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 1200);
    } else {
      setFeedback('incorrect');
      setTimeout(startNewProblem, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const operators: ('<' | '>' | '=')[] = ['<', '>', '='];

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
        <div className="text-center">
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Multiply or Bust</h2>
            <p className="text-muted-foreground">Compare the combat power expressions.</p>
        </div>

        <div className="flex items-center justify-center gap-4 md:gap-8">
            <Card className="w-40 h-40 md:w-48 md:h-48 bg-cyan-950/30 border-2 border-cyan-500/50 flex items-center justify-center">
                <CardContent className="p-0 text-center">
                    <p className="text-4xl md:text-5xl font-bold text-cyan-300">{problem.expr1.text}</p>
                    <p className={cn("text-lg text-cyan-400/70 transition-opacity", feedback ? "opacity-100" : "opacity-0")}>
                        = {problem.expr1.value}
                    </p>
                </CardContent>
            </Card>

             <div className="flex flex-col gap-3">
                {operators.map(op => {
                    const isSelected = selectedOperator === op;
                    const isCorrect = problem.correctOperator === op;
                    return (
                        <Button
                            key={op}
                            onClick={() => handleSelect(op)}
                            disabled={!!feedback}
                            className={cn(
                                "w-16 h-16 text-4xl font-black transition-all",
                                "bg-secondary/50 hover:bg-secondary border-2 border-primary/40",
                                isSelected && feedback === 'correct' && "bg-green-500/50 border-green-400",
                                isSelected && feedback === 'incorrect' && "bg-destructive/50 border-destructive animate-shake"
                            )}
                        >
                            {op}
                        </Button>
                    );
                })}
            </div>

            <Card className="w-40 h-40 md:w-48 md:h-48 bg-red-950/30 border-2 border-red-500/50 flex items-center justify-center">
                <CardContent className="p-0 text-center">
                    <p className="text-4xl md:text-5xl font-bold text-red-300">{problem.expr2.text}</p>
                     <p className={cn("text-lg text-red-400/70 transition-opacity", feedback ? "opacity-100" : "opacity-0")}>
                        = {problem.expr2.value}
                    </p>
                </CardContent>
            </Card>
        </div>

        {feedback && (
            <div className="h-10 text-xl font-bold">
                {feedback === 'correct' ?
                    <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check/> Correct!</p> :
                    <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X/> Incorrect!</p>
                }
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
