'use client';

import { useState } from 'react';
import { Bot, Sparkles, Loader } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { useTypewriter } from '@/hooks/use-typewriter';
import { getHintFromCyberBot } from '@/ai/flows/get-hint-from-cyber-bot';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';

type CyberBotProps = {
  lessonName: string;
};

export function CyberBot({ lessonName }: CyberBotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [hint, setHint] = useState('');
  const displayedHint = useTypewriter(hint, 20);

  const handleGetHint = async () => {
    setIsLoading(true);
    setHint(''); // Clear previous hint
    try {
      const response = await getHintFromCyberBot({
        lessonName: lessonName,
        studentProgress: 'The student is currently working on this lesson and has requested a hint.',
      });
      setHint(response.hint);
    } catch (error) {
      console.error('Error getting hint:', error);
      setHint('Error: Could not retrieve a hint at this time.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className="fixed bottom-6 right-6 z-50 h-16 w-16 rounded-full bg-primary/80 text-primary-foreground backdrop-blur-sm hover:bg-primary hover:shadow-glow-primary transition-all duration-300 animate-pulsate"
          aria-label="Open Cyber-Bot"
        >
          <Bot className="h-8 w-8" />
        </Button>
      </PopoverTrigger>
      <PopoverContent side="top" align="end" className="w-80 md:w-96 mr-2 mb-2 bg-secondary/50 backdrop-blur-lg border-accent/50">
        <div className="font-code text-accent">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bot />
              <span>Cyber-Bot Assistant</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="min-h-[100px] border-y border-accent/20 py-4">
            {isLoading ? (
              <div className="flex items-center gap-2">
                <Loader className="animate-spin" />
                <span>Analyzing lesson context...</span>
              </div>
            ) : (
              <p className="whitespace-pre-wrap">{displayedHint}</p>
            )}
            {!isLoading && !hint && (
              <p className="text-muted-foreground">Click "Get Hint" for guidance.</p>
            )}
          </CardContent>
          <CardFooter className="pt-4">
            <Button
              onClick={handleGetHint}
              disabled={isLoading}
              className="w-full bg-accent text-accent-foreground hover:bg-accent/80"
            >
              <Sparkles className="mr-2 h-4 w-4" />
              Get Hint
            </Button>
          </CardFooter>
        </div>
      </PopoverContent>
    </Popover>
  );
}
