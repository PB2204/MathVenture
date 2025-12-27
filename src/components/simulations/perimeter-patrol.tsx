
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, ShieldAlert, ShieldCheck, Loader, RefreshCw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Shape = {
  type: 'rectangle' | 'irregular';
  sides: number[];
  perimeter: number;
};

const generateProblem = (): Shape => {
  if (Math.random() > 0.5) {
    // Rectangle
    const w = Math.floor(Math.random() * 10) + 5; // 5-14
    const h = Math.floor(Math.random() * 10) + 5; // 5-14
    return {
      type: 'rectangle',
      sides: [w, h],
      perimeter: 2 * (w + h),
    };
  } else {
    // Irregular polygon (4 sides)
    const s1 = Math.floor(Math.random() * 8) + 5;
    const s2 = Math.floor(Math.random() * 8) + 5;
    const s3 = Math.floor(Math.random() * 8) + 5;
    const s4 = Math.floor(Math.random() * 8) + 5;
    return {
      type: 'irregular',
      sides: [s1, s2, s3, s4],
      perimeter: s1 + s2 + s3 + s4,
    };
  }
};

type PerimeterPatrolProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function PerimeterPatrol({ lesson, chapter }: PerimeterPatrolProps) {
  const [problem, setProblem] = useState<Shape | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setUserInput('');
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSubmit = () => {
    if (!problem || feedback) return;

    const userAnswer = parseInt(userInput, 10);
    if (isNaN(userAnswer)) return;

    const isCorrect = userAnswer === problem.perimeter;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Calculate perimeter for shape with sides: ${problem.sides.join(', ')}`,
        userAnswer: userInput,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
      setTimeout(startNewProblem, 2500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setUserInput('');
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const { type, sides } = problem;
  
  const ShapeVisual = () => {
    if (type === 'rectangle') {
        const [w, h] = sides;
        const aspectRatio = w / h;
        return (
            <div className="relative w-full max-w-xs mx-auto my-8" style={{aspectRatio}}>
                <div className={cn("w-full h-full bg-secondary/30 border-2 border-primary/30 flex items-center justify-center", feedback === 'correct' && "animate-fence-activation")}>
                   <span className="text-2xl text-muted-foreground font-bold">Sector</span>
                </div>
                 {/* Side labels */}
                <span className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-full px-2 bg-transparent text-white">{w}m</span>
                <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-full px-2 bg-transparent text-white">{w}m</span>
                <span className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-full py-2 bg-transparent text-white">{h}m</span>
                <span className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-full py-2 bg-transparent text-white">{h}m</span>
            </div>
        )
    }
    // Irregular
    return (
        <div className="relative w-72 h-48 my-8">
            <svg viewBox="0 0 288 192" className="w-full h-full overflow-visible">
                <polygon points="20,20 268,20 200,172 88,172" className={cn("fill-secondary/30 stroke-2 stroke-primary/30", feedback === 'correct' && "animate-fence-activation-stroke")} />
                <text x="144" y="15" textAnchor="middle" className="fill-white font-code">{sides[0]}m</text>
                <text x="240" y="100" textAnchor="middle" transform="rotate(75 234, 96)" className="fill-white font-code">{sides[1]}m</text>
                <text x="144" y="187" textAnchor="middle" className="fill-white font-code">{sides[2]}m</text>
                <text x="50" y="100" textAnchor="middle" transform="rotate(-75 54, 96)" className="fill-white font-code">{sides[3]}m</text>
            </svg>
        </div>
    )
  }

  return (
    <div key={key} className="flex flex-col items-center gap-4 p-4 md:p-8 animate-fade-in-up font-code h-full">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Perimeter Patrol</h2>
        <p className="text-muted-foreground">Calculate the total perimeter to activate the security fence.</p>
      </div>

      <div className="flex-grow w-full flex items-center justify-center p-8">
        <ShapeVisual />
      </div>
      
      <div className="flex flex-col items-center gap-4 mt-4">
        <div className="flex items-center gap-3">
            <Input
                type="number"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                placeholder="Total Perimeter"
                className={cn(
                    "w-48 h-16 text-3xl text-center bg-secondary/50 border-2 border-primary/40 focus:bg-secondary/80",
                    feedback === 'incorrect' && 'border-destructive bg-red-950/50 animate-shake'
                )}
                disabled={!!feedback}
            />
            <Button onClick={handleSubmit} disabled={!userInput || !!feedback} className="h-16 text-lg">
                Activate Fence
            </Button>
        </div>
        <div className="h-8 mt-2 text-lg font-bold">
            {feedback === 'correct' && 
                <p className="text-green-400 flex items-center gap-2 animate-fade-in-up">
                    <ShieldCheck/> Fence Activated! Perimeter Secure.
                </p>
            }
            {feedback === 'incorrect' && 
                <p className="text-destructive flex items-center gap-2 animate-shake">
                    <ShieldAlert/> Calculation Error! Fence failed.
                </p>
            }
        </div>
      </div>

      <style jsx>{`
        @keyframes fence-activation {
          0% { box-shadow: inset 0 0 0 0px hsl(var(--primary)); }
          100% { box-shadow: inset 0 0 0 4px hsl(var(--primary)); }
        }
        .animate-fence-activation {
          animation: fence-activation 0.5s ease-out forwards;
        }
        @keyframes fence-activation-stroke {
          0% { stroke: hsl(var(--primary) / 0.3); }
          100% { stroke: hsl(var(--primary)); }
        }
        .animate-fence-activation-stroke {
          animation: fence-activation-stroke 0.5s ease-out forwards;
        }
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
