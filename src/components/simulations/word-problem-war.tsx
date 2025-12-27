
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { useTypewriter } from '@/hooks/use-typewriter';
import { ShieldCheck, ShieldAlert, Delete, KeyRound, Loader, ShieldQuestion } from 'lucide-react';
import { generateTwoStepWordProblem } from '@/ai/flows/generate-two-step-word-problem';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  text: string;
  answer: number;
};

const generateFallbackProblem = (): Problem => {
    const multFactor1 = Math.floor(Math.random() * 20) + 5; // 5-24
    const multFactor2 = Math.floor(Math.random() * 20) + 5; // 5-24
    const addend = Math.floor(Math.random() * 500) + 100; // 100-599

    if (Math.random() > 0.5) { // Addition
        const answer = multFactor1 * multFactor2 + addend;
        return {
            text: `A fleet has ${multFactor1} ships. Each ship has ${multFactor2} shield cells. If a supply craft delivers ${addend} more cells, what is the total number of cells?`,
            answer,
        };
    } else { // Subtraction
        const product = multFactor1 * multFactor2;
        const subtrahend = Math.floor(Math.random() * (product - 100)) + 50;
        const answer = product - subtrahend;
        return {
            text: `A station starts with ${multFactor1} crates, each containing ${multFactor2} power cores. If ${subtrahend} cores are used for repairs, how many are left?`,
            answer,
        };
    }
};

type WordProblemWarProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function WordProblemWar({ lesson, chapter }: WordProblemWarProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [key, setKey] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();

  const displayedText = useTypewriter(problem?.text || '', 30);

  const startNewProblem = useCallback(async () => {
    setIsLoading(true);
    setProblem(null);
    setCurrentInput('');
    setFeedback(null);
    setKey(prev => prev + 1);

    try {
      const result = await generateTwoStepWordProblem();
      setProblem({ text: result.problem, answer: result.answer });
    } catch (error) {
      console.error('Failed to generate AI word problem, using fallback:', error);
      setProblem(generateFallbackProblem());
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleKeyPress = (key: string) => {
    if (feedback) return;
    if (key === 'del') {
      setCurrentInput(prev => prev.slice(0, -1));
    } else if (currentInput.length < 5) {
      setCurrentInput(prev => prev + key);
    }
  };

  const handleSubmit = () => {
    if (!problem || !currentInput) return;
    
    const isCorrect = parseInt(currentInput, 10) === problem.answer;
    
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: problem.text,
        userAnswer: currentInput,
        isCorrect,
    });
    
    if(isCorrect) {
        addXp(40); // Higher XP for two-step problems
    }

    setTimeout(() => {
      if (isCorrect) {
        startNewProblem();
      } else {
        setFeedback(null);
        setCurrentInput('');
      }
    }, isCorrect ? 2500 : 1000);
  };
  
  const getVaultStatusIcon = () => {
    if (feedback === 'correct') {
        return <ShieldCheck className="w-12 h-12 text-green-400 animate-pulse" />;
    }
    if (feedback === 'incorrect') {
        return <ShieldAlert className="w-12 h-12 text-destructive animate-shake" />;
    }
    if (isLoading) {
      return <Loader className="w-12 h-12 text-primary animate-spin" />;
    }
    return <ShieldQuestion className="w-12 h-12 text-primary" />;
  };

  return (
    <div key={key} className="flex flex-col items-center justify-center gap-8 p-4 h-full animate-fade-in-up font-code">
      <h2 className="text-xl font-bold text-primary tracking-widest uppercase text-center">Word Problem War</h2>
      
      <Card className="w-full max-w-2xl bg-secondary/30 border border-primary/20 p-4 min-h-[80px] flex items-center justify-center">
        {isLoading ? (
          <div className="flex items-center gap-2 text-cyan-400">
            <Loader className="animate-spin" />
            <span>Receiving new tactical mission...</span>
          </div>
        ) : (
          <p className="text-center text-lg text-cyan-300">{displayedText}</p>
        )}
      </Card>

      <div className="flex flex-col md:flex-row items-center gap-6">
        <div className="flex flex-col items-center gap-4">
            <div className="w-64 h-20 bg-black/50 border-2 border-primary/50 rounded-lg flex items-center justify-end px-4">
                <span className="text-5xl text-white tracking-widest">{currentInput || '_'}</span>
            </div>
            {getVaultStatusIcon()}
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
            <Button
              key={num}
              onClick={() => handleKeyPress(String(num))}
              className="w-20 h-20 text-3xl font-bold bg-secondary/50 hover:bg-secondary border-2 border-primary/30"
              disabled={!!feedback || isLoading}
            >
              {num}
            </Button>
          ))}
          <Button
            onClick={() => handleKeyPress('del')}
            className="w-20 h-20 text-2xl bg-destructive/50 hover:bg-destructive/80 border-2 border-destructive/50"
            disabled={!!feedback || isLoading}
          >
            <Delete />
          </Button>
          <Button
            onClick={() => handleKeyPress('0')}
            className="w-20 h-20 text-3xl font-bold bg-secondary/50 hover:bg-secondary border-2 border-primary/30"
            disabled={!!feedback || isLoading}
          >
            0
          </Button>
          <Button
            onClick={handleSubmit}
            className={cn(
                "w-20 h-20 text-2xl bg-green-500/50 hover:bg-green-500/80 border-2 border-green-500/50 transition-all",
                feedback === 'correct' && 'animate-xp-pulse',
                feedback === 'incorrect' && 'animate-shake'
            )}
            disabled={!!feedback || isLoading || !currentInput}
          >
            Go
          </Button>
        </div>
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
