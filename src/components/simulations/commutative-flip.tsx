'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { RefreshCw, RotateCw, X } from 'lucide-react';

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

export default function CommutativeFlip() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isFlipped, setIsFlipped] = useState(false);
  const [key, setKey] = useState(Date.now());
  const { addXp } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setIsFlipped(false);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleRotate = () => {
    if (!isFlipped) {
      setIsFlipped(true);
      addXp(10);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { rows, cols } = problem;
  const product = rows * cols;
  
  const currentRows = isFlipped ? cols : rows;
  const currentCol = isFlipped ? rows : cols;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Commutative Flip-Core</h2>
        <p className="text-muted-foreground">Rotate the core to prove the energy output is the same.</p>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-center gap-8 w-full max-w-4xl">
        <div className="flex flex-col items-center gap-3">
          <h3 className="text-2xl font-bold text-cyan-300">
             {currentRows} <X className="inline-block" /> {currentCol} = {product}
          </h3>
          <ArrayGrid rows={currentRows} cols={currentCol} />
        </div>

        {!isFlipped && (
             <Button onClick={handleRotate} size="lg" className="animate-xp-pulse">
                <RotateCw className="mr-2"/>
                Rotate
            </Button>
        )}
       
        {isFlipped && (
             <div className="flex flex-col items-center gap-3 animate-fade-in-up">
                <h3 className="text-2xl font-bold text-green-400">
                    {cols} <X className="inline-block" /> {rows} = {product}
                </h3>
                <ArrayGrid rows={cols} cols={rows} />
             </div>
        )}
      </div>

      {isFlipped && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center">
             <p className="text-xl text-green-400">Rotation complete! The product is the same.</p>
             <Button onClick={startNewProblem} variant="outline" className="mt-2">
                <RefreshCw className="mr-2"/> New Core
             </Button>
          </div>
      )}

    </div>
  );
}
