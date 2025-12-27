
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Loader, AlertTriangle } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type SideType = 'Equilateral' | 'Isosceles' | 'Scalene';
type AngleType = 'Acute' | 'Right' | 'Obtuse';

type Triangle = {
    id: string;
    points: string;
    viewBox: string;
    sideLabels: { text: string; x: number; y: number; rotate: number }[];
    angleType: AngleType;
    sideType: SideType;
};

// Simplified triangle data. In a real scenario, this could be more dynamic.
const TRIANGLES_DATA: Triangle[] = [
    {
        id: 'right-scalene',
        points: '10,10 10,90 80,90',
        viewBox: '0 0 100 100',
        sideLabels: [
            { text: '8', x: 5, y: 50, rotate: -90 },
            { text: '7', x: 45, y: 95, rotate: 0 },
            { text: '10.6', x: 45, y: 40, rotate: -45 }
        ],
        angleType: 'Right',
        sideType: 'Scalene',
    },
    {
        id: 'acute-isosceles',
        points: '50,10 90,90 10,90',
        viewBox: '0 0 100 100',
        sideLabels: [
            { text: '8.9', x: 20, y: 50, rotate: -63 },
            { text: '8.9', x: 80, y: 50, rotate: 63 },
            { text: '8', x: 50, y: 95, rotate: 0 }
        ],
        angleType: 'Acute',
        sideType: 'Isosceles',
    },
    {
        id: 'obtuse-scalene',
        points: '20,80 90,90 30,20',
        viewBox: '0 0 100 100',
        sideLabels: [
            { text: '6.1', x: 20, y: 50, rotate: -80 },
            { text: '7.1', x: 60, y: 95, rotate: 0 },
            { text: '8.6', x: 60, y: 50, rotate: 40 }
        ],
        angleType: 'Obtuse',
        sideType: 'Scalene',
    },
    {
        id: 'equilateral',
        points: '50,10 93.3,85 6.7,85',
        viewBox: '0 0 100 100',
        sideLabels: [
            { text: '8.7', x: 20, y: 50, rotate: -60 },
            { text: '8.7', x: 80, y: 50, rotate: 60 },
            { text: '8.7', x: 50, y: 90, rotate: 0 }
        ],
        angleType: 'Acute',
        sideType: 'Equilateral',
    }
];

type TriangleTrackerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function TriangleTracker({ lesson, chapter }: TriangleTrackerProps) {
  const [problem, setProblem] = useState<Triangle | null>(null);
  const [classificationType, setClassificationType] = useState<'angle' | 'side' | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [userChoice, setUserChoice] = useState<string | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(TRIANGLES_DATA[Math.floor(Math.random() * TRIANGLES_DATA.length)]);
    setClassificationType(Math.random() > 0.5 ? 'angle' : 'side');
    setFeedback(null);
    setUserChoice(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelection = (choice: string) => {
    if (!problem || feedback) return;

    setUserChoice(choice);
    const correctChoice = classificationType === 'angle' ? problem.angleType : problem.sideType;
    const isCorrect = choice === correctChoice;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Classify the triangle by ${classificationType}.`,
        userAnswer: choice,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(15);
      setTimeout(startNewProblem, 2000);
    } else {
      setFeedback('incorrect');
      setTimeout(startNewProblem, 2500);
    }
  };

  if (!problem || !classificationType) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const options = classificationType === 'angle' 
    ? ['Acute', 'Right', 'Obtuse'] 
    : ['Scalene', 'Isosceles', 'Equilateral'];

  const correctChoice = classificationType === 'angle' ? problem.angleType : problem.sideType;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Triangle Tracker</h2>
        <p className="text-muted-foreground">Classify the star-fighter wing by its <span className="text-primary font-bold">{classificationType}s</span>.</p>
      </div>

      <Card className="w-64 h-64 bg-secondary/30 border-2 border-dashed border-primary/50 flex items-center justify-center p-4">
        <svg viewBox={problem.viewBox} className="w-full h-full overflow-visible">
            <polygon points={problem.points} className="stroke-cyan-400 stroke-2 fill-cyan-500/10" />
            {/* Side labels */}
            {problem.sideLabels.map((label, i) => (
                <text 
                    key={i} 
                    x={label.x} y={label.y} 
                    transform={`rotate(${label.rotate} ${label.x} ${label.y})`}
                    className="fill-white text-xs" textAnchor="middle">
                    {label.text}
                </text>
            ))}
            {/* Right angle indicator */}
            {problem.angleType === 'Right' && (
                <path d="M10,80 L20,80 L20,90" className="stroke-cyan-400 stroke-2 fill-none" />
            )}
        </svg>
      </Card>
      
      <div className="flex items-center gap-3">
        {options.map(opt => {
            const isSelected = userChoice === opt;
            const isCorrect = correctChoice === opt;
            
            return (
                <Button 
                    key={opt}
                    onClick={() => handleSelection(opt)}
                    disabled={!!feedback}
                    className={cn(
                        "w-32 h-16 text-lg",
                        isSelected && feedback === 'correct' && "bg-green-600",
                        isSelected && feedback === 'incorrect' && "bg-destructive animate-shake",
                        !isSelected && feedback === 'incorrect' && isCorrect && "bg-green-600/50 border-green-500 border-2"
                    )}
                >
                    {opt}
                </Button>
            );
        })}
      </div>

       <div className="h-10 mt-4 text-xl font-bold text-center">
        {feedback === 'correct' && 
            <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> Correct! It's a {userChoice} Triangle.</p>}
        {feedback === 'incorrect' && 
            <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X /> Incorrect! The correct classification is {correctChoice}.</p>}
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
