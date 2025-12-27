
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader2, RefreshCw, XIcon } from 'lucide-react';
import React from 'react';
import type { Chapter, Lesson } from '@/lib/syllabus';

const GRID_SIZE = 10;
const CORRUPTION_LEVEL = 0.4; // 40% of cells will be missing

type GridMasterProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function GridMaster({ lesson, chapter }: GridMasterProps) {
  const [grid, setGrid] = useState<(number | null)[]>([]);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [key, setKey] = useState(Date.now());
  const { addXp, addLog } = useGamification();
  const [startNumber, setStartNumber] = useState(1);
  const [gridStartNumber, setGridStartNumber] = useState(1);

  const generateGrid = useCallback((start: number) => {
    const newGrid: (number | null)[] = [];
    for (let row = 0; row < GRID_SIZE; row++) {
      for (let col = 0; col < GRID_SIZE; col++) {
        if (Math.random() < CORRUPTION_LEVEL) {
          newGrid.push(null);
        } else {
          newGrid.push((start + row) * (col + 1));
        }
      }
    }
    return newGrid;
  }, []);

  const startNewGame = useCallback(() => {
    setGrid(generateGrid(gridStartNumber));
    setActiveCell(null);
    setInputValue('');
    setKey(Date.now());
  }, [generateGrid, gridStartNumber]);

  useEffect(() => {
    startNewGame();
  }, [startNewGame]);

  const handleBuildGrid = () => {
    setGridStartNumber(startNumber);
  };

  const handleCellSubmit = () => {
    if (activeCell === null) return;
    const row = Math.floor(activeCell / GRID_SIZE);
    const col = activeCell % GRID_SIZE;
    const correctAnswer = (gridStartNumber + row) * (col + 1);
    const userAnswer = parseInt(inputValue, 10);
    const isCorrect = userAnswer === correctAnswer;
    
    addLog({
        chapter: chapter.title,
        lesson: lesson.title,
        question: `What is (${gridStartNumber}+${row}) x (${col}+1)?`,
        userAnswer: inputValue,
        isCorrect,
    });

    if (isCorrect) {
      const newGrid = [...grid];
      newGrid[activeCell] = correctAnswer;
      setGrid(newGrid);
      addXp(5);
      setActiveCell(null);
      setInputValue('');
    } else {
      // Maybe add a shake animation or incorrect feedback
      setInputValue('');
    }
  };

  const completedCount = useMemo(() => grid.filter(cell => cell !== null).length, [grid]);
  const totalCells = GRID_SIZE * GRID_SIZE;
  const isComplete = completedCount === totalCells;

  if (grid.length === 0) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader2 className="w-8 h-8 animate-spin" /></div>;
  }

  return (
    <div key={key} className="flex flex-col items-center gap-8 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Grid Master</h2>
        <p className="text-muted-foreground">Restore the corrupted multiplication grid.</p>
      </div>

      <div className="flex items-center gap-2">
        <label htmlFor="start-number-input" className="text-muted-foreground">Row Start:</label>
        <Input
          id="start-number-input"
          type="number"
          value={startNumber}
          onChange={(e) => setStartNumber(parseInt(e.target.value) || 1)}
          className="w-24 text-center bg-secondary/50"
          placeholder="Start number"
        />
        <Button onClick={handleBuildGrid}>Build Grid</Button>
      </div>

      <div 
        className="grid border-2 border-primary/20 p-1 bg-black/30 rounded-lg gap-1"
        style={{ gridTemplateColumns: `repeat(${GRID_SIZE + 1}, minmax(0, 1fr))` }}
      >
        {/* Headers */}
        <div />
        {Array.from({ length: GRID_SIZE }).map((_, i) => (
          <div key={`header-col-${i}`} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center text-cyan-400 font-bold">{i + 1}</div>
        ))}

        {/* Grid content */}
        {Array.from({ length: GRID_SIZE }).map((_, rowIndex) => (
          <React.Fragment key={`row-fragment-${rowIndex}`}>
            <div key={`header-row-${rowIndex}`} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center text-cyan-400 font-bold">{gridStartNumber + rowIndex}</div>
            {Array.from({ length: GRID_SIZE }).map((_, colIndex) => {
              const cellIndex = rowIndex * GRID_SIZE + colIndex;
              const cellValue = grid[cellIndex];

              if (cellValue !== null) {
                return (
                  <div key={cellIndex} className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center bg-secondary/30 rounded-sm text-white">
                    {cellValue}
                  </div>
                );
              } else {
                return (
                  <Popover key={cellIndex} open={activeCell === cellIndex} onOpenChange={(isOpen) => setActiveCell(isOpen ? cellIndex : null)}>
                    <PopoverTrigger asChild>
                      <button className="w-9 h-9 md:w-10 md:h-10 bg-red-950/50 border border-dashed border-red-500/50 rounded-sm text-red-500 hover:bg-red-950/80">?</button>
                    </PopoverTrigger>
                    <PopoverContent className="w-48 p-2">
                      <div className="flex gap-2">
                        <Input
                          type="number"
                          value={inputValue}
                          onChange={e => setInputValue(e.target.value)}
                          onKeyDown={e => e.key === 'Enter' && handleCellSubmit()}
                          className="text-center"
                          autoFocus
                        />
                        <Button onClick={handleCellSubmit} size="icon" className='w-10'>
                          <Check />
                        </Button>
                      </div>
                    </PopoverContent>
                  </Popover>
                );
              }
            })}
          </React.Fragment>
        ))}
      </div>
      
       {isComplete && (
            <div className="mt-4 text-center animate-fade-in-up">
              <p className="text-green-400 font-bold flex items-center justify-center gap-2">
                <Check /> Grid Restoration Complete!
              </p>
              <Button onClick={startNewGame} variant="ghost" size="sm" className="mt-2 text-muted-foreground">
                <RefreshCw className="mr-2 h-4 w-4"/>
                New Corruption Detected
              </Button>
            </div>
        )}
    </div>
  );
}
