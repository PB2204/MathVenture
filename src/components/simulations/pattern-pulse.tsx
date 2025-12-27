
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, Zap, X } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const SEQUENCE_LENGTH = 5;

type Problem = {
  rule: number;
  sequence: (number | null)[];
  answer: number[];
  options: number[];
};

const generateProblem = (): Problem => {
  const rule = Math.floor(Math.random() * 8) + 2; // 2 to 9
  const start = rule * (Math.floor(Math.random() * 3) + 1); // Start at 1st, 2nd, or 3rd multiple
  
  const fullSequence = Array.from({ length: SEQUENCE_LENGTH }, (_, i) => start + (i * rule));

  const missingIndexes = new Set<number>();
  while (missingIndexes.size < 2) {
    missingIndexes.add(Math.floor(Math.random() * SEQUENCE_LENGTH));
  }

  const sequence = fullSequence.map((num, i) => (missingIndexes.has(i) ? null : num));
  const answer = fullSequence;

  const options = new Set<number>([rule]);
  while(options.size < 3) {
    const randomOption = Math.floor(Math.random() * 8) + 2;
    options.add(randomOption);
  }

  return {
    rule,
    sequence,
    answer,
    options: Array.from(options).sort(() => Math.random() - 0.5),
  };
};

type PatternPulseProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function PatternPulse({ lesson, chapter }: PatternPulseProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [revealedSequence, setRevealedSequence] = useState<(number | null)[]>([]);
  const [selectedRule, setSelectedRule] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewProblem = useCallback(() => {
    const newProblem = generateProblem();
    setProblem(newProblem);
    setRevealedSequence(newProblem.sequence);
    setSelectedRule(null);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleRuleSelection = (rule: number) => {
    if (feedback || !problem) return;
    
    setSelectedRule(rule);
    const isCorrect = rule === problem.rule;

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Find the rule for the sequence: ${problem.sequence.map(s => s ?? '?').join(', ')}`,
        userAnswer: `+${rule}`,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      setRevealedSequence(problem.answer);
      addXp(20);
      setTimeout(startNewProblem, 2500);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
        setSelectedRule(null);
      }, 1500);
    }
  };

  if (!problem) {
    return <div className="text-muted-foreground">Loading...</div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Pattern Cipher</h2>
        <p className="text-muted-foreground">Tune the frequency to decrypt the data stream.</p>
      </div>

      {/* Data Stream */}
      <div className="flex items-center justify-center gap-2 md:gap-4">
        {revealedSequence.map((num, index) => (
          <Card 
            key={index}
            className={cn(
                "w-16 h-20 md:w-24 md:h-28 flex items-center justify-center bg-secondary/30 border-2 border-primary/20 transition-all duration-500",
                num !== null && problem.sequence[index] === null && "border-cyan-400 bg-cyan-950/50 animate-fade-in-down",
                feedback === 'correct' && "border-green-500 bg-green-950/50"
            )}
          >
            <span className="text-3xl md:text-5xl font-bold text-white">
              {num ?? '?'}
            </span>
          </Card>
        ))}
      </div>

      {/* Rule Selection */}
      <div className="flex flex-col items-center gap-4 w-full max-w-md">
        <p className="text-muted-foreground">Select Signal Frequency (Rule):</p>
        <div className="grid grid-cols-3 gap-3 w-full">
            {problem.options.map(option => {
                const isSelected = selectedRule === option;
                const isCorrect = problem.rule === option;
                
                return (
                    <Button
                        key={option}
                        onClick={() => handleRuleSelection(option)}
                        disabled={!!feedback}
                        className={cn(
                            "h-16 text-2xl font-bold transition-all",
                            isSelected && feedback === 'correct' && "bg-green-500 hover:bg-green-500 animate-pulse",
                            isSelected && feedback === 'incorrect' && "bg-destructive hover:bg-destructive animate-shake",
                            !isSelected && "bg-secondary/50 hover:bg-secondary/80 border-2 border-primary/30"
                        )}
                    >
                        {feedback && isSelected ? (isCorrect ? <Check size={32}/> : <X size={32} />) : `+${option}`}
                    </Button>
                )
            })}
        </div>
      </div>
      
      {feedback === 'correct' && (
        <div className="flex flex-col items-center gap-2 mt-4 text-center animate-fade-in-up">
            <Zap className="w-10 h-10 text-green-400 animate-ping"/>
            <p className="text-xl text-green-400 font-bold">Signal Synchronized!</p>
            <p className="text-muted-foreground">Loading next data stream...</p>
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
