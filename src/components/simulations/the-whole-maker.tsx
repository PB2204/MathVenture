
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, X, Circle, Plus, AlertTriangle, Zap, RotateCcw } from 'lucide-react';

type Problem = {
  denominator: number;
  initialFilled: number;
  shards: number[];
};

const DENOMINATORS = [2, 3, 4, 6, 8];

const generateProblem = (): Problem => {
  const denominator = DENOMINATORS[Math.floor(Math.random() * DENOMINATORS.length)];
  const initialFilled = Math.random() > 0.6 ? Math.floor(Math.random() * (denominator -1)) : 0;
  
  const remainingNeeded = denominator - initialFilled;
  
  const shards = new Set<number>([remainingNeeded]);
  if(remainingNeeded > 1) {
    shards.add(1);
    shards.add(remainingNeeded - 1);
  }

  while (shards.size < 4) {
    const randomShard = Math.floor(Math.random() * denominator) + 1;
    shards.add(randomShard);
  }

  return {
    denominator,
    initialFilled,
    shards: Array.from(shards).sort((a,b) => a-b),
  };
};

const CoreDisplay = ({ filled, total }: { filled: number, total: number }) => {
    const angle = 360 / total;
    return (
        <div className="relative w-48 h-48">
            <Circle className="w-full h-full text-primary/20" strokeWidth={1} />
            {Array.from({ length: total }).map((_, i) => {
                const isFilled = i < filled;
                return (
                    <div
                        key={i}
                        className="absolute w-full h-full"
                        style={{ transform: `rotate(${i * angle}deg)` }}
                    >
                        <div
                            className={cn(
                                "absolute w-1/2 h-1/2 origin-bottom-left transition-all duration-300",
                                isFilled ? "bg-cyan-500/50" : "bg-transparent"
                            )}
                            style={{
                                transform: `rotate(${angle / 2}deg) skewY(${angle - 90}deg)`,
                                border: `1px solid hsl(var(--primary) / 0.3)`,
                                borderRight: 'none',
                                borderBottom: 'none',
                            }}
                        />
                    </div>
                )
            })}
             <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-4xl font-bold text-white">{filled}/{total}</span>
            </div>
        </div>
    )
}

export default function TheWholeMaker() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [filled, setFilled] = useState(0);
  const [feedback, setFeedback] = useState<'complete' | 'overloaded' | null>(null);
  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    const newProblem = generateProblem();
    setProblem(newProblem);
    setFilled(newProblem.initialFilled);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAddShard = (shardSize: number) => {
    if (!problem || feedback) return;

    const newFilled = filled + shardSize;
    setFilled(newFilled);

    if (newFilled === problem.denominator) {
        setFeedback('complete');
        addXp(25);
        setTimeout(startNewProblem, 2000);
    } else if (newFilled > problem.denominator) {
        setFeedback('overloaded');
        setTimeout(() => {
            if (problem) { // check if problem is not null
              setFilled(problem.initialFilled);
            }
            setFeedback(null);
        }, 1500);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { denominator, shards, initialFilled } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">The Whole Maker</h2>
        <p className="text-muted-foreground">Restore the Power Core by filling it to one whole.</p>
      </div>
      
      <div className="flex flex-col lg:flex-row items-center gap-8 w-full max-w-4xl">
        {/* Shards Inventory */}
        <Card className="w-full lg:w-1/3 bg-secondary/20 border-primary/20 p-4 space-y-3">
          <CardContent className="p-0">
            <h3 className="text-center text-lg text-cyan-400 mb-4">Available Shards</h3>
             <div className="grid grid-cols-2 gap-3">
                {shards.map(shard => (
                    <Button
                        key={shard}
                        onClick={() => handleAddShard(shard)}
                        disabled={!!feedback}
                        className="h-20 text-2xl"
                    >
                        <Plus className="mr-2"/> {shard}/{denominator}
                    </Button>
                ))}
             </div>
          </CardContent>
        </Card>

        {/* Power Core */}
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
            <div className={cn("relative transition-all", feedback === 'complete' && 'animate-xp-pulse')}>
              <CoreDisplay filled={filled} total={denominator} />
              {feedback === 'complete' && <Zap className="absolute inset-0 m-auto w-24 h-24 text-yellow-400 animate-ping" />}
            </div>

            <div className="h-10 text-lg font-bold">
              {feedback === 'complete' && <p className="text-green-400 flex items-center gap-2"><Check/> System Restored: 1 Whole</p>}
              {feedback === 'overloaded' && <p className="text-destructive flex items-center gap-2 animate-shake"><AlertTriangle/> Core Overloaded! Resetting...</p>}
            </div>
            
            <Button onClick={() => { setFilled(initialFilled); setFeedback(null); }} variant="outline">
                <RotateCcw className="mr-2"/> Reset Core
            </Button>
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
