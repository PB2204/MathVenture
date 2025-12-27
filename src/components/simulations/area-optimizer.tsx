
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { RefreshCw, Maximize } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Rectangle = {
  id: number;
  width: number;
  height: number;
  area: number;
  perimeter: number;
};

type Problem = {
  rectA: Rectangle;
  rectB: Rectangle;
  correctChoice: number;
  questionType: 'area' | 'perimeter';
};

const generateProblem = (): Problem => {
  const questionType = Math.random() > 0.5 ? 'area' : 'perimeter';
  let w1, h1, w2, h2, area1, area2, perim1, perim2;

  do {
    w1 = Math.floor(Math.random() * 8) + 2;
    h1 = Math.floor(Math.random() * 8) + 2;
    w2 = Math.floor(Math.random() * 8) + 2;
    h2 = Math.floor(Math.random() * 8) + 2;
    area1 = w1 * h1;
    area2 = w2 * h2;
    perim1 = 2 * (w1 + h1);
    perim2 = 2 * (w2 + h2);
  } while (area1 === area2 || perim1 === perim2);

  const rectA = { id: 1, width: w1, height: h1, area: area1, perimeter: perim1 };
  const rectB = { id: 2, width: w2, height: h2, area: area2, perimeter: perim2 };
  
  let correctChoice: number;
  if (questionType === 'area') {
    correctChoice = rectA.area > rectB.area ? 1 : 2;
  } else {
    correctChoice = rectA.perimeter > rectB.perimeter ? 1 : 2;
  }

  return {
    rectA,
    rectB,
    correctChoice,
    questionType,
  };
};

const RectangleVisual = ({ 
    width, 
    height, 
    area,
    perimeter,
    isSelected, 
    isCorrect, 
    isIncorrect,
    showInfo,
    questionType,
    onClick 
}: { 
    width: number; 
    height: number; 
    area: number;
    perimeter: number;
    isSelected: boolean;
    isCorrect: boolean;
    isIncorrect: boolean;
    showInfo: boolean;
    questionType: 'area' | 'perimeter';
    onClick: () => void;
}) => (
  <Card 
    onClick={onClick}
    className={cn(
        "flex flex-col items-center gap-3 p-4 cursor-pointer transition-all border-2 w-48",
        "bg-secondary/30 border-primary/20 hover:border-primary",
        isSelected && isIncorrect && "bg-destructive/20 border-destructive animate-shake",
        isCorrect && "bg-green-950/50 border-green-500 shadow-[0_0_15px_#39FF14]"
    )}
  >
    <h3 className={cn("text-2xl font-bold", isCorrect ? "text-green-300" : "text-cyan-300")}>
      {width}m x {height}m
    </h3>
    <div
      className="bg-secondary/30 rounded-lg border border-primary/20 p-2"
      style={{
        width: `${width * 0.7}rem`,
        height: `${height * 0.7}rem`,
        maxWidth: '8rem',
        maxHeight: '8rem'
      }}
    />
    <div className={cn(
        "text-sm font-bold text-center transition-opacity duration-300 space-y-1", 
        showInfo ? 'opacity-100' : 'opacity-0'
    )}>
        <p className={cn("transition-colors", questionType === 'area' && isCorrect ? "text-green-400" : "text-white")}>Area: {area} m²</p>
        <p className={cn("transition-colors", questionType === 'perimeter' && isCorrect ? "text-green-400" : "text-white")}>Perimeter: {perimeter} m</p>
    </div>
  </Card>
);

type AreaOptimizerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function AreaOptimizer({ lesson, chapter }: AreaOptimizerProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setSelectedId(null);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSelection = (id: number) => {
      if (feedback || !problem) return;

      setSelectedId(id);
      const isCorrect = id === problem.correctChoice;

      addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Which has the largest ${problem.questionType}? A: ${problem.rectA.width}x${problem.rectA.height} or B: ${problem.rectB.width}x${problem.rectB.height}`,
        userAnswer: id === 1 ? 'A' : 'B',
        isCorrect,
      });
      
      if(isCorrect) {
          setFeedback('correct');
          addXp(15);
      } else {
          setFeedback('incorrect');
      }
  }

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { rectA, rectB, correctChoice, questionType } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Area & Perimeter Optimizer</h2>
        <p className="text-muted-foreground">Select the configuration with the largest <span className="text-primary font-bold">{questionType}</span>.</p>
      </div>

      <div className="flex items-start justify-center gap-8 w-full max-w-4xl min-h-[320px]">
          <RectangleVisual 
            {...rectA}
            isSelected={selectedId === rectA.id}
            isCorrect={feedback !== null && correctChoice === rectA.id}
            isIncorrect={selectedId === rectA.id && feedback === 'incorrect'}
            showInfo={!!feedback}
            questionType={questionType}
            onClick={() => handleSelection(rectA.id)}
          />
           <RectangleVisual 
            {...rectB}
            isSelected={selectedId === rectB.id}
            isCorrect={feedback !== null && correctChoice === rectB.id}
            isIncorrect={selectedId === rectB.id && feedback === 'incorrect'}
            showInfo={!!feedback}
            questionType={questionType}
            onClick={() => handleSelection(rectB.id)}
          />
      </div>

      <div className="h-16">
        {feedback === 'correct' && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center animate-fade-in-up">
            <p className="text-xl text-green-400">Correct! Maximum {questionType} selected.</p>
            <Button onClick={startNewProblem} variant="outline" className="mt-2">
              <RefreshCw className="mr-2" /> New Mission
            </Button>
          </div>
        )}
         {feedback === 'incorrect' && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center animate-fade-in-up">
            <p className="text-xl text-destructive">Incorrect. Check the {questionType} calculation.</p>
             <Button onClick={startNewProblem} variant="outline" className="mt-2">
              <RefreshCw className="mr-2" /> Try Again
            </Button>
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
