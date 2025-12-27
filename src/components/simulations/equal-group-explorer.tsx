
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader2, RefreshCw, X, Zap } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  groups: number;
  itemsPerGroup: number;
  product: number;
};

const generateProblem = (): Problem => {
  const groups = Math.floor(Math.random() * 4) + 2; // 2 to 5 groups
  const itemsPerGroup = Math.floor(Math.random() * 4) + 2; // 2 to 5 items per group
  return {
    groups,
    itemsPerGroup,
    product: groups * itemsPerGroup,
  };
};

type EqualGroupExplorerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function EqualGroupExplorer({ lesson, chapter }: EqualGroupExplorerProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [podCounts, setPodCounts] = useState<number[]>([]);
  const [key, setKey] = useState(Date.now());
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [totalInput, setTotalInput] = useState('');

  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    const newProblem = generateProblem();
    setProblem(newProblem);
    setPodCounts(Array(newProblem.groups).fill(0));
    setTotalInput('');
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);
  
  const allPodsCorrect = useMemo(() => {
    if (!problem) return false;
    return podCounts.every(count => count === problem.itemsPerGroup);
  }, [podCounts, problem]);

  const handlePodClick = (index: number) => {
    if (allPodsCorrect || !problem) return;

    setPodCounts(prevCounts => {
      const newCounts = [...prevCounts];
      if (newCounts[index] < problem.itemsPerGroup) {
        newCounts[index]++;
      }
      return newCounts;
    });
  };
  
  const handleSubmitTotal = () => {
    if(!problem) return;

    const userAnswer = parseInt(totalInput, 10);
    const isCorrect = userAnswer === problem.product;
    addLog({
      chapter: chapter.title,
      lesson: lesson.title,
      question: `What is ${problem.groups} groups of ${problem.itemsPerGroup}?`,
      userAnswer: totalInput,
      isCorrect,
    });
    
    if(isCorrect) {
        setFeedback('correct');
        addXp(20);
        setTimeout(startNewProblem, 2000);
    } else {
        setFeedback('incorrect');
        setTimeout(() => {
            setFeedback(null);
            setTotalInput('');
        }, 1500)
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const totalOrbsUsed = podCounts.reduce((acc, count) => acc + count, 0);

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
       <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Equal Group Explorer</h2>
        <p className="text-muted-foreground">Distribute Energy Orbs into Power Pods.</p>
      </div>

      <Card className="w-full max-w-2xl bg-secondary/30 border border-primary/20 p-4 text-center">
         <p className="text-lg text-cyan-300">
            Mission: Prepare <span className="font-bold text-white text-xl">{problem.groups}</span> groups of <span className="font-bold text-white text-xl">{problem.itemsPerGroup}</span>.
         </p>
      </Card>
      
      <div className={cn("grid gap-4 w-full max-w-4xl", `grid-cols-${problem.groups > 3 ? problem.groups : '3'}`)}>
        {podCounts.map((count, index) => {
          const isCorrect = count === problem.itemsPerGroup;
          return (
            <Card 
                key={index} 
                onClick={() => handlePodClick(index)}
                className={cn(
                    "bg-black/30 border-2 border-dashed p-4 flex flex-col items-center justify-between min-h-[150px] cursor-pointer transition-all duration-300",
                    isCorrect ? "border-cyan-500 bg-cyan-950/30 shadow-[0_0_15px_rgba(0,255,255,0.3)]" : "border-primary/30 hover:border-primary",
                    count > problem.itemsPerGroup && "border-destructive animate-shake" // This won't be triggered in this version
                )}
            >
                <div className="flex flex-wrap items-center justify-center gap-2">
                    {Array.from({length: count}).map((_, i) => (
                        <Zap key={i} className="w-6 h-6 text-cyan-400" style={{filter: `drop-shadow(0 0 5px #00FFFF)`}} />
                    ))}
                </div>
                <div className={cn("text-2xl font-bold mt-2", isCorrect ? "text-cyan-300" : "text-white")}>
                    {count}
                </div>
            </Card>
          )
        })}
      </div>

      {allPodsCorrect && (
         <div className="flex flex-col items-center gap-4 mt-4 animate-fade-in-up">
            <h3 className="text-lg text-green-400">All pods correctly charged!</h3>
            <p className="text-muted-foreground">What is the total charge (product)?</p>
            <div className="flex items-center gap-2">
                <Input
                    type="number"
                    value={totalInput}
                    onChange={(e) => setTotalInput(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSubmitTotal()}
                    placeholder="Total"
                    className="w-32 text-center text-xl h-12 bg-secondary/50 border-primary/40"
                    disabled={!!feedback}
                />
                <Button onClick={handleSubmitTotal} disabled={!totalInput || !!feedback}>
                    Confirm Total
                </Button>
            </div>
            {feedback === 'correct' && (
                <p className="text-green-400 flex items-center gap-2"><Check /> Correct! System powering up.</p>
            )}
             {feedback === 'incorrect' && (
                <p className="text-destructive flex items-center gap-2 animate-shake"><X /> Incorrect. Recalculating...</p>
            )}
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
