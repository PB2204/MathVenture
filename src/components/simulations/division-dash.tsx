
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, X, Loader, RefreshCw, Divide, Zap, Rocket } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const DIVISORS = [3, 4, 6, 7, 8, 9];
const RACE_LENGTH = 100;

type Problem = {
  dividend: number;
  divisor: number;
  answer: number;
};

const generateProblem = (): Problem => {
  const divisor = DIVISORS[Math.floor(Math.random() * DIVISORS.length)];
  const answer = Math.floor(Math.random() * 8) + 2; // 2-9
  const dividend = divisor * answer;
  return { dividend, divisor, answer };
};

const PlayerIcon = () => <Rocket className="w-10 h-10 text-cyan-400 transform -rotate-90" style={{filter: 'drop-shadow(0 0 8px #00FFFF)'}} />;
const OpponentIcon = () => <div className="w-8 h-8 bg-red-600 rounded-full shadow-[0_0_12px_#ff0000] animate-pulse" />;

type DivisionDashProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function DivisionDash({ lesson, chapter }: DivisionDashProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());
  const [gameState, setGameState] = useState<'countdown' | 'racing' | 'finished'>('countdown');

  const [playerPosition, setPlayerPosition] = useState(0);
  const [opponentPosition, setOpponentPosition] = useState(0);

  const [streak, setStreak] = useState(0);
  const [streakTimer, setStreakTimer] = useState<NodeJS.Timeout | null>(null);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setUserInput('');
    setFeedback(null);
    setKey(Date.now());
  }, []);

  const resetRace = useCallback(() => {
    setPlayerPosition(0);
    setOpponentPosition(0);
    setStreak(0);
    if(streakTimer) clearTimeout(streakTimer);
    setStreakTimer(null);
    startNewProblem();
    setGameState('countdown');
  }, [startNewProblem, streakTimer]);

  useEffect(() => {
    resetRace();
  }, []);


  useEffect(() => {
    if (gameState === 'racing') {
      const gameLoop = setInterval(() => {
        setOpponentPosition(prev => Math.min(RACE_LENGTH, prev + 0.5)); // Opponent's steady pace
      }, 100);

      return () => clearInterval(gameLoop);
    }
  }, [gameState]);
  
  useEffect(() => {
    if (playerPosition >= RACE_LENGTH || opponentPosition >= RACE_LENGTH) {
        setGameState('finished');
    }
  }, [playerPosition, opponentPosition]);

  const handleAnswerSubmit = () => {
    if (!problem || feedback || gameState !== 'racing') return;

    const isCorrect = parseInt(userInput) === problem.answer;
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Solve ${problem.dividend} ÷ ${problem.divisor}`,
        userAnswer: userInput,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(5 + streak * 2);
      setPlayerPosition(prev => Math.min(RACE_LENGTH, prev + 10)); // Nitro Boost
      
      if(streakTimer) clearTimeout(streakTimer);
      setStreak(prev => prev + 1);
      const newStreakTimer = setTimeout(() => setStreak(0), 10000); // Reset streak after 10s
      setStreakTimer(newStreakTimer);
      
      if (streak + 1 >= 5) { // Hyperspace
        setPlayerPosition(prev => Math.min(RACE_LENGTH, prev + 15)); // Extra boost
        setOpponentPosition(prev => Math.max(0, prev - 5)); // Slow opponent
        setStreak(0); // Reset streak after hyperspace
        if(streakTimer) clearTimeout(streakTimer);
        setStreakTimer(null);
      }

      setTimeout(startNewProblem, 400);
    } else {
      setFeedback('incorrect');
      setPlayerPosition(prev => Math.max(0, prev - 5)); // Bounce back
      if(streakTimer) clearTimeout(streakTimer);
      setStreak(0);
      setTimeout(() => {
        setUserInput('');
        setFeedback(null);
      }, 800);
    }
  };

  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }
  
  const winner = playerPosition >= RACE_LENGTH ? 'Player' : opponentPosition >= RACE_LENGTH ? 'Opponent' : null;

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code h-full justify-between">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Division Dash</h2>
        <p className="text-muted-foreground">Answer division facts to boost your Cyber-Bike!</p>
      </div>

      <div className="w-full max-w-2xl space-y-2">
        {/* Race Track */}
        <div className="relative h-24 w-full bg-secondary/20 rounded-lg p-2 border border-primary/20">
             {/* Track Lines */}
            <div className="h-0.5 bg-primary/20 w-full absolute top-1/2 -translate-y-1/2" />
            <div className="h-0.5 bg-primary/20 w-full absolute top-1/4 -translate-y-1/2" />
            <div className="h-0.5 bg-primary/20 w-full absolute top-3/4 -translate-y-1/2" />

             {/* Player */}
             <div className="absolute top-1/4 -translate-y-1/2 transition-all duration-300" style={{ left: `calc(${playerPosition}% - 20px)` }}>
                <PlayerIcon />
             </div>
             {streak >= 5 && <div className="absolute top-1/4 -translate-y-1/2 w-full h-10 bg-gradient-to-r from-cyan-500/0 via-cyan-500/50 to-cyan-500/0 animate-pulse" />}


             {/* Opponent */}
             <div className="absolute top-3/4 -translate-y-1/2 transition-all duration-300" style={{ left: `calc(${opponentPosition}% - 16px)` }}>
                 <OpponentIcon />
             </div>
        </div>
        <div className="text-yellow-400 font-bold flex items-center justify-center gap-2">
            <Zap className={cn("transition-colors", streak > 0 ? "text-yellow-400" : "text-muted-foreground")} />
            Streak: {streak}
        </div>
      </div>
      
      {gameState === 'countdown' && (
         <div className="text-center">
            <p className="text-6xl font-black text-primary animate-pulse">Ready?</p>
            <Button onClick={() => setGameState('racing')} size="lg" className="mt-4">Start Race</Button>
         </div>
      )}

      {gameState === 'racing' && (
        <div key={key} className="flex flex-col items-center gap-4 animate-fade-in-up">
            <Card className="bg-secondary/30 border border-primary/20 p-6">
                <p className="text-5xl md:text-6xl font-bold text-white tracking-wider flex items-center justify-center gap-3">
                    {problem.dividend} <Divide className="h-10 w-10 text-primary"/> {problem.divisor}
                </p>
            </Card>
            <div className="flex items-center gap-3">
                <Input 
                    type="number"
                    value={userInput}
                    onChange={e => setUserInput(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && handleAnswerSubmit()}
                    placeholder="="
                    className={cn(
                        "w-40 h-20 text-4xl text-center bg-secondary/50 border-2 border-primary/40",
                        feedback === 'incorrect' && "border-destructive animate-shake"
                    )}
                    disabled={!!feedback}
                    autoFocus
                />
                <Button onClick={handleAnswerSubmit} disabled={!userInput || !!feedback} className="h-20 w-20">
                    <Zap className={cn("w-10 h-10", !!feedback && "hidden")}/>
                    {feedback === 'correct' && <Check className="w-10 h-10 text-white"/>}
                </Button>
            </div>
        </div>
      )}

      {gameState === 'finished' && (
        <div className="text-center animate-fade-in-up">
            <p className="text-5xl font-black" style={{color: winner === 'Player' ? '#39FF14' : '#FF0000'}}>
                {winner === 'Player' ? "You Win!" : "Glitch Rider Wins!"}
            </p>
            <Button onClick={resetRace} size="lg" className="mt-4">Race Again</Button>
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
