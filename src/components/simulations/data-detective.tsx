'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader2, RefreshCw, Terminal, Eye, MessageSquareWarning } from 'lucide-react';
import { useTypewriter } from '@/hooks/use-typewriter';


const CATEGORIES = ['Red', 'Blue', 'Green', 'Yellow'];
const MAX_VALUE = 100;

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
      const randomFactor = Math.floor(Math.random() * 19) + 2; // generates 2..20
      return {
          category: cat,
          value: randomFactor * 5, // Ensures value is a multiple of 5 between 10 and 100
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

export default function DataDetective() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [userInput, setUserInput] = useState('');
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);
  const { addXp } = useGamification();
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

    if (userAnswer === problem.answer) {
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
            {/* Graph */}
            <div className="flex-1 min-h-[300px] bg-secondary/20 border border-primary/20 rounded-lg p-4 flex gap-4 animate-fade-in-up">
                {/* Vertical Axis */}
                <div className="flex flex-col justify-between items-end text-xs text-muted-foreground h-full relative">
                    {Array.from({ length: 11 }, (_, i) => (10 - i) * 10).map(value => (
                        <span key={value}>{value}</span>
                    ))}
                    <div className="absolute right-[-8px] top-0 h-full w-px bg-primary/30"></div>
                </div>

                {/* Bars Area */}
                <div className="flex-1 flex flex-col justify-end gap-4 relative">
                     {/* Horizontal Grid Lines */}
                    <div className="absolute inset-0 flex flex-col justify-between">
                        {Array.from({ length: 11 }).map((_, i) => (
                            <div key={i} className="w-full h-px bg-primary/20"></div>
                        ))}
                    </div>

                    <div className="flex-1 flex items-end justify-around gap-4 select-none">
                        {problem.data.map((item) => (
                            <div key={item.category} className="flex flex-col items-center h-full w-1/5 z-10">
                                <div className="relative flex-1 w-full flex items-end">
                                    <div className="w-full relative group" style={{ height: `${item.value}%` }}>
                                        <div 
                                            className="absolute inset-0"
                                            style={{ 
                                                backgroundColor: item.color,
                                                boxShadow: `0 0 15px ${item.color}` 
                                            }}
                                        />
                                    </div>
                                </div>
                                <div className="text-sm font-bold mt-2 text-white/80">{item.category}</div>
                            </div>
                        ))}
                    </div>
                    <div className="w-full h-px bg-primary/30" />
                </div>
            </div>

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
