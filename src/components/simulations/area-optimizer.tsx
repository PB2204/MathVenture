
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { RefreshCw, Maximize } from 'lucide-react';

type Rectangle = {
  id: number;
  width: number;
  height: number;
  area: number;
};

type Problem = {
  rectA: Rectangle;
  rectB: Rectangle;
  correctChoice: number;
};

const generateProblem = (): Problem => {
  const w1 = Math.floor(Math.random() * 8) + 2;
  const h1 = Math.floor(Math.random() * 8) + 2;
  
  let w2, h2;
  do {
    w2 = Math.floor(Math.random() * 8) + 2;
    h2 = Math.floor(Math.random() * 8) + 2;
  } while (w1 * h1 === w2 * h2);

  const rectA = { id: 1, width: w1, height: h1, area: w1 * h1 };
  const rectB = { id: 2, width: w2, height: h2, area: w2 * h2 };
  
  return {
    rectA,
    rectB,
    correctChoice: rectA.area > rectB.area ? 1 : 2,
  };
};

const RectangleVisual = ({ 
    width, 
    height, 
    area, 
    isSelected, 
    isCorrect, 
    isIncorrect,
    showArea,
    onClick 
}: { 
    width: number; 
    height: number; 
    area: number;
    isSelected: boolean;
    isCorrect: boolean;
    isIncorrect: boolean;
    showArea: boolean;
    onClick: () => void;
}) => (
  <Card 
    onClick={onClick}
    className={cn(
        "flex flex-col items-center gap-3 p-4 cursor-pointer transition-all border-2 w-48",
        "bg-secondary/30 border-primary/20 hover:border-primary",
        isSelected && isIncorrect && "bg-destructive/20 border-destructive animate-shake",
        isCorrect && "bg-green-950/50 border-green-500 shadow-[0_0_15px_#39FF14]"
    )}
  >
    <h3 className={cn("text-2xl font-bold", isCorrect ? "text-green-300" : "text-cyan-300")}>
      {width}m x {height}m
    </h3>
    <div
      className="bg-secondary/30 rounded-lg border border-primary/20 p-2"
      style={{
        width: `${width * 0.8}rem`,
        height: `${height * 0.8}rem`,
        maxWidth: '10rem',
        maxHeight: '10rem'
      }}
    />
    <div className={cn("text-xl font-bold transition-opacity duration-300", showArea ? 'opacity-100' : 'opacity-0', isCorrect ? "text-green-400" : "text-white")}>
        Area: {area} m²
    </div>
  </Card>
);

export default function AreaOptimizer() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setSelectedId(null);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelection = (id: number) => {
      if (feedback || !problem) return;

      setSelectedId(id);
      if(id === problem.correctChoice) {
          setFeedback('correct');
          addXp(15);
      } else {
          setFeedback('incorrect');
      }
  }

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { rectA, rectB, correctChoice } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Area Optimizer</h2>
        <p className="text-muted-foreground">Select the configuration with the largest area.</p>
      </div>

      <div className="flex items-center justify-center gap-8 w-full max-w-4xl min-h-[300px]">
          <RectangleVisual 
            {...rectA}
            isSelected={selectedId === rectA.id}
            isCorrect={feedback !== null && correctChoice === rectA.id}
            isIncorrect={selectedId === rectA.id && feedback === 'incorrect'}
            showArea={!!feedback}
            onClick={() => handleSelection(rectA.id)}
          />
           <RectangleVisual 
            {...rectB}
            isSelected={selectedId === rectB.id}
            isCorrect={feedback !== null && correctChoice === rectB.id}
            isIncorrect={selectedId === rectB.id && feedback === 'incorrect'}
            showArea={!!feedback}
            onClick={() => handleSelection(rectB.id)}
          />
      </div>

      <div className="h-16">
        {feedback === 'correct' && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center animate-fade-in-up">
            <p className="text-xl text-green-400">Correct! Maximum area selected.</p>
            <Button onClick={startNewProblem} variant="outline" className="mt-2">
              <RefreshCw className="mr-2" /> New Mission
            </Button>
          </div>
        )}
         {feedback === 'incorrect' && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center animate-fade-in-up">
            <p className="text-xl text-destructive">Incorrect. The other configuration had more area.</p>
             <Button onClick={startNewProblem} variant="outline" className="mt-2">
              <RefreshCw className="mr-2" /> Try Again
            </Button>
          </div>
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
