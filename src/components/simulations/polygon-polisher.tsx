
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Shield, ShieldOff, RefreshCw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Shape = {
  id: string;
  points: string;
  isPolygon: boolean;
  viewBox: string;
};

const SHAPES: Shape[] = [
  // Polygons
  { id: 'triangle', points: '50,10 90,90 10,90', isPolygon: true, viewBox: '0 0 100 100' },
  { id: 'square', points: '10,10 90,10 90,90 10,90', isPolygon: true, viewBox: '0 0 100 100' },
  { id: 'pentagon', points: '50,10 95,45 75,95 25,95 5,45', isPolygon: true, viewBox: '0 0 100 100' },
  { id: 'hexagon', points: '50,10 93,35 93,75 50,100 7,75 7,35', isPolygon: true, viewBox: '0 0 110 110' },
  { id: 'irregular-quad', points: '10,10 80,20 90,90 20,80', isPolygon: true, viewBox: '0 0 100 100' },

  // Non-Polygons
  { id: 'circle', points: '', isPolygon: false, viewBox: '0 0 100 100' }, // special case
  { id: 'open-shape', points: '10,10 90,10 90,90 20,90 20,40', isPolygon: false, viewBox: '0 0 100 100' },
  { id: 'curved-line', points: '', isPolygon: false, viewBox: '0 0 100 100' }, // special case
  { id: 'line', points: '10,50 90,50', isPolygon: false, viewBox: '0 0 100 100' },
  { id: 'star', points: '50,10 61,40 95,40 68,62 79,95 50,75 21,95 32,62 5,40 39,40', isPolygon: true, viewBox: '0 0 100 100'},
];

type PolygonPolisherProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function PolygonPolisher({ lesson, chapter }: PolygonPolisherProps) {
  const [problem, setProblem] = useState<Shape | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [userChoice, setUserChoice] = useState<'polygon' | 'not-polygon' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    setProblem(SHAPES[Math.floor(Math.random() * SHAPES.length)]);
    setFeedback(null);
    setUserChoice(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelection = (isPolygonGuess: boolean) => {
    if (!problem || feedback) return;

    setUserChoice(isPolygonGuess ? 'polygon' : 'not-polygon');
    const isCorrect = problem.isPolygon === isPolygonGuess;
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Is the shape ${problem.id} a polygon?`,
        userAnswer: isPolygonGuess ? 'Polygon' : 'Not Polygon',
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(10);
      setTimeout(startNewProblem, 1500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
          startNewProblem();
      }, 2000);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }
  
  const getCardClass = () => {
    if (!feedback) return "border-primary/50";
    if (feedback === 'correct') return "border-green-500 bg-green-950/50 shadow-[0_0_20px_#39FF14]";
    if (feedback === 'incorrect') return "border-destructive bg-red-950/50 animate-shake";
    return "border-primary/50";
  };
  
  const ShapeVisual = () => {
    if (problem.id === 'circle') {
        return <circle cx="50" cy="50" r="40" className="stroke-cyan-400 stroke-2 fill-none" />;
    }
    if (problem.id === 'curved-line') {
        return <path d="M10,80 Q 50,10 90,80" className="stroke-cyan-400 stroke-2 fill-none"/>
    }
    if (problem.id === 'line') {
         return <line x1="10" y1="50" x2="90" y2="50" className="stroke-cyan-400 stroke-2 fill-none"/>
    }
    return <polygon points={problem.points} className="stroke-cyan-400 stroke-2 fill-cyan-500/10" />;
  }


  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Polygon Polisher</h2>
        <p className="text-muted-foreground">Classify the data fragment to defragment the system.</p>
      </div>

      <Card className={cn("w-64 h-64 bg-secondary/30 border-2 border-dashed p-4 flex items-center justify-center transition-all", getCardClass())}>
        <svg viewBox={problem.viewBox} className="w-full h-full">
            <ShapeVisual />
        </svg>
      </Card>
      
      <div className="flex items-center gap-4">
         <Button onClick={() => handleSelection(true)} disabled={!!feedback} className="w-40 h-16 text-lg bg-green-700/50 border-2 border-green-500 hover:bg-green-600/50 text-white">
            <Shield className="mr-2"/> Polygon
         </Button>
         <Button onClick={() => handleSelection(false)} disabled={!!feedback} className="w-40 h-16 text-lg bg-red-700/50 border-2 border-red-500 hover:bg-red-600/50 text-white">
            <ShieldOff className="mr-2"/> Not Polygon
         </Button>
      </div>

       <div className="h-10 mt-4 text-xl font-bold text-center">
        {feedback === 'correct' && 
            <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> Correct! Fragment classified.</p>}
        {feedback === 'incorrect' && 
            <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X /> Classification Error! Re-routing fragment.</p>}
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
