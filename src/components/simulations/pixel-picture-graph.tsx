
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Shield, Check, RefreshCw } from 'lucide-react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const CATEGORIES = [
  { name: 'Blue Orbs', color: '#00FFFF' },
  { name: 'Red Cores', color: '#FF0000' },
  { name: 'Green Gems', color: '#39FF14' },
];
const MAX_ICONS_PER_ROW = 10;
const SCALES = [2, 5, 10];

type DataSet = {
  category: { name: string; color: string };
  targetValue: number;
};

const generateData = (scale: number): DataSet[] => {
  return CATEGORIES.map(cat => ({
    category: cat,
    targetValue: (Math.floor(Math.random() * MAX_ICONS_PER_ROW) + 1) * scale,
  }));
};

type PixelPictureGraphProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function PixelPictureGraph({ lesson, chapter }: PixelPictureGraphProps) {
  const [scale, setScale] = useState(2);
  const [data, setData] = useState<DataSet[]>([]);
  const [userIcons, setUserIcons] = useState<number[]>([0, 0, 0]);
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(0);

  const startNewGame = useCallback(() => {
    const newScale = SCALES[Math.floor(Math.random() * SCALES.length)];
    setScale(newScale);
    setData(generateData(newScale));
    setUserIcons(Array(CATEGORIES.length).fill(0));
    setKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const correctCounts = useMemo(() => {
    return data.map(d => d.targetValue / scale);
  }, [data, scale]);

  const isRowCorrect = (index: number) => {
    if (data.length === 0) return false;
    return userIcons[index] === correctCounts[index];
  };

  const allRowsCorrect = useMemo(() => {
    if (data.length === 0) return false;
    return userIcons.every((count, index) => count === correctCounts[index]);
  }, [userIcons, correctCounts, data]);

  const handleIconClick = (categoryIndex: number, iconIndex: number) => {
    if (isRowCorrect(categoryIndex)) return;

    const newCount = iconIndex < userIcons[categoryIndex] ? iconIndex : iconIndex + 1;
    const isNowCorrect = newCount === correctCounts[categoryIndex];
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `Represent ${data[categoryIndex].targetValue} for ${data[categoryIndex].category.name} (scale: ${scale})`,
        userAnswer: `${newCount} icons`,
        isCorrect: isNowCorrect,
    });
    
    setUserIcons(prev => {
      const newCounts = [...prev];
      newCounts[categoryIndex] = newCount;
      return newCounts;
    });

    if(isNowCorrect) {
      addXp(10);
    }
  };

  if (data.length === 0) {
    return <div>Loading...</div>;
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8 p-4 md:p-8 font-code" key={key}>
      <Card className="lg:w-1/3 bg-transparent border-dashed animate-fade-in-up">
        <CardHeader>
          <CardTitle className="font-headline text-primary">Data Transmission</CardTitle>
          <CardDescription>Organize supply drop to match data.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-center bg-secondary/30 p-3 rounded-lg">
            <div className="text-lg font-bold">Key</div>
            <div className="flex items-center justify-center gap-2 text-base">
              <Shield className="w-5 h-5 text-cyan-400" />
              <span>=</span>
              <span className="text-white font-bold">{scale}</span>
              <span>items</span>
            </div>
          </div>
          {data.map((item, index) => (
            <div key={index} className="flex justify-between items-center bg-secondary/20 p-2 rounded-md">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.category.color, boxShadow: `0 0 8px ${item.category.color}` }} />
                <span className="text-white">{item.category.name}</span>
              </div>
              <span className="font-bold text-lg text-white">{item.targetValue}</span>
            </div>
          ))}
           {allRowsCorrect && (
            <div className="mt-4 text-center animate-fade-in-up">
              <p className="text-green-400 font-bold flex items-center justify-center gap-2">
                <Check /> Supply Drop Complete!
              </p>
              <Button onClick={startNewGame} variant="ghost" size="sm" className="mt-2 text-muted-foreground">
                <RefreshCw className="mr-2 h-4 w-4"/>
                New Transmission
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="flex-1 space-y-4 animate-fade-in-up" style={{animationDelay: '200ms'}}>
        {data.map((item, categoryIndex) => {
            const isCorrect = isRowCorrect(categoryIndex);
            return (
                <div key={categoryIndex} className={cn("p-3 rounded-lg border-2 transition-all", isCorrect ? "bg-green-950/50 border-green-500" : "bg-secondary/20 border-primary/20")}>
                    <h3 className="text-lg font-bold mb-2" style={{color: item.category.color}}>{item.category.name}</h3>
                    <div className="flex flex-wrap gap-2 items-center cursor-pointer" onClick={() => !isCorrect && handleIconClick(categoryIndex, userIcons[categoryIndex])}>
                        {[...Array(MAX_ICONS_PER_ROW)].map((_, iconIndex) => {
                            const showIcon = iconIndex < userIcons[categoryIndex];
                            return (
                                <div key={iconIndex} className="w-10 h-10 flex items-center justify-center" onClick={(e) => { e.stopPropagation(); handleIconClick(categoryIndex, iconIndex); }}>
                                    {showIcon ? (
                                        <Shield 
                                            className="w-8 h-8 transition-all" 
                                            style={{
                                                color: item.category.color,
                                                filter: `drop-shadow(0 0 5px ${item.category.color})`
                                            }}
                                        />
                                    ) : (
                                        <div className="w-8 h-8 rounded-md bg-white/5 border border-dashed border-white/20"/>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            )
        })}
      </div>
    </div>
  );
}
