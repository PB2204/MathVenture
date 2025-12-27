
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader2, RefreshCw, Terminal, Eye, MessageSquareWarning } from 'lucide-react';
import { useTypewriter } from '@/hooks/use-typewriter';
import type { Chapter, Lesson } from '@/lib/syllabus';


const CATEGORIES = ['Red', 'Blue', 'Green', 'Yellow'];
const MAX_VALUE = 25;

type DataSet = {
  category: string;
  value: number;
  color: string;
};

type Problem = {
    data: DataSet[];
    question: string;
    answer: number;
}

const generateProblem = (): Problem => {
  const colors = ['#FF0000', '#00FFFF', '#39FF14', '#F5A623'];
  const data = CATEGORIES.map((cat, index) => {
      return {
          category: cat,
          value: Math.floor(Math.random() * MAX_VALUE) + 1,
          color: colors[index],
      }
  });

  const cat1Index = Math.floor(Math.random() * data.length);
  let cat2Index;
  do {
    cat2Index = Math.floor(Math.random() * data.length);
  } while (cat1Index === cat2Index);

  const cat1 = data[cat1Index];
  const cat2 = data[cat2Index];
  
  const useMoreThan = Math.random() > 0.5;
  
  let question, answer;

  if (useMoreThan) {
    if(cat1.value >= cat2.value) {
        question = `How many more ${cat1.category} signals than ${cat2.category} signals?`;
        answer = cat1.value - cat2.value;
    } else {
        question = `How many more ${cat2.category} signals than ${cat1.category} signals?`;
        answer = cat2.value - cat1.value;
    }
  } else {
    if(cat1.value <= cat2.value) {
        question = `How many fewer ${cat1.category} signals than ${cat2.category} signals?`;
        answer = cat2.value - cat1.value;
    } else {
        question = `How many fewer ${cat2.category} signals than ${cat1.category} signals?`;
        answer = cat1.value - cat2.value;
    }
  }

  return { data, question, answer };
};

const DECRYPTED_MESSAGES = [
    "Next mission: Secure the Fraction Sector.",
    "Intel suggests enemy movement near Quadrilateral Quadrant.",
    "Perimeter defenses in Sector 11 require reinforcement.",
    "Source code for 'Array Architect' has been updated.",
    "Cyber-Bot has new hints available."
];

const TallyMarks = ({ count, color }: { count: number, color: string }) => {
    const groupsOfFive = Math.floor(count / 5);
    const remainder = count % 5;
  
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {Array.from({ length: groupsOfFive }).map((_, i) => (
          <svg key={i} width="30" height="24" viewBox="0 0 30 24" className="stroke-current" style={{ color: color }}>
            <path d="M2 2 L 2 22" strokeWidth="3" />
            <path d="M8 2 L 8 22" strokeWidth="3" />
            <path d="M14 2 L 14 22" strokeWidth="3" />
            <path d="M20 2 L 20 22" strokeWidth="3" />
            <path d="M26 2 L 4 22" strokeWidth="3" />
          </svg>
        ))}
        <div className="flex gap-x-1.5">
          {Array.from({ length: remainder }).map((_, i) => (
            <svg key={i} width="4" height="24" viewBox="0 0 4 24" className="stroke-current" style={{ color: color }}>
                <path d="M2 2 L 2 22" strokeWidth="3" />
            </svg>
          ))}
        </div>
      </div>
    );
  };

type DataDetectiveProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function DataDetective({ lesson, chapter }: DataDetectiveProps) {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(0);

  const displayedQuestion = useTypewriter(problem?.question || '', 40);
  const decryptedMessage = useMemo(() => DECRYPTED_MESSAGES[Math.floor(Math.random() * DECRYPTED_MESSAGES.length)], [key]);

  const startNewGame = useCallback(() => {
    setProblem(generateProblem());
    setUserInput('');
    setFeedback(null);
    setKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const handleSubmit = () => {
    if (!problem || feedback) return;

    const userAnswer = parseInt(userInput, 10);
    if (isNaN(userAnswer)) return;

    const isCorrect = userAnswer === problem.answer;

    addLog({
      chapter: chapter.title,
      lesson: lesson.title,
      question: problem.question,
      userAnswer: userInput,
      isCorrect,
    });
    
    if (isCorrect) {
      setFeedback('correct');
      addXp(20);
    } else {
      setFeedback('incorrect');
    }
  };
  
  if (!problem) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="flex flex-col items-center gap-8 p-4 md:p-8 font-code" key={key}>
        <div className="text-center">
            <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Data Detective</h2>
            <p className="text-muted-foreground">Analyze the intel graph to decrypt the message.</p>
        </div>

        <div className="w-full max-w-4xl flex flex-col lg:flex-row gap-8">
            {/* Tally Mark Display */}
            <Card className="flex-1 bg-secondary/20 border border-primary/20 rounded-lg p-6 space-y-4 animate-fade-in-up">
                <CardHeader className="p-0">
                    <CardTitle className="font-headline text-primary">Signal Counts</CardTitle>
                </CardHeader>
                <CardContent className="p-0 space-y-4">
                    {problem.data.map(item => (
                        <div key={item.category} className="flex flex-col sm:flex-row sm:items-center sm:gap-4">
                            <div className="w-24 shrink-0 text-white font-bold" style={{color: item.color}}>{item.category}</div>
                            <div className="flex-1">
                                <TallyMarks count={item.value} color={item.color} />
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>

            {/* Terminal */}
            <Card className="lg:w-1/2 bg-black/50 border-cyan-500/30 backdrop-blur-sm animate-fade-in-up" style={{animationDelay: '200ms'}}>
                <CardHeader className="flex-row items-center gap-2 border-b border-cyan-800/50 p-3">
                    <Terminal className="w-6 h-6 text-cyan-400"/>
                    <CardTitle className="text-cyan-400 font-bold text-lg">Intel Terminal</CardTitle>
                </CardHeader>
                <CardContent className="p-4 space-y-4">
                    <div className="min-h-[60px] text-cyan-300">
                        <p>{displayedQuestion}</p>
                    </div>

                    <div className="flex gap-2">
                        <Input 
                            type="number"
                            value={userInput}
                            onChange={(e) => setUserInput(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
                            placeholder="Enter answer..."
                            disabled={!!feedback}
                            className="bg-cyan-950/50 border-cyan-700 text-white focus:ring-cyan-500"
                        />
                        <Button onClick={handleSubmit} disabled={!userInput || !!feedback} className="bg-cyan-600 hover:bg-cyan-500 text-black font-bold">
                            <Eye className="mr-2"/>
                            Decrypt
                        </Button>
                    </div>
                    
                    {feedback && (
                        <div className={cn(
                            "p-3 rounded-lg flex items-center gap-3 animate-fade-in-up",
                            feedback === 'correct' ? "bg-green-950/50 border border-green-500" : "bg-red-950/50 border border-red-500"
                        )}>
                            {feedback === 'correct' ? 
                                <Check className="w-5 h-5 text-green-400"/> :
                                <MessageSquareWarning className="w-5 h-5 text-red-400"/>
                            }
                            <div>
                                <h4 className={cn("font-bold", feedback === 'correct' ? "text-green-400" : "text-red-400")}>
                                    {feedback === 'correct' ? 'Decryption Successful' : 'Decryption Failed'}
                                </h4>
                                <p className="text-sm text-white/80">
                                    {feedback === 'correct' ? decryptedMessage : 'Incorrect answer. Please try again.'}
                                </p>
                            </div>
                        </div>
                    )}

                    {feedback === 'correct' && (
                        <Button onClick={startNewGame} variant="outline" className="w-full border-cyan-700 text-cyan-400 hover:bg-cyan-900/50 hover:text-cyan-300">
                           <RefreshCw className="mr-2"/> Load New Intel
                        </Button>
                    )}
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
