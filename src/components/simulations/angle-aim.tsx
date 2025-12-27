
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Loader } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type AngleType = 'acute' | 'right' | 'obtuse';
type Point = { x: number; y: number };
type Shape = {
  id: string;
  points: string;
  viewBox: string;
  angles: { index: number; type: AngleType }[];
};

const SHAPES: Shape[] = [
  { 
    id: 'right-triangle', 
    points: '10,10 10,90 90,90', 
    viewBox: '0 0 100 100',
    angles: [{ index: 1, type: 'right' }, { index: 0, type: 'acute' }, { index: 2, type: 'acute' }] 
  },
  { 
    id: 'rectangle', 
    points: '10,20 90,20 90,80 10,80', 
    viewBox: '0 0 100 100',
    angles: [
      { index: 0, type: 'right' }, { index: 1, type: 'right' },
      { index: 2, type: 'right' }, { index: 3, type: 'right' }
    ]
  },
  { 
    id: 'obtuse-triangle', 
    points: '10,90 90,90 70,20', 
    viewBox: '0 0 100 100',
    angles: [{ index: 0, type: 'acute' }, { index: 1, type: 'acute' }, { index: 2, type: 'obtuse' }] 
  },
  {
    id: 'trapezoid',
    points: '20,20 80,20 90,80 10,80',
    viewBox: '0 0 100 100',
    angles: [{index: 0, type: 'obtuse'}, {index: 1, type: 'obtuse'}, {index: 2, type: 'acute'}, {index: 3, type: 'acute'}]
  },
  {
    id: 'pentagon',
    points: '50,10 95,45 75,95 25,95 5,45',
    viewBox: '0 0 100 100',
    angles: [
        {index: 0, type: 'obtuse'}, {index: 1, type: 'obtuse'}, {index: 2, type: 'obtuse'},
        {index: 3, type: 'obtuse'}, {index: 4, type: 'obtuse'}
    ]
  }
];

type Problem = {
  shape: Shape;
  targetAngle: { index: number; type: AngleType };
};

const generateProblem = (): Problem => {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const targetAngle = shape.angles[Math.floor(Math.random() * shape.angles.length)];
  return { shape, targetAngle };
};

type AngleAimProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function AngleAim({ lesson, chapter }: AngleAimProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [userChoice, setUserChoice] = useState<AngleType | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setFeedback(null);
    setUserChoice(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelection = (guess: AngleType) => {
    if (!problem || feedback) return;

    setUserChoice(guess);
    const isCorrect = problem.targetAngle.type === guess;

    addLog({
      chapter: chapter.title,
      lesson: lesson.title,
      question: `Identify the highlighted angle. Correct answer: ${problem.targetAngle.type}`,
      userAnswer: guess,
      isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 1500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setUserChoice(null);
      }, 1200);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const targetVertex = problem.shape.points.split(' ')[problem.targetAngle.index];
  const [targetX, targetY] = targetVertex.split(',').map(Number);
  
  const isRightAngleAndCorrect = feedback === 'correct' && problem.targetAngle.type === 'right';

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Angle Aim</h2>
        <p className="text-muted-foreground">Calibrate the laser by identifying the highlighted angle.</p>
      </div>

      <Card className="w-72 h-72 bg-secondary/20 border-2 border-dashed border-primary/50 p-4 flex items-center justify-center transition-all">
        <svg viewBox={problem.shape.viewBox} className="w-full h-full">
            <polygon points={problem.shape.points} className="stroke-cyan-400 stroke-2 fill-cyan-500/10" />
            <circle cx={targetX} cy={targetY} r="5" className="fill-primary animate-pulse"/>
            {isRightAngleAndCorrect && (
              <path 
                d={`M ${targetX},${targetY} l 10,0 l 0,10`}
                className="fill-none stroke-green-400 stroke-2"
                style={{
                  transformOrigin: `${targetX}px ${targetY}px`,
                  // This needs to be dynamically adjusted based on the corner's geometry
                  // For simplicity, this is a placeholder. A real implementation would calculate this.
                }}
              />
            )}
        </svg>
      </Card>
      
      <div className="flex items-center gap-4">
        {(['acute', 'right', 'obtuse'] as AngleType[]).map(type => {
          const isSelected = userChoice === type;
          const isCorrect = problem.targetAngle.type === type;
          return (
            <Button
              key={type}
              onClick={() => handleSelection(type)}
              disabled={!!feedback}
              className={cn(
                "w-32 h-16 text-lg capitalize transition-all",
                isSelected && feedback === 'correct' && "bg-green-500 hover:bg-green-500",
                isSelected && feedback === 'incorrect' && "bg-destructive hover:bg-destructive animate-shake"
              )}
            >
              {type}
            </Button>
          )
        })}
      </div>

      <div className="h-10 mt-4 text-xl font-bold text-center">
        {feedback === 'correct' && 
          <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> Calibration Successful!</p>}
        {feedback === 'incorrect' && 
          <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X /> Incorrect Calibration!</p>}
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
