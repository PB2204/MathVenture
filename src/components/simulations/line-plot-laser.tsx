
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, XIcon } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const MIN_VALUE = 10;
const MAX_VALUE = 15;
const INCREMENT = 0.25; // quarter units
const DATA_COUNT = 8;

const generateData = (): number[] => {
    const data: number[] = [];
    for (let i = 0; i < DATA_COUNT; i++) {
        const range = (MAX_VALUE - MIN_VALUE) * 4; // number of quarter steps
        const randomStep = Math.floor(Math.random() * (range + 1));
        data.push(MIN_VALUE + randomStep * INCREMENT);
    }
    return data;
};

const countOccurrences = (data: number[]) => {
    const counts: { [key: number]: number } = {};
    for (const num of data) {
        counts[num] = (counts[num] || 0) + 1;
    }
    return counts;
};

type LinePlotLaserProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function LinePlotLaser({ lesson, chapter }: LinePlotLaserProps) {
  const [measurementData, setMeasurementData] = useState<number[]>([]);
  const [userPlot, setUserPlot] = useState<{ [key: number]: number }>({});
  const [key, setKey] = useState(0);
  const { addXp, addLog } = useGamification();

  const targetPlot = useMemo(() => countOccurrences(measurementData), [measurementData]);

  const startNewGame = useCallback(() => {
    const newData = generateData();
    setMeasurementData(newData);
    
    const initialPlot: { [key: number]: number } = {};
    for (let val = MIN_VALUE; val <= MAX_VALUE; val += INCREMENT) {
        initialPlot[val] = 0;
    }
    setUserPlot(initialPlot);

    setKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const handlePlotClick = (value: number) => {
    const currentCount = userPlot[value] || 0;
    const targetCount = targetPlot[value] || 0;
    
    // Only allow adding X's, not removing for this version
    if (currentCount < targetCount) {
        const newPlot = {...userPlot, [value]: currentCount + 1};
        setUserPlot(newPlot);
        
        const isStackComplete = newPlot[value] === targetCount;

        addLog({
            chapter: chapter.title,
            lesson: lesson.title,
            question: `Plot the data point for ${value}. Stack height should be ${targetCount}.`,
            userAnswer: `Clicked to height ${newPlot[value]}`,
            isCorrect: isStackComplete,
        });

        if(isStackComplete) {
            addXp(5 * targetCount); // Give XP for completing a stack
        }
    }
  };
  
  const isComplete = useMemo(() => {
    return Object.keys(targetPlot).every(key => {
        const value = parseFloat(key);
        return userPlot[value] === targetPlot[value];
    });
  }, [userPlot, targetPlot]);


  const numberLineTicks = useMemo(() => {
    const ticks = [];
    for (let val = MIN_VALUE; val <= MAX_VALUE; val += INCREMENT) {
        ticks.push(val);
    }
    return ticks;
  }, []);

  if (measurementData.length === 0) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col gap-8 p-4 md:p-8 font-code" key={key}>
      <div className="flex flex-col lg:flex-row gap-8">
        <Card className="lg:w-1/3 bg-transparent border-dashed animate-fade-in-up">
            <CardHeader>
            <CardTitle className="font-headline text-primary">Data Uplink</CardTitle>
            <CardDescription>Plot the Cyber-Bug measurements.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="grid grid-cols-4 gap-2 text-center">
                    {measurementData.map((d, i) => (
                        <div key={i} className="p-2 bg-secondary/30 rounded-md text-cyan-400">
                            {d.toFixed(2)}
                        </div>
                    ))}
                </div>
                 {isComplete && (
                    <div className="mt-4 text-center animate-fade-in-up">
                    <p className="text-green-400 font-bold flex items-center justify-center gap-2">
                        <Check /> All Bugs Located!
                    </p>
                    <Button onClick={startNewGame} variant="ghost" size="sm" className="mt-2 text-muted-foreground">
                        <RefreshCw className="mr-2 h-4 w-4"/>
                        New Measurement Data
                    </Button>
                    </div>
                )}
            </CardContent>
        </Card>
        <div className="flex-1 flex flex-col justify-end min-h-[350px] animate-fade-in-up" style={{animationDelay: '200ms'}}>
            <div className="w-full relative px-4">
                {/* Plot Area */}
                <div className="flex justify-between items-end h-full">
                    {numberLineTicks.map((tickValue) => {
                        const userCount = userPlot[tickValue] || 0;
                        const targetCount = targetPlot[tickValue] || 0;
                        const isStackComplete = userCount === targetCount && targetCount > 0;
                        
                        return (
                            <div 
                                key={tickValue} 
                                className="flex-1 flex flex-col-reverse items-center h-64 cursor-pointer group"
                                onClick={() => handlePlotClick(tickValue)}
                            >
                                {Array.from({ length: userCount }).map((_, i) => (
                                    <XIcon key={i} className={cn("w-5 h-5 mb-1", isStackComplete ? "text-green-400" : "text-primary")} />
                                ))}
                            </div>
                        )
                    })}
                </div>
                {/* Number Line Axis */}
                <div className="w-full h-1 bg-primary shadow-glow-primary mt-2 relative">
                    {numberLineTicks.map((tickValue) => {
                        const isWhole = tickValue % 1 === 0;
                        const isHalf = tickValue % 0.5 === 0;
                        const tickHeight = isWhole ? 'h-4' : isHalf ? 'h-3' : 'h-2';
                        const tickLabel = isWhole ? tickValue.toString() : '';

                        return (
                            <div
                                key={tickValue}
                                className="absolute -top-1.5 flex flex-col items-center"
                                style={{ left: `${((tickValue - MIN_VALUE) / (MAX_VALUE - MIN_VALUE)) * 100}%` }}
                            >
                                <div className={cn("w-0.5 bg-primary", tickHeight)}></div>
                                {tickLabel && <span className="mt-2 text-xs text-white">{tickLabel}</span>}
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}
