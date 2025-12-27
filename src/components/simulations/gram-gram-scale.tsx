
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, AlertTriangle, Scale, BatteryCharging, Weight } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const WEIGHTS = [1, 10, 100, 1000];

type Problem = {
  mass: number;
};

const generateProblem = (): Problem => {
  const mass = Math.floor(Math.random() * 1500) + 100; // 100g to 1600g
  return { mass };
};

type GramGramScaleProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function GramGramScale({ lesson, chapter }: GramGramScaleProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userMass, setUserMass] = useState(0);
  const [isBalanced, setIsBalanced] = useState(false);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [weightsUsed, setWeightsUsed] = useState<number[]>([]);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setUserMass(0);
    setWeightsUsed([]);
    setIsBalanced(false);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleAddWeight = (weight: number) => {
    if (isBalanced || !problem) return;
    const newMass = userMass + weight;
    setUserMass(newMass);
    setWeightsUsed(prev => [...prev, weight]);

    if (newMass === problem.mass) {
      setIsBalanced(true);
      addXp(25);
      addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Balance the scale for ${problem.mass}g`,
        userAnswer: `${newMass}g`,
        isCorrect: true,
      });
    } else if (newMass > problem.mass) {
        addLog({
            chapter: chapter.title,
            lesson: lesson.title,
            question: `Balance the scale for ${problem.mass}g`,
            userAnswer: `${newMass}g`,
            isCorrect: false,
        });
    }
  };
  
  const handleReset = () => {
    setUserMass(0);
    setWeightsUsed([]);
  }

  const massDifference = useMemo(() => {
    if (!problem) return 0;
    return problem.mass - userMass;
  }, [problem, userMass]);

  const rotation = useMemo(() => {
    if (isBalanced) return 0;
    const maxRotation = 10; // degrees
    const diff = massDifference;
    // Scale the rotation based on the difference
    const rotationValue = (diff / (problem?.mass || 1)) * maxRotation * 2;
    return Math.max(-maxRotation, Math.min(maxRotation, rotationValue));
  }, [massDifference, isBalanced, problem]);

  if (!problem) {
    return <div>Loading...</div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Gram Gram Scale</h2>
        <p className="text-muted-foreground">Add weights to balance the Rover Battery.</p>
      </div>

      <div className="w-full max-w-lg h-60 flex flex-col justify-end">
        {/* Scale Beam */}
        <div 
          className="relative w-full h-2 bg-secondary rounded-lg transition-transform duration-500"
          style={{ transform: `rotate(${rotation}deg)`}}
        >
          {/* Left Pan */}
          <div className="absolute bottom-2 left-4 -translate-x-1/2 w-32 h-20 flex flex-col items-center">
            <div className="w-1 h-8 bg-secondary"/>
            <Card className="w-full h-full bg-cyan-950/50 border-2 border-cyan-500/50 flex flex-col items-center justify-center p-2">
                <BatteryCharging className="w-8 h-8 text-cyan-400" />
                <p className="text-xs text-white mt-1">Rover Battery</p>
                <p className="text-lg font-bold text-white">{problem.mass}g</p>
            </Card>
          </div>
          {/* Right Pan */}
          <div className="absolute bottom-2 right-4 translate-x-1/2 w-32 h-20 flex flex-col items-center">
             <div className="w-1 h-8 bg-secondary"/>
             <Card className="w-full h-full bg-red-950/50 border-2 border-red-500/50 flex flex-col items-center justify-center p-2">
                <Weight className="w-8 h-8 text-red-400"/>
                 <p className="text-xs text-white mt-1">Total Mass</p>
                <p className="text-lg font-bold text-white">{userMass}g</p>
             </Card>
          </div>
        </div>
        {/* Scale Base */}
        <div className="w-full flex justify-center">
            <div className="w-1/3 h-20 bg-secondary/50 border-x-4 border-b-4 border-primary/30" style={{ clipPath: 'polygon(25% 0, 75% 0, 100% 100%, 0% 100%)' }} />
        </div>
      </div>
      
      <div className="h-28 flex flex-col items-center justify-center gap-4">
        {!isBalanced ? (
          <>
            <p className="text-muted-foreground">Add Weights:</p>
            <div className="flex items-center gap-2">
                {WEIGHTS.map(w => (
                    <Button key={w} onClick={() => handleAddWeight(w)} disabled={isBalanced} variant="outline" className="w-20 h-14 text-lg">
                        +{w}g
                    </Button>
                ))}
                <Button onClick={handleReset} disabled={isBalanced} variant="destructive" className="w-20 h-14 text-lg">
                    Reset
                </Button>
            </div>
          </>
        ) : (
            <div className="flex flex-col items-center gap-4 text-center animate-fade-in-up">
                <p className="text-2xl text-green-400 font-bold flex items-center gap-2"><Check/> Calibration Complete!</p>
                <p className="text-green-400/80">Mass successfully balanced at {problem.mass}g.</p>
                <Button onClick={startNewProblem}><RefreshCw className="mr-2"/> New Battery</Button>
            </div>
        )}
        {!isBalanced && userMass > problem.mass && (
            <p className="text-red-500 font-bold flex items-center gap-2 animate-shake"><AlertTriangle/> Too heavy!</p>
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
