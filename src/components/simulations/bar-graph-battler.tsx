
'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader2, RefreshCw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const CATEGORIES = ['Alpha', 'Beta', 'Gamma', 'Delta'];
const MAX_VALUE = 100;

type DataSet = {
  category: string;
  value: number;
  color: string;
};

const generateData = (): DataSet[] => {
  const colors = ['#00FFFF', '#F5A623', '#FF00FF', '#39FF14'];
  return CATEGORIES.map((cat, index) => ({
    category: cat,
    value: Math.floor(Math.random() * MAX_VALUE) + 1,
    color: colors[index],
  }));
};

type BarGraphBattlerProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function BarGraphBattler({ lesson, chapter }: BarGraphBattlerProps) {
  const [data, setData] = useState<DataSet[]>([]);
  const [userValues, setUserValues] = useState<number[]>([]);
  const [isDragging, setIsDragging] = useState<number | null>(null);
  const [key, setKey] = useState(0);
  const { addXp, addLog } = useGamification();

  const isComplete = useMemo(() => {
    if (data.length === 0) return false;
    return data.every((d, i) => d.value === userValues[i]);
  }, [data, userValues]);

  const startNewGame = useCallback(() => {
    const newData = generateData();
    setData(newData);
    setUserValues(Array(newData.length).fill(0));
    setKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const handleDragStart = (index: number) => {
    setIsDragging(index);
  };

  const handleDragEnd = () => {
    if (isDragging !== null) {
      const correctValue = data[isDragging].value;
      const currentUserValue = userValues[isDragging];
      const isCorrect = correctValue === currentUserValue;
      
      addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Set bar for ${data[isDragging].category} to ${correctValue}`,
        userAnswer: `${currentUserValue}`,
        isCorrect,
      });

      if(isCorrect) {
        addXp(5);
      }
      setIsDragging(null);
    }
  };

  const handleDrag = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging === null) return;
    
    const chartContainer = e.currentTarget;
    const rect = chartContainer.getBoundingClientRect();
    const mouseY = e.clientY - rect.top;
    const chartHeight = rect.height;
    
    let newValue = Math.round(((chartHeight - mouseY) / chartHeight) * MAX_VALUE);
    newValue = Math.max(0, Math.min(MAX_VALUE, newValue));

    setUserValues(prev => {
      const newValues = [...prev];
      newValues[isDragging] = newValue;
      return newValues;
    });
  };
  
  if (data.length === 0) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-4 md:p-8" onMouseUp={handleDragEnd} onMouseLeave={handleDragEnd}>
      <Card className="lg:w-1/3 bg-transparent border-dashed animate-fade-in-up">
        <CardHeader>
          <CardTitle className="font-headline text-primary">Data Uplink</CardTitle>
          <CardDescription>Synchronize shield levels to match threat data.</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sector</TableHead>
                <TableHead className="text-right">Threat Level</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map(item => (
                <TableRow key={item.category}>
                  <TableCell className="font-medium flex items-center gap-2">
                     <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color, boxShadow: `0 0 8px ${item.color}` }} />
                    {item.category}
                  </TableCell>
                  <TableCell className="text-right font-mono">{item.value}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
           {isComplete && (
            <div className="mt-4 text-center animate-fade-in-up">
              <p className="text-green-400 font-bold flex items-center justify-center gap-2">
                <Check /> Shield Synchronized!
              </p>
              <Button onClick={startNewGame} variant="ghost" size="sm" className="mt-2 text-muted-foreground">
                <RefreshCw className="mr-2 h-4 w-4"/>
                New Data Stream
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div 
        key={key}
        className="flex-1 min-h-[400px] bg-secondary/20 border border-primary/20 rounded-lg p-4 flex items-end justify-around gap-4 select-none animate-fade-in-up"
        onMouseMove={handleDrag}
      >
        {data.map((item, index) => {
          const userValue = userValues[index];
          const isCorrect = item.value === userValue;

          return (
            <div key={item.category} className="flex flex-col items-center h-full w-1/5">
              <div className="relative flex-1 w-full flex items-end">
                 <div 
                  className="w-full relative group transition-all duration-200"
                  style={{ height: `${userValue}%` }}
                 >
                    <div 
                      className="absolute inset-0 transition-all duration-200"
                      style={{ 
                        backgroundColor: isCorrect ? '#39FF14' : item.color,
                        boxShadow: isCorrect 
                          ? `0 0 15px rgba(57, 255, 20, 0.8)` 
                          : `0 0 15px ${item.color}` 
                      }}
                    />
                     <div 
                        onMouseDown={() => handleDragStart(index)}
                        className="absolute -top-2 left-0 w-full h-4 bg-transparent cursor-ns-resize"
                      />
                 </div>
                 <div className="absolute -bottom-6 text-center w-full text-xs font-mono text-white opacity-75">{userValue}</div>
              </div>
              <div 
                className={cn(
                  "text-sm font-bold mt-8 transition-colors",
                  isCorrect ? 'text-green-400 animate-pulse' : 'text-muted-foreground'
                )}
              >
                {item.category}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  );
}
