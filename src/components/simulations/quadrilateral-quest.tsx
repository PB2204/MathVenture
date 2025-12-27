
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, RefreshCw, Scan, Dna } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type ShapeName = 'Square' | 'Rectangle' | 'Rhombus' | 'Trapezoid';

type ShapeDefinition = {
  name: ShapeName;
  traits: string[];
  points: string;
  viewBox: string;
};

const SHAPES_DATA: ShapeDefinition[] = [
  {
    name: 'Square',
    traits: ['4 equal sides', '4 right angles', '2 pairs of parallel sides'],
    points: '20,20 80,20 80,80 20,80',
    viewBox: '0 0 100 100',
  },
  {
    name: 'Rectangle',
    traits: ['Opposite sides are equal', '4 right angles', '2 pairs of parallel sides'],
    points: '10,25 90,25 90,75 10,75',
    viewBox: '0 0 100 100',
  },
  {
    name: 'Rhombus',
    traits: ['4 equal sides', 'Opposite angles are equal', '2 pairs of parallel sides'],
    points: '50,10 90,50 50,90 10,50',
    viewBox: '0 0 100 100',
  },
  {
    name: 'Trapezoid',
    traits: ['Exactly 1 pair of parallel sides'],
    points: '20,20 80,20 90,80 10,80',
    viewBox: '0 0 100 100',
  },
];

const shuffleArray = <T,>(array: T[]): T[] => {
    return array.map(value => ({ value, sort: Math.random() }))
        .sort((a, b) => a.sort - b.sort)
        .map(({ value }) => value);
}

type QuadrilateralQuestProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function QuadrilateralQuest({ lesson, chapter }: QuadrilateralQuestProps) {
  const [problem, setProblem] = useState<ShapeDefinition | null>(null);
  const [revealedTraits, setRevealedTraits] = useState<string[]>([]);
  const [options, setOptions] = useState<ShapeName[]>([]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [userChoice, setUserChoice] = useState<ShapeName | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    const newProblem = SHAPES_DATA[Math.floor(Math.random() * SHAPES_DATA.length)];
    setProblem(newProblem);
    
    const otherOptions = SHAPES_DATA.filter(s => s.name !== newProblem.name).map(s => s.name);
    const shuffledOptions = shuffleArray(otherOptions).slice(0, 2);
    setOptions(shuffleArray([...shuffledOptions, newProblem.name]));

    setRevealedTraits([]);
    setFeedback(null);
    setUserChoice(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleScan = () => {
    if (!problem || revealedTraits.length >= problem.traits.length) return;
    setRevealedTraits(prev => [...prev, problem.traits[prev.length]]);
  };

  const handleIdentify = (choice: ShapeName) => {
    if (!problem || feedback) return;

    setUserChoice(choice);
    const isCorrect = choice === problem.name;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Identify shape with traits: ${revealedTraits.join(', ')}`,
        userAnswer: choice,
        isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      setRevealedTraits(problem.traits); // Reveal all traits on correct answer
      addXp(20);
      setTimeout(startNewProblem, 2500);
    } else {
      setFeedback('incorrect');
      setTimeout(startNewProblem, 2500);
    }
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-center">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Quadrilateral Quest</h2>
        <p className="text-muted-foreground">Scan the mystery shape's DNA to identify it.</p>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-8 w-full max-w-4xl">
        {/* Shape Display */}
        <div className="flex-1 flex items-center justify-center">
          <Card className="w-64 h-64 bg-secondary/20 border-2 border-dashed border-primary/50 flex items-center justify-center relative">
            {feedback === 'correct' ? (
                <svg viewBox={problem.viewBox} className="w-full h-full p-4 animate-fade-in-up">
                    <polygon points={problem.points} className="stroke-green-400 stroke-2 fill-green-500/10 shadow-[0_0_15px_#39FF14]" />
                </svg>
            ) : (
                <div className="w-full h-full bg-black/30 flex items-center justify-center">
                    <Dna className="w-24 h-24 text-primary/50 animate-pulse"/>
                </div>
            )}
            {feedback === 'incorrect' && <div className="absolute inset-0 bg-destructive/50 animate-shake" />}
          </Card>
        </div>

        {/* Controls and Traits */}
        <div className="flex-1 space-y-4">
          <Button onClick={handleScan} disabled={!problem || revealedTraits.length >= problem.traits.length || !!feedback} className="w-full">
            <Scan className="mr-2"/> Scan for Trait
          </Button>
          <Card className="min-h-[150px] bg-secondary/30 p-4">
             <CardContent className="p-0 space-y-2">
                <h3 className="font-bold text-cyan-400">Scanned Traits:</h3>
                {revealedTraits.length > 0 ? (
                    <ul className="list-disc list-inside text-white space-y-1">
                        {revealedTraits.map((trait, i) => (
                           <li key={i} className="animate-fade-in-up" style={{animationDelay: `${i*100}ms`}}>{trait}</li>
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted-foreground">No traits scanned yet.</p>
                )}
             </CardContent>
          </Card>

          <div className="grid grid-cols-2 gap-2">
            {options.map(opt => {
                const isSelected = userChoice === opt;
                const isCorrectAnswer = problem.name === opt;

                return (
                    <Button 
                        key={opt}
                        onClick={() => handleIdentify(opt)}
                        disabled={revealedTraits.length === 0 || !!feedback}
                        className={cn(
                            "h-16 text-lg",
                            isSelected && feedback === 'correct' && "bg-green-600 hover:bg-green-600",
                            isSelected && feedback === 'incorrect' && "bg-destructive hover:bg-destructive",
                            !isSelected && feedback === 'incorrect' && isCorrectAnswer && "bg-green-600/50 border-green-500 border-2"
                        )}
                    >
                        {opt}
                    </Button>
                )
            })}
          </div>
        </div>
      </div>
      
       <div className="h-10 mt-4 text-xl font-bold text-center">
        {feedback === 'correct' && 
            <p className="text-green-400 flex items-center gap-2 animate-fade-in-up"><Check /> Identity Confirmed: {problem.name}</p>}
        {feedback === 'incorrect' && 
            <p className="text-destructive flex items-center gap-2 animate-fade-in-up"><X /> Identity Mismatch. Re-evaluating data...</p>}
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
