
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { BrainCircuit, Check, RotateCcw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type CardData = {
  id: number;
  pairId: number;
  type: 'problem' | 'strategy';
  content: string;
};

type ProblemPair = {
  problem: string;
  strategy: string;
};

const generateProblems = (count: number): ProblemPair[] => {
  const pairs: ProblemPair[] = [];
  const usedProblems = new Set<string>();

  while (pairs.length < count) {
    const operation = Math.random() > 0.5 ? '+' : '-';
    let pair: ProblemPair | null = null;

    if (operation === '+') {
      const num1 = Math.floor(Math.random() * 50) + 25; // 25-74
      const num2 = Math.floor(Math.random() * 50) + 25;
      const compensation = Math.floor(Math.random() * 5) + 1; // 1-5
      if (Math.random() > 0.5) {
        pair = {
          problem: `${num1 - compensation} + ${num2 + compensation}`,
          strategy: `${num1} + ${num2}`,
        };
      } else {
        pair = {
          problem: `${num1 + compensation} + ${num2 - compensation}`,
          strategy: `${num1} + ${num2}`,
        };
      }
    } else { // Subtraction (constant difference)
      const num1 = Math.floor(Math.random() * 50) + 50; // 50-99
      const num2 = Math.floor(Math.random() * 40) + 10; // 10-49
      const compensation = Math.floor(Math.random() * 5) + 1;
       if (Math.random() > 0.5) {
        pair = {
            problem: `${num1} - ${num2}`,
            strategy: `${num1 + compensation} - ${num2 + compensation}`
        }
       } else {
        pair = {
            problem: `${num1} - ${num2}`,
            strategy: `${num1 - compensation} - ${num2 - compensation}`
        }
       }
    }
    
    if (pair && !usedProblems.has(pair.problem)) {
        pairs.push(pair);
        usedProblems.add(pair.problem);
    }
  }

  return pairs;
};

const createGameBoard = (pairs: ProblemPair[]): CardData[] => {
    const cards: CardData[] = [];
    pairs.forEach((pair, index) => {
        cards.push({ id: index * 2, pairId: index, type: 'problem', content: pair.problem });
        cards.push({ id: index * 2 + 1, pairId: index, type: 'strategy', content: pair.strategy });
    });
    return cards.sort(() => Math.random() - 0.5);
};

const GRID_SIZE = 6; // 6 pairs for a 12-card grid

type MentalMathMatrixProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function MentalMathMatrix({ lesson, chapter }: MentalMathMatrixProps) {
  const [cards, setCards] = useState<CardData[]>([]);
  const [flippedIndices, setFlippedIndices] = useState<number[]>([]);
  const [solvedPairIds, setSolvedPairIds] = useState<number[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const { addXp, addLog } = useGamification();

  const isGameWon = useMemo(() => solvedPairIds.length === GRID_SIZE, [solvedPairIds]);

  const initializeGame = () => {
    const problems = generateProblems(GRID_SIZE);
    setCards(createGameBoard(problems));
    setFlippedIndices([]);
    setSolvedPairIds([]);
    setIsChecking(false);
  };
  
  useEffect(() => {
    initializeGame();
  }, []);

  const handleCardClick = (index: number) => {
    if (isChecking || flippedIndices.length >= 2 || flippedIndices.includes(index) || solvedPairIds.includes(cards[index].pairId)) {
      return;
    }

    const newFlippedIndices = [...flippedIndices, index];
    setFlippedIndices(newFlippedIndices);

    if (newFlippedIndices.length === 2) {
      setIsChecking(true);
      const [firstCard, secondCard] = [cards[newFlippedIndices[0]], cards[newFlippedIndices[1]]];
      const isCorrect = firstCard.pairId === secondCard.pairId;
      
      addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Match the problem to its strategy. Problem: ${firstCard.type === 'problem' ? firstCard.content : secondCard.content}`,
        userAnswer: `Strategy: ${firstCard.type === 'strategy' ? firstCard.content : secondCard.content}`,
        isCorrect,
      });
      
      if (isCorrect) {
        setTimeout(() => {
          setSolvedPairIds(prev => [...prev, firstCard.pairId]);
          setFlippedIndices([]);
          setIsChecking(false);
          addXp(25);
        }, 1000);
      } else {
        setTimeout(() => {
          setFlippedIndices([]);
          setIsChecking(false);
        }, 1500);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Mental Math Matrix</h2>
        <p className="text-muted-foreground">Match the problem to its mental math shortcut.</p>
      </div>

      <div className="grid grid-cols-4 gap-3 md:gap-4">
        {cards.map((card, index) => {
          const isFlipped = flippedIndices.includes(index);
          const isSolved = solvedPairIds.includes(card.pairId);
          const isMismatched = flippedIndices.length === 2 && isFlipped && !solvedPairIds.includes(card.pairId) && cards[flippedIndices[0]].pairId !== cards[flippedIndices[1]].pairId;

          return (
            <div key={card.id} className="w-24 h-32 md:w-32 md:h-40 [perspective:1000px]">
              <Card
                onClick={() => handleCardClick(index)}
                className={cn(
                  "relative w-full h-full cursor-pointer transition-transform duration-700",
                  "bg-secondary/50 border-2 border-primary/50",
                  (isFlipped || isSolved) ? "[transform:rotateY(180deg)]" : "",
                  isSolved && "border-green-500 shadow-[0_0_15px_rgba(57,255,20,0.5)]",
                  isMismatched && "border-destructive animate-shake",
                )}
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Back of Card */}
                <CardContent className="absolute w-full h-full flex items-center justify-center p-2 [backface-visibility:hidden]">
                   <BrainCircuit className="w-1/2 h-1/2 text-primary/70 animate-pulse" />
                </CardContent>
                {/* Front of Card */}
                <CardContent 
                  className={cn(
                    "absolute w-full h-full flex items-center justify-center p-2 [backface-visibility:hidden] [transform:rotateY(180deg)]",
                    isSolved ? "bg-green-950/50" : "bg-secondary/80"
                  )}
                >
                  <p className="text-lg md:text-2xl font-bold text-center text-white">{card.content}</p>
                </CardContent>
              </Card>
            </div>
          );
        })}
      </div>

      {isGameWon && (
         <div className="flex flex-col items-center gap-4 mt-4 animate-fade-in-down">
            <p className="text-2xl text-green-400 font-bold flex items-center gap-2"><Check /> System Synced!</p>
            <Button onClick={initializeGame}>
                <RotateCcw className="mr-2"/>
                New Matrix
            </Button>
         </div> 
      )}
       <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0) rotateY(180deg); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px) rotateY(180deg); }
          20%, 40%, 60%, 80% { transform: translateX(5px) rotateY(180deg); }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
