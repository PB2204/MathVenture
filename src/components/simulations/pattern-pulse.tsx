'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, RefreshCw, Eye } from 'lucide-react';

const GRID_SIZE = 10;
const PATTERN_NUMBER = 9;

const generateGrid = () => {
  return Array.from({ length: GRID_SIZE }, (_, r) =>
    Array.from({ length: GRID_SIZE }, (_, c) => (r + 1) * (c + 1))
  );
};

export default function PatternPulse() {
  const [grid, setGrid] = useState<number[][]>([]);
  const [foundCells, setFoundCells] = useState<string[]>([]);
  const [key, setKey] = useState(Date.now());
  const { addXp } = useGamification();

  const targetMultiples = useMemo(() => {
    const multiples = new Set<number>();
    for (let i = 1; i <= GRID_SIZE * GRID_SIZE / PATTERN_NUMBER; i++) {
        const multiple = i * PATTERN_NUMBER;
        if (multiple <= 100) {
            multiples.add(multiple);
        }
    }
    return multiples;
  }, []);

  const allFound = useMemo(() => foundCells.length === targetMultiples.size, [foundCells, targetMultiples]);

  const initializeGame = useCallback(() => {
    setGrid(generateGrid());
    setFoundCells([]);
    setKey(Date.now());
  }, []);

  useEffect(() => {
    initializeGame();
  }, [initializeGame]);
  
  useEffect(() => {
    if (allFound) {
      const timer = setTimeout(() => {
        initializeGame();
      }, 2000); // Wait 2 seconds before starting a new game
      return () => clearTimeout(timer);
    }
  }, [allFound, initializeGame]);

  const handleCellClick = (row: number, col: number) => {
    const cellValue = grid[row][col];
    const cellKey = `${row}-${col}`;

    if (allFound || foundCells.includes(cellKey)) return;

    if (targetMultiples.has(cellValue)) {
      setFoundCells(prev => [...prev, cellKey]);
      addXp(5);
    } else {
        // Optional: Add incorrect click feedback
    }
  };

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Pattern Pulse</h2>
        <p className="text-muted-foreground">Scan the grid and identify the multiples of {PATTERN_NUMBER}.</p>
      </div>

      <div className="w-full max-w-xl aspect-square grid grid-cols-10 gap-1 p-2 bg-black/50 border-2 border-primary/30 rounded-lg">
        {grid.map((row, r) =>
          row.map((cellValue, c) => {
            const cellKey = `${r}-${c}`;
            const isFound = foundCells.includes(cellKey);
            
            return (
              <button
                key={cellKey}
                onClick={() => handleCellClick(r, c)}
                disabled={allFound || isFound}
                className={cn(
                  "flex items-center justify-center rounded-md border text-sm md:text-base font-bold transition-all duration-300",
                  "border-secondary/50 bg-secondary/20 text-muted-foreground hover:bg-secondary/50 hover:border-accent",
                  isFound && "bg-cyan-500/30 border-cyan-400 text-white shadow-[0_0_10px_rgba(0,255,255,0.5)]",
                  allFound && isFound && "animate-pulse"
                )}
              >
                {cellValue}
              </button>
            );
          })
        )}
      </div>

      {allFound && (
        <div className="flex flex-col items-center gap-4 mt-4 animate-fade-in-down">
           <p className="text-2xl text-green-400 font-bold flex items-center gap-2"><Check /> Pattern Complete!</p>
           <p className="text-muted-foreground">Loading next pattern...</p>
        </div>
      )}
    </div>
  );
}
