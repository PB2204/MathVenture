'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { XIcon, RefreshCw } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';

const GRID_SIZE = 12;

const generateTarget = () => {
    const rows = Math.floor(Math.random() * 8) + 3; // 3-10
    const cols = Math.floor(Math.random() * 8) + 3; // 3-10
    return { rows, cols };
}

export default function AreaArchitect() {
  const [target, setTarget] = useState(generateTarget());
  const [isDragging, setIsDragging] = useState(false);
  const [startCell, setStartCell] = useState<{ row: number; col: number } | null>(null);
  const [endCell, setEndCell] = useState<{ row: number; col: number } | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { addXp } = useGamification();

  const handleMouseDown = (row: number, col: number) => {
    if (isCorrect) return;
    setIsDragging(true);
    setStartCell({ row, col });
    setEndCell({ row, col });
    setIsCorrect(null);
  };

  const handleMouseUp = () => {
    if (!isDragging || !startCell || !endCell) return;
    setIsDragging(false);
    
    const selectedRows = Math.abs(endCell.row - startCell.row) + 1;
    const selectedCols = Math.abs(endCell.col - startCell.col) + 1;

    if ((selectedRows === target.rows && selectedCols === target.cols) || (selectedRows === target.cols && selectedCols === target.rows)) {
        setIsCorrect(true);
        addXp(20);
    } else {
        setIsCorrect(false);
        setTimeout(() => {
            setStartCell(null);
            setEndCell(null);
            setIsCorrect(null);
        }, 1000);
    }
  };

  const handleMouseMove = (row: number, col: number) => {
    if (isDragging) {
      setEndCell({ row, col });
    }
  };

  const handleNewProblem = () => {
      setTarget(generateTarget());
      setStartCell(null);
      setEndCell(null);
      setIsCorrect(null);
      setIsDragging(false);
  }

  const getSelectedCells = () => {
    if (!startCell || !endCell) {
      return { minRow: -1, maxRow: -1, minCol: -1, maxCol: -1, rows: 0, cols: 0 };
    }
    const minRow = Math.min(startCell.row, endCell.row);
    const maxRow = Math.max(startCell.row, endCell.row);
    const minCol = Math.min(startCell.col, endCell.col);
    const maxCol = Math.max(startCell.col, endCell.col);
    return { minRow, maxRow, minCol, maxCol, rows: maxRow - minRow + 1, cols: maxCol - minCol + 1 };
  };

  const { minRow, maxRow, minCol, maxCol, rows, cols } = getSelectedCells();

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Card className="lg:w-1/3 bg-transparent border-dashed">
        <CardHeader>
          <CardTitle className="font-headline">Area Architect</CardTitle>
          <CardDescription>Drag the grid to create the target data center floor plan.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
            <div className="text-center bg-secondary/30 p-4 rounded-lg">
                <p className="text-muted-foreground">Target Area (Length x Width)</p>
                <p className="text-4xl font-bold font-code text-primary">
                    {target.rows} <XIcon className="inline-block h-6 w-6"/> {target.cols}
                </p>
            </div>

            {isCorrect !== null && (
                <div className={cn(
                    "p-3 rounded-lg text-center animate-fade-in-up",
                    isCorrect ? "bg-green-950/50 text-green-400" : "bg-red-950/50 text-red-400 animate-shake"
                )}>
                    {isCorrect ? "Correct! Floor plan finalized!" : "Incorrect dimensions. Try again."}
                </div>
            )}
            
            <Button onClick={handleNewProblem} className="w-full">
                <RefreshCw className="mr-2"/>
                New Floor Plan
            </Button>
        </CardContent>
      </Card>
      <div className="flex-1 flex flex-col items-center justify-center rounded-lg p-4">
        <div className="flex items-center gap-4 text-2xl md:text-4xl font-bold font-code text-cyan-400 mb-6">
          <span>{rows}</span>
          <XIcon size={32} />
          <span>{cols}</span>
          <span className="text-yellow-400">=</span>
          <span className="text-yellow-400">{rows * cols}</span>
        </div>
        <div 
          ref={gridRef}
          className="grid gap-1 p-2 bg-cyan-950/20 border border-cyan-500/30 rounded-lg cursor-crosshair"
          style={{ gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(0, 1fr))` }}
          onMouseUp={handleMouseUp}
          onMouseLeave={() => isDragging && handleMouseUp()}
        >
          {Array.from({ length: GRID_SIZE }).map((_, rowIndex) =>
            Array.from({ length: GRID_SIZE }).map((_, colIndex) => {
              const isSelected =
                rowIndex >= minRow &&
                rowIndex <= maxRow &&
                colIndex >= minCol &&
                colIndex <= maxCol;

              return (
                <div
                  key={`${rowIndex}-${colIndex}`}
                  className={cn(
                    "aspect-square w-6 h-6 md:w-7 md:h-7 lg:w-8 lg:h-8 flex items-center justify-center rounded-sm border border-cyan-900/30 transition-colors duration-150",
                    isSelected && "bg-cyan-600/40 border-cyan-500",
                    isCorrect && isSelected && "animate-pulse-bright-cyan"
                  )}
                  onMouseDown={() => handleMouseDown(rowIndex, colIndex)}
                  onMouseEnter={() => handleMouseMove(rowIndex, colIndex)}
                >
                  <div className={cn(
                    "w-full h-full rounded-sm transition-all",
                    isSelected && "bg-cyan-500/50 shadow-[0_0_8px_hsl(var(--accent))]"
                    )} />
                </div>
              );
            })
          )}
        </div>
        <p className="mt-6 text-yellow-400 font-code">{rows * cols} Total Square Units (Area)</p>
      </div>

       <style jsx>{`
        @keyframes pulse-bright-cyan {
          0%, 100% { 
            background-color: rgba(0, 255, 255, 0.7);
            box-shadow: 0 0 15px rgba(0, 255, 255, 0.8);
          }
          50% { 
            background-color: rgba(150, 255, 255, 0.9);
            box-shadow: 0 0 25px rgba(150, 255, 255, 1);
          }
        }
        .animate-pulse-bright-cyan {
          animation: pulse-bright-cyan 1.5s ease-in-out infinite;
        }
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
