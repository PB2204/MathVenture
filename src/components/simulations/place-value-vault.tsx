'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { useTypewriter } from '@/hooks/use-typewriter';
import { ShieldCheck, ShieldAlert, Delete, KeyRound } from 'lucide-react';

type Problem = {
  text: string;
  answer: number;
};

const wordProblems: Problem[] = [
  { text: 'The main reactor has 750 power units. The Array Builder simulation uses 125 units. How many units remain?', answer: 625 },
  { text: 'Squad Alpha collects 245 data chips. Squad Beta collects 312. How many chips do they have in total?', answer: 557 },
  { text: 'A cargo ship starts with 900 resource crates. It delivers 250 to Sector 5 and 150 to Sector 7. How many crates are left?', answer: 500 },
  { text: 'Your XP is 480. You complete a mission and earn 75 XP. What is your new XP total?', answer: 555 },
  { text: 'The ship\'s shields are at 820 health. An asteroid hits, causing 240 damage. What is the shield health now?', answer: 580 },
  { text: 'A data packet is 640 kb. The next packet is 280 kb. What is the combined size of both packets?', answer: 920 },
];

export default function PlaceValueVault() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [key, setKey] = useState(0);
  const [currentInput, setCurrentInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp } = useGamification();

  const displayedText = useTypewriter(problem?.text || '', 30);

  const startNewProblem = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * wordProblems.length);
    setProblem(wordProblems[randomIndex]);
    setCurrentInput('');
    setFeedback(null);
    setKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleKeyPress = (key: string) => {
    if (feedback) return;
    if (key === 'del') {
      setCurrentInput(prev => prev.slice(0, -1));
    } else if (currentInput.length < 4) {
      setCurrentInput(prev => prev + key);
    }
  };

  const handleSubmit = () => {
    if (!problem || !currentInput) return;
    
    const isCorrect = parseInt(currentInput, 10) === problem.answer;
    
    setFeedback(isCorrect ? 'correct' : 'incorrect');
    
    if(isCorrect) {
        addXp(30);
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
  
  if (!problem) return <div>Loading...</div>;

  const getVaultStatusIcon = () => {
    if (feedback === 'correct') {
        return <ShieldCheck className="w-12 h-12 text-green-400 animate-pulse" />;
    }
    if (feedback === 'incorrect') {
        return <ShieldAlert className="w-12 h-12 text-destructive animate-shake" />;
    }
    return <KeyRound className="w-12 h-12 text-primary" />;
  };

  return (
    <div key={key} className="flex flex-col items-center justify-center gap-8 p-4 h-full animate-fade-in-up font-code">
      <h2 className="text-xl font-bold text-primary tracking-widest uppercase text-center">Place Value Vault</h2>
      
      <Card className="w-full max-w-2xl bg-secondary/30 border border-primary/20 p-4 min-h-[80px]">
        <p className="text-center text-lg text-cyan-300">{displayedText}</p>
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
              disabled={!!feedback}
            >
              {num}
            </Button>
          ))}
          <Button
            onClick={() => handleKeyPress('del')}
            className="w-20 h-20 text-2xl bg-destructive/50 hover:bg-destructive/80 border-2 border-destructive/50"
            disabled={!!feedback}
          >
            <Delete />
          </Button>
          <Button
            onClick={() => handleKeyPress('0')}
            className="w-20 h-20 text-3xl font-bold bg-secondary/50 hover:bg-secondary border-2 border-primary/30"
            disabled={!!feedback}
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
            disabled={!!feedback}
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
