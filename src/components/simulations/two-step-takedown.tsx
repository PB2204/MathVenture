'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { useTypewriter } from '@/hooks/use-typewriter';
import { ShieldCheck, ShieldAlert, Loader, ShieldQuestion, ArrowRight, Check, Equal } from 'lucide-react';
import { generateTwoStepWordProblem } from '@/ai/flows/generate-two-step-word-problem';

type Problem = {
  text: string;
  answer: number;
};

const generateFallbackProblem = (): Problem => {
    const multFactor1 = Math.floor(Math.random() * 10) + 2;
    const multFactor2 = Math.floor(Math.random() * 10) + 2;
    const addend = Math.floor(Math.random() * 50) + 10;
    const answer = multFactor1 * multFactor2 + addend;
    return {
        text: `A fleet has ${multFactor1} ships. Each ship has ${multFactor2} shield cells. If a supply craft delivers ${addend} more cells, what is the total number of cells?`,
        answer,
    };
};

export default function TwoStepTakedown() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [key, setKey] = useState(0);
  const [step1Input, setStep1Input] = useState('');
  const [step2Input, setStep2Input] = useState('');
  const [isStep1Correct, setIsStep1Correct] = useState<boolean|null>(null);

  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp } = useGamification();

  const displayedText = useTypewriter(problem?.text || '', 30);

  const startNewProblem = useCallback(async () => {
    setIsLoading(true);
    setProblem(null);
    setStep1Input('');
    setStep2Input('');
    setIsStep1Correct(null);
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

  const extractNumbers = useMemo(() => {
      if (!problem) return [];
      // This is a simplification. A real implementation would need more robust parsing
      // or the AI to return structured data.
      return problem.text.match(/\d+/g)?.map(Number) || [];
  }, [problem]);


  const handleStep1Submit = () => {
      if (!problem || extractNumbers.length < 3) return;
      const [num1, num2] = extractNumbers;
      
      let intermediateAnswer;
      if (problem.text.includes('each') || problem.text.includes('times')) {
          intermediateAnswer = num1 * num2;
      } else if (problem.text.includes('split') || problem.text.includes('divide')) {
          intermediateAnswer = num1 / num2;
      } else if (problem.text.includes('add') || problem.text.includes('more')) {
          intermediateAnswer = num1 + num2;
      } else {
          intermediateAnswer = num1 - num2;
      }

      if (parseInt(step1Input) === intermediateAnswer) {
          setIsStep1Correct(true);
          addXp(10);
      } else {
          setIsStep1Correct(false);
          setTimeout(() => setIsStep1Correct(null), 1500);
      }
  }

  const handleStep2Submit = () => {
      if (!problem) return;
      if (parseInt(step2Input) === problem.answer) {
          setFeedback('correct');
          addXp(20);
          setTimeout(startNewProblem, 2000);
      } else {
          setFeedback('incorrect');
          setTimeout(() => setFeedback(null), 1500);
      }
  }

  return (
    <div key={key} className="flex flex-col items-center justify-center gap-6 p-4 h-full animate-fade-in-up font-code">
      <h2 className="text-xl font-bold text-primary tracking-widest uppercase text-center">Two-Step Takedown</h2>
      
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

      <div className="flex flex-col items-center gap-4">
        {/* Step 1 */}
        <div className="flex items-center gap-3">
          <Input
            type="number"
            value={step1Input}
            onChange={e => setStep1Input(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleStep1Submit()}
            placeholder="Step 1"
            className={cn(
              "w-32 h-16 text-3xl text-center bg-secondary/50",
              isStep1Correct === true && "border-green-500 bg-green-950/50",
              isStep1Correct === false && "border-destructive animate-shake"
            )}
            disabled={isStep1Correct || isLoading}
          />
          <Button onClick={handleStep1Submit} disabled={isStep1Correct || !step1Input}>
            {isStep1Correct ? <Check /> : "Solve"}
          </Button>
        </div>

        {/* Step 2 */}
        {isStep1Correct && (
            <div className="flex flex-col items-center gap-4 animate-fade-in-down">
                <ArrowRight className="text-primary my-2" />
                 <div className="flex items-center gap-3">
                    <Input
                        type="number"
                        value={step2Input}
                        onChange={e => setStep2Input(e.target.value)}
                        onKeyDown={e => e.key === 'Enter' && handleStep2Submit()}
                        placeholder="Final Answer"
                        className={cn(
                            "w-40 h-20 text-4xl text-center bg-secondary/50",
                            feedback === 'correct' && "border-green-500 bg-green-950/50",
                            feedback === 'incorrect' && "border-destructive animate-shake"
                        )}
                        disabled={!!feedback}
                    />
                    <Button onClick={handleStep2Submit} disabled={!!feedback || !step2Input}>
                        {feedback === 'correct' ? <Check/> : <Equal />}
                    </Button>
                 </div>
            </div>
        )}
      </div>

        <div className="h-10 mt-4">
            {feedback === 'correct' && (
                <div className="flex items-center gap-2 text-green-400 text-xl font-bold animate-fade-in-up">
                    <ShieldCheck />
                    <span>Target Neutralized!</span>
                </div>
            )}
             {feedback === 'incorrect' && (
                <div className="flex items-center gap-2 text-destructive text-xl font-bold animate-shake">
                    <ShieldAlert />
                    <span>Calculation Error!</span>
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
