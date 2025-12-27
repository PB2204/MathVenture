
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const DENOMINATORS = [2, 3, 4, 5, 6, 8];

type Problem = {
  fraction: { n: number, d: number };
};

const generateProblem = (): Problem => {
  const d = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const n = Math.floor(Math.random() * d) + 1;
  return {
    fraction: { n, d },
  };
};

type ShapeShaderProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function ShapeShader({ lesson, chapter }: ShapeShaderProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [shadedParts, setShadedParts] = useState<number[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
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
    const isCorrect = shadedParts.length === problem.fraction.n;

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Shade ${problem.fraction.n}/${problem.fraction.d} of the shape.`,
        userAnswer: `${shadedParts.length}/${problem.fraction.d}`,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        // Don't reset shaded parts to let the user correct their mistake
      }, 1500);
    }
  };

  if (!problem) return <div>Loading...</div>;

  const { fraction } = problem;
  const isCorrect = feedback === 'correct';

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Shape Shader</h2>
        <p className="text-muted-foreground">Shade the Power Core to match the fraction.</p>
      </div>

      <Card className="lg:w-2/3 bg-transparent border-dashed text-center">
        <CardHeader>
          <CardTitle className="font-headline text-primary">Target Energy Signature</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-6xl font-bold font-code text-primary">
            {fraction.n} / {fraction.d}
          </p>
        </CardContent>
      </Card>
      
      <div className="w-full max-w-lg min-h-[8rem] flex items-center justify-center">
        <div className="w-full h-32 flex border-2 border-primary/30 rounded-lg overflow-hidden">
          {Array.from({ length: fraction.d }).map((_, i) => (
            <div
              key={i}
              onClick={() => handlePartClick(i)}
              className={cn(
                "flex-1 border-r border-primary/30 last:border-r-0 cursor-pointer transition-colors duration-300",
                shadedParts.includes(i) ? (isCorrect ? "bg-green-500/70" : "bg-cyan-500/70") : "bg-secondary/20 hover:bg-secondary/50",
                feedback === 'incorrect' && shadedParts.includes(i) && 'bg-destructive/70 animate-shake'
              )}
            />
          ))}
        </div>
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
