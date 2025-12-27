
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { RefreshCw, X, Zap, Check } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  rows: number;
  cols: number;
};

const generateProblem = (): Problem => {
  const rows = Math.floor(Math.random() * 5) + 2; // 2 to 6
  let cols;
  do {
    cols = Math.floor(Math.random() * 5) + 2; // 2 to 6
  } while (rows === cols);
  return { rows, cols };
};

const ArrayGrid = ({ rows, cols }: { rows: number; cols: number }) => (
  <div
    className="grid gap-2 p-2 bg-secondary/30 rounded-lg border border-primary/20"
    style={{
      gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
      gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
    }}
  >
    {Array.from({ length: rows * cols }).map((_, i) => (
      <div
        key={i}
        className="w-6 h-6 md:w-8 md:h-8 rounded-md bg-primary/70 shadow-[0_0_8px_hsl(var(--primary))]"
      />
    ))}
  </div>
);

type CommutativeFlipProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function CommutativeFlip({ lesson, chapter }: CommutativeFlipProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [stage, setStage] = useState<'initial' | 'flipped' | 'confirmed'>('initial');
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setStage('initial');
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleFlip = () => {
    setStage('flipped');
  };

  const handleConfirm = () => {
    if (!problem) return;
    setStage('confirmed');
    addXp(15);
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Is ${problem.rows}x${problem.cols} the same as ${problem.cols}x${problem.rows}?`,
        userAnswer: 'Confirmed',
        isCorrect: true,
    });
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { rows, cols } = problem;
  const product = rows * cols;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Commutative Flip-Core</h2>
        <p className="text-muted-foreground">Prove the energy output is the same after reconfiguration.</p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full max-w-4xl min-h-[250px]">
        {stage === 'initial' && (
          <div className="flex flex-col items-center gap-3 animate-fade-in-up">
            <h3 className="text-2xl font-bold text-cyan-300">
              {rows} <X className="inline-block" /> {cols} = {product}
            </h3>
            <ArrayGrid rows={rows} cols={cols} />
          </div>
        )}

        {(stage === 'flipped' || stage === 'confirmed') && (
           <div className="flex flex-col items-center gap-3 animate-fade-in-up">
            <h3 className={cn("text-2xl font-bold", stage === 'confirmed' ? "text-green-400" : "text-cyan-300")}>
              {cols} <X className="inline-block" /> {rows} = {stage === 'confirmed' ? product : '?'}
            </h3>
            <ArrayGrid rows={cols} cols={rows} />
          </div>
        )}

        {stage === 'confirmed' && (
          <>
            <Zap className="w-10 h-10 text-yellow-400 animate-pulse hidden md:block" />
             <div className="flex flex-col items-center gap-3 animate-fade-in-up">
              <h3 className="text-2xl font-bold text-green-400">
                {rows} <X className="inline-block" /> {cols} = {product}
              </h3>
              <ArrayGrid rows={rows} cols={cols} />
            </div>
          </>
        )}
      </div>

      <div className="h-16">
        {stage === 'initial' && (
          <Button onClick={handleFlip} size="lg" className="animate-xp-pulse">
            Reconfigure Core
          </Button>
        )}
        {stage === 'flipped' && (
          <Button onClick={handleConfirm} size="lg" variant="outline" className="border-green-500 text-green-400 hover:bg-green-950/50 hover:text-green-300">
             <Check className="mr-2"/> Confirm Output
          </Button>
        )}
        {stage === 'confirmed' && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center animate-fade-in-up">
            <p className="text-xl text-green-400">System Linked! The product is identical.</p>
            <Button onClick={startNewProblem} variant="outline" className="mt-2">
              <RefreshCw className="mr-2" /> New Core
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
