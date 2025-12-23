'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { XIcon } from 'lucide-react';

export default function ArrayBuilder() {
  const [rows, setRows] = useState(5);
  const [cols, setCols] = useState(4);
  const [grid, setGrid] = useState<number[][]>(
    Array.from({ length: 5 }, () => Array.from({ length: 4 }, (_, i) => i + 1))
  );

  const handleGenerate = () => {
    const newGrid = Array.from({ length: rows }, () => Array.from({ length: cols }, (_, i) => i + 1));
    setGrid(newGrid);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Card className="lg:w-1/3 bg-transparent border-dashed">
        <CardHeader>
          <CardTitle className="font-headline">Array Controls</CardTitle>
          <CardDescription>Enter values to build the foundation.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="rows" className="font-medium text-red-400">Rows (Factors)</label>
            <Input
              id="rows"
              type="number"
              value={rows}
              onChange={(e) => setRows(Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)))}
              className="font-code border-red-500/50"
              max={12}
              min={1}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="cols" className="font-medium text-red-400">Columns (Factors)</label>
            <Input
              id="cols"
              type="number"
              value={cols}
              onChange={(e) => setCols(Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)))}
              className="font-code border-red-500/50"
              max={12}
              min={1}
            />
          </div>
          <Button onClick={handleGenerate} className="w-full bg-red-600 hover:bg-red-500 hover:shadow-[0_0_15px_rgba(255,0,0,0.8)] transition-shadow">
            Generate Grid
          </Button>
        </CardContent>
      </Card>
      <div className="flex-1 flex flex-col items-center justify-center rounded-lg p-4">
        <div className="flex items-center gap-4 text-2xl md:text-4xl font-bold font-code text-red-500 mb-6">
          <span>{rows}</span>
          <XIcon size={32} />
          <span>{cols}</span>
          <span className="text-yellow-400">=</span>
          <span className="text-yellow-400">{rows * cols}</span>
        </div>
        <div 
          className="grid gap-2 p-4 bg-red-950/20 border border-red-500/30 rounded-lg"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {grid.map((row, rowIndex) =>
            row.map((_, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="aspect-square w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-lg bg-red-600/40 animate-pulse"
                style={{ 
                  animationDelay: `${(rowIndex * cols + colIndex) * 20}ms`,
                  animationDuration: '2s'
                }}
              >
                <div className="w-full h-full rounded-md bg-red-500/80 shadow-[0_0_8px_hsl(var(--primary))]"></div>
              </div>
            ))
          )}
        </div>
        <p className="mt-6 text-yellow-400 font-code">{rows * cols} Total Power Cells (Product)</p>
      </div>
    </div>
  );
}
