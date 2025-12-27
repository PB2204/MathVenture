
'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader, RefreshCw, X, ServerCrash } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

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

type FractionSorterProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function FractionSorter({ lesson, chapter }: FractionSorterProps) {
  const [problemFractions, setProblemFractions] = useState<Fraction[]>([]);
  const [sortedFractions, setSortedFractions] = useState<Fraction[]>([]);
  const [unsortedFractions, setUnsortedFractions] = useState<Fraction[]>([]);
  const [validationStatus, setValidationStatus] = useState<( 'correct' | 'incorrect' | 'idle')[]>([]);

  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [isComplete, setIsComplete] = useState(false);
  const sortedRackRef = useRef<HTMLDivElement>(null);


  const startNewProblem = useCallback(() => {
    const newFractions = generateFractions(5);
    setProblemFractions(newFractions);
    setUnsortedFractions([...newFractions].sort(() => Math.random() - 0.5));
    setSortedFractions([]);
    setValidationStatus([]);
    setIsComplete(false);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const correctSortedOrder = useMemo(() => {
    return [...problemFractions].sort((a, b) => a.val - b.val);
  }, [problemFractions]);

  const handleDragStart = (e: React.DragEvent<HTMLDivElement>, fraction: Fraction) => {
    e.dataTransfer.setData("fractionId", fraction.id);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    const fractionId = e.dataTransfer.getData("fractionId");
    const droppedFraction = unsortedFractions.find(f => f.id === fractionId);

    if (!droppedFraction) return;

    let newSortedFractions = [...sortedFractions];
    const dropX = e.clientX;

    const children = Array.from(sortedRackRef.current?.children || []);
    let insertAtIndex = children.length;

    for (let i = 0; i < children.length; i++) {
        const child = children[i] as HTMLElement;
        const rect = child.getBoundingClientRect();
        if (dropX < rect.left + rect.width / 2) {
            insertAtIndex = i;
            break;
        }
    }

    newSortedFractions.splice(insertAtIndex, 0, droppedFraction);

    setSortedFractions(newSortedFractions);
    setUnsortedFractions(prev => prev.filter(f => f.id !== fractionId));
    setValidationStatus([]);
  };
  
  const handleValidate = () => {
    const newStatus: ('correct' | 'incorrect' | 'idle')[] = [];
    let allCorrect = true;
    const newSortedFractions: Fraction[] = [];
    const newUnsortedFractions = [...unsortedFractions];

    sortedFractions.forEach((frac, index) => {
        if(frac.id === correctSortedOrder[index].id) {
            newStatus.push('correct');
            newSortedFractions.push(frac);
        } else {
            newStatus.push('incorrect');
            newUnsortedFractions.push(frac);
            allCorrect = false;
        }
    });

    setValidationStatus(newStatus);
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Sort these fractions: ${problemFractions.map(f => f.id).join(', ')}`,
        userAnswer: sortedFractions.map(f => f.id).join(', '),
        isCorrect: allCorrect,
    });


    if (allCorrect) {
        setIsComplete(true);
        addXp(30);
    } else {
        setTimeout(() => {
            setSortedFractions(newSortedFractions);
            setUnsortedFractions(newUnsortedFractions.sort(() => Math.random() - 0.5));
            setValidationStatus([]);
        }, 1500);
    }
  };

  if (problemFractions.length === 0) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Data Defragmentation</h2>
        <p className="text-muted-foreground">Drag the shards to the rack to sort them from least to greatest.</p>
      </div>

      {/* Sorted Rack */}
      <div 
        onDrop={handleDrop}
        onDragOver={(e) => e.preventDefault()}
        className="w-full max-w-4xl p-4 bg-secondary/20 border-2 border-dashed border-primary/20 rounded-lg min-h-[160px]"
      >
        <h3 className="text-center text-cyan-400 mb-2">Sequence Rack</h3>
        <div ref={sortedRackRef} className="flex justify-center items-center gap-4 flex-wrap">
            {sortedFractions.map((sortedItem, index) => {
                const status = validationStatus[index];
                return (
                    <Card key={sortedItem.id} className={cn(
                        "w-28 h-28 flex items-center justify-center transition-all",
                        status === 'correct' && "bg-green-950/50 border-green-500 shadow-[0_0_15px_#39FF14]",
                        status === 'incorrect' && "bg-red-950/50 border-red-500 animate-shake",
                        status !== 'incorrect' && "bg-cyan-950/50 border-cyan-500",
                    )}>
                       <div className="flex flex-col items-center gap-2 p-2">
                            <span className="text-3xl font-bold text-white">{sortedItem.n}/{sortedItem.d}</span>
                            <FractionBar n={sortedItem.n} d={sortedItem.d} />
                         </div>
                    </Card>
                )
            })}
             {sortedFractions.length < 5 && <div className="w-28 h-28"/>}
        </div>
      </div>

      {/* Unsorted Fragments */}
      {!isComplete && (
        <div className="w-full max-w-4xl p-4 min-h-[160px]">
            <h3 className="text-center text-red-400 mb-4">Unsorted Fragments</h3>
            <div className="flex justify-center flex-wrap items-center gap-4">
                {unsortedFractions.map(frac => (
                    <Card 
                        key={frac.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, frac)}
                        className="w-28 h-28 flex items-center justify-center bg-secondary/50 border-2 border-red-500/50 cursor-grab active:cursor-grabbing hover:scale-110 hover:border-red-400 transition-all"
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
      
      <div className="h-20 mt-4 flex items-center justify-center">
        {unsortedFractions.length === 0 && !isComplete && (
            <Button onClick={handleValidate} size="lg">Validate Sequence</Button>
        )}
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
