
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { RefreshCw, X, Link, Check, Loader, Equal } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

type Problem = {
  f1: number;
  f2: number;
  f3: number;
  product: number;
};

const generateProblem = (): Problem => {
  const f1 = Math.floor(Math.random() * 5) + 2; // 2-6
  const f2 = Math.floor(Math.random() * 5) + 2; // 2-6
  const f3 = Math.floor(Math.random() * 5) + 2; // 2-6
  return { f1, f2, f3, product: f1 * f2 * f3 };
};

const EquationStep = ({
  part,
  value,
  onChange,
  isCorrect,
  isDisabled,
  showFeedback,
}: {
  part: string;
  value: string;
  onChange: (v: string) => void;
  isCorrect: boolean;
  isDisabled: boolean;
  showFeedback: boolean;
}) => (
  <div className="flex items-center justify-center gap-2">
    <span className="w-40 text-right text-lg text-muted-foreground">{part} =</span>
    <Input
      type="number"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={cn(
        'w-24 h-12 text-2xl text-center bg-secondary/50',
        showFeedback && isCorrect && 'border-green-500',
        showFeedback && !isCorrect && 'border-destructive animate-shake'
      )}
      disabled={isDisabled}
    />
    {showFeedback && isCorrect && <Check className="w-6 h-6 text-green-400" />}
  </div>
);

type AssociativeLinkProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function AssociativeLink({ lesson, chapter }: AssociativeLinkProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();

  const [part1Input, setPart1Input] = useState('');
  const [total1Input, setTotal1Input] = useState('');
  const [part2Input, setPart2Input] = useState('');
  const [total2Input, setTotal2Input] = useState('');
  
  const [showFeedback, setShowFeedback] = useState(false);
  const [isComplete, setIsComplete] = useState(false);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setPart1Input('');
    setTotal1Input('');
    setPart2Input('');
    setTotal2Input('');
    setShowFeedback(false);
    setIsComplete(false);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const correctAnswers = useMemo(() => {
    if (!problem) return null;
    return {
      part1: problem.f1 * problem.f2,
      total1: problem.product,
      part2: problem.f2 * problem.f3,
      total2: problem.product,
    };
  }, [problem]);

  const checks = useMemo(() => {
    if (!correctAnswers) return { part1: false, total1: false, part2: false, total2: false };
    return {
      part1: parseInt(part1Input) === correctAnswers.part1,
      total1: parseInt(total1Input) === correctAnswers.total1,
      part2: parseInt(part2Input) === correctAnswers.part2,
      total2: parseInt(total2Input) === correctAnswers.total2,
    };
  }, [part1Input, total1Input, part2Input, total2Input, correctAnswers]);

  const allFieldsFilled = useMemo(() => {
    return part1Input && total1Input && part2Input && total2Input;
  }, [part1Input, total1Input, part2Input, total2Input]);

  const handleVerify = () => {
    if (!problem) return;
    setShowFeedback(true);
    const allCorrect = Object.values(checks).every(Boolean);

    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Solve (${problem.f1}x${problem.f2})x${problem.f3} and ${problem.f1}x(${problem.f2}x${problem.f3})`,
        userAnswer: `(${part1Input})x${problem.f3}=${total1Input}, ${problem.f1}x(${part2Input})=${total2Input}`,
        isCorrect: allCorrect,
    });

    if (allCorrect) {
      addXp(30);
      setIsComplete(true);
      setTimeout(() => {
        startNewProblem();
      }, 2500);
    } else {
      setTimeout(() => {
        setShowFeedback(false);
      }, 2000);
    }
  };

  if (!problem || !correctAnswers) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  const { f1, f2, f3 } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">The Associative Link</h2>
        <p className="text-muted-foreground">Rewire the energy chains and prove the output is stable.</p>
      </div>
      
      <div className="flex flex-col md:flex-row items-center justify-center gap-4 w-full max-w-5xl text-center">
        <span className="text-2xl md:text-3xl font-bold text-cyan-400">({f1} <X size={20} className="inline"/> {f2}) <X size={20} className="inline"/> {f3}</span>
        <Equal className="w-8 h-8 text-primary" />
        <span className="text-2xl md:text-3xl font-bold text-red-400">{f1} <X size={20} className="inline"/> ({f2} <X size={20} className="inline"/> {f3})</span>
      </div>

      <div className="flex flex-col md:flex-row items-start justify-center gap-8 w-full max-w-5xl">
        {/* First Configuration */}
        <Card className={cn('flex-1 w-full p-4 space-y-4 bg-secondary/20 border-cyan-500/30 transition-all', isComplete && 'opacity-50')}>
          <EquationStep
            part={`(${f1} x ${f2})`}
            value={part1Input}
            onChange={setPart1Input}
            isCorrect={checks.part1}
            isDisabled={isComplete}
            showFeedback={showFeedback}
          />
          <EquationStep
            part={`(${correctAnswers.part1}) x ${f3}`}
            value={total1Input}
            onChange={setTotal1Input}
            isCorrect={checks.total1}
            isDisabled={isComplete}
            showFeedback={showFeedback}
          />
        </Card>

        {/* Second Configuration */}
        <Card className={cn('flex-1 w-full p-4 space-y-4 bg-secondary/20 border-red-500/30 transition-all', isComplete && 'opacity-50')}>
          <EquationStep
            part={`(${f2} x ${f3})`}
            value={part2Input}
            onChange={setPart2Input}
            isCorrect={checks.part2}
            isDisabled={isComplete}
            showFeedback={showFeedback}
          />
          <EquationStep
            part={`${f1} x (${correctAnswers.part2})`}
            value={total2Input}
            onChange={setTotal2Input}
            isCorrect={checks.total2}
            isDisabled={isComplete}
            showFeedback={showFeedback}
          />
        </Card>
      </div>

      <div className="h-24 flex items-center justify-center">
        {!isComplete && allFieldsFilled && (
            <Button onClick={handleVerify} className="animate-xp-pulse">Verify Link</Button>
        )}
        
        {isComplete && (
          <div className="flex flex-col items-center gap-4 text-center animate-fade-in-up">
            <Link className="w-16 h-16 text-green-400 animate-ping absolute opacity-75" />
            <Link className="w-16 h-16 text-green-400" />
            <p className="text-2xl text-green-400 font-bold">System Linked! Output is stable at {problem.product}.</p>
            <p className="text-muted-foreground">Generating new chain...</p>
          </div>
        )}

        {showFeedback && !isComplete && (
            <p className="text-destructive animate-shake">Recalibrating... One or more links are unstable.</p>
        )}
      </div>

      <style jsx>{`
        @keyframes shake {
          0%,
          100% {
            transform: translateX(0);
          }
          10%,
          30%,
          50%,
          70%,
          90% {
            transform: translateX(-8px);
          }
          20%,
          40%,
          60%,
          80% {
            transform: translateX(8px);
          }
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out;
        }
      `}</style>
    </div>
  );
}
