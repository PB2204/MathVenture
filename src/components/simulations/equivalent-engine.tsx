
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, Plus, Minus, Zap, Link, Loader, AlertTriangle } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const BASE_FRACTIONS = [
  { n: 1, d: 2 },
  { n: 1, d: 3 },
  { n: 2, d: 3 },
  { n: 1, d: 4 },
  { n: 3, d: 4 },
];

const MAX_DENOMINATOR = 12;

type Fraction = {
  n: number;
  d: number;
};

const FractionDisplay = ({ n, d, title, colorClass }: { n: number, d: number, title: string, colorClass: string }) => (
  <Card className={cn("flex-1 w-full bg-secondary/20 p-4 border-2", colorClass)}>
    <CardContent className="p-0 flex flex-col items-center justify-center gap-3">
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <div className="w-full h-12 bg-black/30 rounded-md flex overflow-hidden">
        {Array.from({ length: d }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "flex-1 border-r border-primary/20 last:border-r-0 transition-all duration-300",
              i < n && "bg-current"
            )}
          />
        ))}
      </div>
      <p className="text-4xl font-bold text-white">{n}/{d}</p>
    </CardContent>
  </Card>
);

type EquivalentEngineProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function EquivalentEngine({ lesson, chapter }: EquivalentEngineProps) {
  const [baseFraction, setBaseFraction] = useState<Fraction | null>(null);
  const [userFraction, setUserFraction] = useState<Fraction>({ n: 1, d: 1 });
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [isSynced, setIsSynced] = useState(false);

  const startNewProblem = useCallback(() => {
    const newBase = BASE_FRACTIONS[Math.floor(Math.random() * BASE_FRACTIONS.length)];
    setBaseFraction(newBase);
    setUserFraction({ n: 1, d: newBase.d + 1 }); // Start with a clearly incorrect fraction
    setIsSynced(false);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAdjust = (part: 'n' | 'd', direction: 'inc' | 'dec') => {
    if (isSynced) return;
    setUserFraction(prev => {
      let newValue = direction === 'inc' ? prev[part] + 1 : prev[part] - 1;
      
      if (part === 'n') {
        newValue = Math.max(1, Math.min(newValue, MAX_DENOMINATOR));
        if (newValue >= prev.d) newValue = prev.d;
      } else { // 'd'
        newValue = Math.max(2, Math.min(newValue, MAX_DENOMINATOR));
        if (prev.n >= newValue) {
            return { ...prev, d: newValue, n: newValue };
        }
      }

      return { ...prev, [part]: newValue };
    });
  };

  const handleValidation = () => {
    if (!baseFraction || isSynced) return;

    const baseValue = baseFraction.n / baseFraction.d;
    const userValue = userFraction.n / userFraction.d;

    const isCorrect = baseValue === userValue && baseFraction.d !== userFraction.d;

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Find a fraction equivalent to ${baseFraction.n}/${baseFraction.d}`,
        userAnswer: `${userFraction.n}/${userFraction.d}`,
        isCorrect,
    });
    
    if (isCorrect) {
        setIsSynced(true);
        setFeedback('correct');
        addXp(20);
    } else {
        setFeedback('incorrect');
        setTimeout(() => {
            setFeedback(null);
        }, 1500);
    }
  };

  if (!baseFraction) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Equivalent Engine</h2>
        <p className="text-muted-foreground">Adjust Engine B to match Engine A's output.</p>
      </div>

      <div className="relative w-full max-w-4xl flex flex-col md:flex-row items-center justify-center gap-6">
        <FractionDisplay n={baseFraction.n} d={baseFraction.d} title="Engine A" colorClass="border-cyan-500/50 text-cyan-400" />
        
        <div className="relative h-12 w-12 flex items-center justify-center">
           {isSynced ? (
                <Link className="w-12 h-12 text-green-400 animate-pulse"/>
           ) : (
                <Zap className={cn("w-8 h-8 text-primary transition-colors", feedback === 'incorrect' && 'text-destructive animate-shake')}/>
           )}
        </div>

        <Card className="flex-1 w-full bg-secondary/20 p-4 border-2 border-red-500/50">
            <CardContent className="p-0 flex flex-col items-center justify-center gap-3">
                <h3 className="text-lg font-bold text-red-400">Engine B</h3>
                <div className="w-full h-12 bg-black/30 rounded-md flex overflow-hidden text-red-400">
                    {Array.from({ length: userFraction.d }).map((_, i) => (
                    <div
                        key={i}
                        className={cn(
                            "flex-1 border-r border-primary/20 last:border-r-0 transition-all duration-300",
                            i < userFraction.n && "bg-current"
                        )}
                    />
                    ))}
                </div>
                {/* Dials */}
                <div className="flex items-center justify-around w-full">
                    {/* Numerator Dial */}
                    <div className="flex flex-col items-center gap-1">
                        <Button onClick={() => handleAdjust('n', 'inc')} size="sm" variant="outline" disabled={isSynced}> <Plus/> </Button>
                        <span className="text-4xl font-bold text-white w-20 text-center">{userFraction.n}</span>
                        <Button onClick={() => handleAdjust('n', 'dec')} size="sm" variant="outline" disabled={isSynced}> <Minus/> </Button>
                    </div>
                     <div className="text-4xl font-bold text-white">/</div>
                    {/* Denominator Dial */}
                     <div className="flex flex-col items-center gap-1">
                        <Button onClick={() => handleAdjust('d', 'inc')} size="sm" variant="outline" disabled={isSynced}> <Plus/> </Button>
                        <span className="text-4xl font-bold text-white w-20 text-center">{userFraction.d}</span>
                        <Button onClick={() => handleAdjust('d', 'dec')} size="sm" variant="outline" disabled={isSynced}> <Minus/> </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
      </div>
      
      <div className="h-24 mt-4 flex flex-col items-center justify-center gap-2">
        {!isSynced && (
            <Button onClick={handleValidation} size="lg" className="animate-xp-pulse">Sync Engines</Button>
        )}
        {feedback === 'incorrect' && (
             <p className="text-destructive text-lg flex items-center gap-2 animate-shake"><AlertTriangle/> Sync Failed. Recalibrating...</p>
        )}

        {isSynced && (
            <div className="flex flex-col items-center gap-4 text-center animate-fade-in-down">
                <p className="text-2xl font-bold text-green-400">SYNC LINK ESTABLISHED</p>
                <p className="text-lg text-green-400/80">EQUIVALENT DETECTED</p>
                <Button onClick={startNewProblem} className="mt-2"><RefreshCw className="mr-2"/> New Calibration</Button>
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
