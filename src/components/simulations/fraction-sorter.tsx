
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader, RefreshCw, X, ServerCrash } from 'lucide-react';

type Fraction = {
  n: number;
  d: number;
  val: number;
  id: string;
};

const generateFractions = (count: number): Fraction[] => {
  const fractions = new Set<string>();
  while (fractions.size < count) {
    const d = Math.floor(Math.random() * 11) + 2; // 2-12
    const n = Math.floor(Math.random() * d) + 1; // 1-d
    fractions.add(`${n}/${d}`);
  }
  
  return Array.from(fractions).map(f => {
    const [n, d] = f.split('/').map(Number);
    return { n, d, val: n/d, id: f };
  });
};

const FractionBar = ({ n, d }: { n: number; d: number }) => (
    <div className="w-full h-3 bg-secondary/50 rounded-full overflow-hidden border border-primary/20">
      <div
        className="h-full bg-cyan-400 transition-all duration-300"
        style={{ width: `${(n / d) * 100}%` }}
      />
    </div>
);

export default function FractionSorter() {
  const [problemFractions, setProblemFractions] = useState<Fraction[]>([]);
  const [sortedFractions, setSortedFractions] = useState<Fraction[]>([]);
  const [unsortedFractions, setUnsortedFractions] = useState<Fraction[]>([]);
  const [incorrectSelection, setIncorrectSelection] = useState<string | null>(null);

  const { addXp } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);

  const startNewProblem = useCallback(() => {
    const newFractions = generateFractions(5);
    setProblemFractions(newFractions);
    setUnsortedFractions([...newFractions].sort(() => Math.random() - 0.5));
    setSortedFractions([]);
    setIncorrectSelection(null);
    setIsComplete(false);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const correctSortedOrder = useMemo(() => {
    return [...problemFractions].sort((a, b) => a.val - b.val);
  }, [problemFractions]);

  const handleSelect = (fraction: Fraction) => {
    if (isComplete) return;

    const nextCorrectFraction = correctSortedOrder[sortedFractions.length];
    
    if (fraction.id === nextCorrectFraction.id) {
      setSortedFractions(prev => [...prev, fraction]);
      setUnsortedFractions(prev => prev.filter(f => f.id !== fraction.id));
      setIncorrectSelection(null);
      
      if (sortedFractions.length + 1 === correctSortedOrder.length) {
        setIsComplete(true);
        addXp(30);
      }
    } else {
      setIncorrectSelection(fraction.id);
      setTimeout(() => setIncorrectSelection(null), 500);
    }
  };

  if (problemFractions.length === 0) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Data Defragmentation</h2>
        <p className="text-muted-foreground">Re-order the data shards from least to greatest.</p>
      </div>

      {/* Sorted Rack */}
      <div className="w-full max-w-4xl p-4 bg-secondary/20 border-2 border-primary/20 rounded-lg min-h-[100px]">
        <h3 className="text-center text-cyan-400 mb-2">Sequence Rack</h3>
        <div className="flex justify-center items-center gap-4">
            {correctSortedOrder.map((_, index) => {
                const sortedItem = sortedFractions[index];
                return (
                    <Card key={index} className={cn(
                        "w-28 h-28 flex items-center justify-center transition-all",
                        sortedItem ? "bg-cyan-950/50 border-cyan-500" : "bg-black/30 border-dashed border-primary/30"
                    )}>
                        {sortedItem && (
                            <div className="flex flex-col items-center gap-2 p-2">
                                <span className="text-3xl font-bold text-white animate-fade-in-down">{sortedItem.n}/{sortedItem.d}</span>
                                <FractionBar n={sortedItem.n} d={sortedItem.d} />
                             </div>
                        )}
                    </Card>
                )
            })}
        </div>
      </div>

      {/* Unsorted Fragments */}
      {!isComplete && (
        <div className="w-full max-w-4xl p-4 min-h-[140px]">
            <h3 className="text-center text-red-400 mb-4">Unsorted Fragments</h3>
            <div className="flex justify-center flex-wrap items-center gap-4">
                {unsortedFractions.map(frac => (
                    <Card 
                        key={frac.id}
                        onClick={() => handleSelect(frac)}
                        className={cn(
                            "w-28 h-28 flex items-center justify-center bg-secondary/50 border-2 border-red-500/50 cursor-pointer hover:scale-110 hover:border-red-400 transition-all",
                            incorrectSelection === frac.id && "animate-shake"
                        )}
                    >
                        <div className="flex flex-col items-center gap-2 p-2">
                            <span className="text-3xl font-bold text-white">{frac.n}/{frac.d}</span>
                            <FractionBar n={frac.n} d={frac.d} />
                         </div>
                    </Card>
                ))}
            </div>
        </div>
      )}
      
      <div className="h-20 mt-4">
        {isComplete && (
             <div className="flex flex-col items-center gap-4 text-center animate-fade-in-up">
                <p className="text-2xl text-green-400 font-bold flex items-center gap-2"><Check /> System Optimized!</p>
                <Button onClick={startNewProblem}><RefreshCw className="mr-2"/> New Defragmentation Task</Button>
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
