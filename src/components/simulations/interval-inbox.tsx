
'use client';

import { useState, useCallback, useEffect, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Clock, Code, RefreshCw, X } from 'lucide-react';
import { useTypewriter } from '@/hooks/use-typewriter';
import type { Chapter, Lesson } from '@/lib/syllabus';

const MIN_DURATION = 15;
const MAX_DURATION = 120;
const SLIDER_STEP = 1;

type Problem = {
  startTime: Date;
  endTime: Date;
  duration: number; // in minutes
};

const generateProblem = (): Problem => {
  const start = new Date();
  start.setHours(Math.floor(Math.random() * 12) + 1, Math.floor(Math.random() * 12) * 5, 0, 0);

  const duration = Math.floor(Math.random() * (MAX_DURATION - MIN_DURATION + 1)) + MIN_DURATION;
  
  const end = new Date(start.getTime() + duration * 60000);

  return { startTime: start, endTime: end, duration };
};

const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
}

const DECRYPTED_MESSAGES = [
    "Operation Cyber-Slicer is a go.",
    "Target acquired: The Quadrilateral Quadrant.",
    "Access code for Sector 11: 4-8-15-16-23-42.",
    "Array Architect mainframe has been breached.",
    "Cyber-Bot reports new high-level threats."
];

type IntervalInboxProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function IntervalInbox({ lesson, chapter }: IntervalInboxProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userDuration, setUserDuration] = useState([MIN_DURATION]);
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const decryptedMessage = useMemo(() => DECRYPTED_MESSAGES[Math.floor(Math.random() * DECRYPTED_MESSAGES.length)], [key]);
  const displayedMessage = useTypewriter(feedback === 'correct' ? decryptedMessage : '', 50);

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setUserDuration([MIN_DURATION]);
    setFeedback(null);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleSubmit = () => {
    if (!problem || feedback) return;
    
    const isCorrect = userDuration[0] === problem.duration;
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Calculate duration between ${formatTime(problem.startTime)} and ${formatTime(problem.endTime)}`,
        userAnswer: `${userDuration[0]} minutes`,
        isCorrect,
    });

    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
    } else {
      setFeedback('incorrect');
      setTimeout(() => {
        setFeedback(null);
      }, 1500);
    }
  };

  if (!problem) return <div>Loading...</div>;
  
  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
        <div className="text-center">
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Interval Inbox</h2>
            <p className="text-muted-foreground">Calculate the signal duration to decrypt the transmission.</p>
        </div>

        <div className="w-full max-w-2xl grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="bg-secondary/30 border-cyan-500/50">
                <CardHeader>
                    <CardTitle className="text-cyan-400 flex items-center gap-2">
                        <Clock /> Signal Start
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold text-white text-center">{formatTime(problem.startTime)}</p>
                </CardContent>
            </Card>
             <Card className="bg-secondary/30 border-red-500/50">
                <CardHeader>
                    <CardTitle className="text-red-400 flex items-center gap-2">
                        <Clock /> Signal End
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-4xl font-bold text-white text-center">{formatTime(problem.endTime)}</p>
                </CardContent>
            </Card>
        </div>

        <Card className="w-full max-w-2xl bg-secondary/20 p-6 space-y-4">
            <CardTitle className="text-center text-lg">Timeline Calibration</CardTitle>
            <div className="flex items-center gap-4">
                <span className="text-sm text-muted-foreground">{MIN_DURATION} min</span>
                <Slider
                    value={userDuration}
                    onValueChange={setUserDuration}
                    max={MAX_DURATION}
                    step={SLIDER_STEP}
                    disabled={!!feedback}
                />
                <span className="text-sm text-muted-foreground">{MAX_DURATION} min</span>
            </div>
            <div className="text-center text-3xl font-bold text-white bg-black/30 p-3 rounded-md">
                {userDuration[0]} minutes
            </div>
        </Card>
        
        <div className="h-28 flex flex-col items-center justify-center gap-4">
            {!feedback && (
                <Button onClick={handleSubmit} size="lg" className="animate-xp-pulse">Decrypt Signal</Button>
            )}
            {feedback === 'correct' && (
                <Card className="w-full max-w-2xl bg-green-950/50 border border-green-500 p-4 animate-fade-in-up">
                    <CardHeader className="p-2">
                        <CardTitle className="text-green-400 flex items-center gap-2">
                            <Code /> Signal Decrypted
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2">
                        <p className="text-white font-mono">{displayedMessage}</p>
                    </CardContent>
                </Card>
            )}
            {feedback === 'incorrect' && (
                <Card className="w-full max-w-lg bg-red-950/50 border border-red-500 p-4 animate-shake">
                    <CardHeader className="p-2">
                         <CardTitle className="text-red-400 flex items-center gap-2">
                            <X /> Signal Corrupted
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-2">
                         <p className="text-white/80">Incorrect duration. Recalibrating...</p>
                    </CardContent>
                </Card>
            )}
             {feedback === 'correct' && (
                <Button onClick={startNewProblem} className="mt-2" variant="ghost">
                    <RefreshCw className="mr-2"/> New Transmission
                </Button>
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
