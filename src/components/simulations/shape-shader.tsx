
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Square, Hexagon } from 'lucide-react';

const DENOMINATORS = [2, 3, 4, 6, 8];
const SHAPES = ['rectangle', 'hexagon'] as const;

type ShapeType = typeof SHAPES[number];

type Problem = {
  fraction: { n: number, d: number };
  shape: ShapeType;
};

const generateProblem = (): Problem => {
  const d = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const n = Math.floor(Math.random() * d) + 1;
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  return {
    fraction: { n, d },
    shape,
  };
};

export default function ShapeShader() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [shadedParts, setShadedParts] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setShadedParts([]);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handlePartClick = (index: number) => {
    if (feedback) return;
    setShadedParts(prev => {
      if (prev.includes(index)) {
        return prev.filter(i => i !== index);
      }
      return [...prev, index];
    });
  };

  const handleVerify = () => {
    if (!problem) return;
    if (shadedParts.length === problem.fraction.n) {
      setFeedback('correct');
      addXp(20);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setShadedParts([]);
      }, 1500);
    }
  };

  if (!problem) return <div>Loading...</div>;

  const { fraction, shape } = problem;

  const ShapeDisplay = () => {
    const parts = Array.from({ length: fraction.d });
    const isCorrect = feedback === 'correct';

    if (shape === 'rectangle') {
      return (
        <div className="w-full h-32 flex border-2 border-primary/30 rounded-lg overflow-hidden">
          {parts.map((_, i) => (
            <div
              key={i}
              onClick={() => handlePartClick(i)}
              className={cn(
                "flex-1 border-r border-primary/30 last:border-r-0 cursor-pointer transition-colors duration-300",
                shadedParts.includes(i) ? (isCorrect ? "bg-green-500/70" : "bg-cyan-500/70") : "hover:bg-secondary/50",
                feedback === 'incorrect' && shadedParts.includes(i) && 'bg-destructive/70 animate-shake'
              )}
            />
          ))}
        </div>
      );
    }

    if (shape === 'hexagon') {
        return (
            <div className="relative w-48 h-44">
                {parts.map((_, i) => {
                    const angle = 60 * i - 30; // -30 to center it
                    const isShaded = shadedParts.includes(i);
                    return (
                        <div
                            key={i}
                            onClick={() => handlePartClick(i)}
                            className="absolute w-24 h-28 cursor-pointer origin-center"
                             style={{
                                top: '50%',
                                left: '50%',
                                transform: `translate(-50%, -50%) rotate(${angle}deg) translate(22px)`,
                                clipPath: 'polygon(75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%, 25% 0)'
                            }}
                        >
                             <div className={cn(
                                'w-full h-full transition-colors',
                                isShaded ? (isCorrect ? "bg-green-500/70" : "bg-cyan-500/70") : "bg-secondary/30 hover:bg-secondary/70",
                                feedback === 'incorrect' && isShaded && 'bg-destructive/70 animate-shake'
                            )}/>
                        </div>
                    );
                })}
            </div>
        );
    }

    return null;
  };

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Shape Shader</h2>
        <p className="text-muted-foreground">Partition and shade the Power Core to match the fraction.</p>
      </div>

      <Card className="lg:w-1/2 bg-transparent border-dashed">
        <CardHeader>
          <CardTitle className="font-headline text-primary">Target Energy Signature</CardTitle>
        </CardHeader>
        <CardContent className="text-center">
          <p className="text-6xl font-bold font-code text-primary">
            {fraction.n} / {fraction.d}
          </p>
        </CardContent>
      </Card>
      
      <div className="flex-1 flex items-center justify-center min-h-[200px]">
        <ShapeDisplay />
      </div>

      <div className="h-16 flex flex-col items-center justify-center gap-2">
        <Button onClick={handleVerify} disabled={shadedParts.length === 0 || !!feedback}>
          Finalize Core
        </Button>
        {feedback === 'correct' && (
          <p className="text-green-400 text-lg flex items-center gap-2 animate-fade-in-up">
            <Check /> Core Stabilized!
          </p>
        )}
        {feedback === 'incorrect' && (
          <p className="text-destructive text-lg flex items-center gap-2 animate-shake">
            <X /> Incorrect Energy Signature!
          </p>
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
