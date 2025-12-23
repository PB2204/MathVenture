'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { XIcon } from 'lucide-react';

export default function ArrayBuilder() {
  const [rows, setRows] = useState(4);
  const [cols, setCols] = useState(5);
  const [grid, setGrid] = useState<number[][]>(
    Array.from({ length: 4 }, () => Array.from({ length: 5 }, (_, i) => i + 1))
  );

  const handleGenerate = () => {
    const newGrid = Array.from({ length: rows }, () => Array.from({ length: cols }, (_, i) => i + 1));
    setGrid(newGrid);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      <Card className="lg:w-1/3 bg-transparent border-dashed">
        <CardHeader>
          <CardTitle className="font-headline">Controls</CardTitle>
          <CardDescription>Enter values to build the array.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label htmlFor="rows" className="font-medium">Rows</label>
            <Input
              id="rows"
              type="number"
              value={rows}
              onChange={(e) => setRows(Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)))}
              className="font-code"
              max={12}
              min={1}
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="cols" className="font-medium">Columns</label>
            <Input
              id="cols"
              type="number"
              value={cols}
              onChange={(e) => setCols(Math.min(12, Math.max(1, parseInt(e.target.value, 10) || 1)))}
              className="font-code"
              max={12}
              min={1}
            />
          </div>
          <Button onClick={handleGenerate} className="w-full hover:shadow-glow-primary transition-shadow">
            Generate Grid
          </Button>
        </CardContent>
      </Card>
      <div className="flex-1 flex flex-col items-center justify-center rounded-lg p-4">
        <div className="flex items-center gap-4 text-2xl md:text-4xl font-bold font-code text-primary mb-6">
          <span>{rows}</span>
          <XIcon size={32} />
          <span>{cols}</span>
          <span>=</span>
          <span>{rows * cols}</span>
        </div>
        <div 
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {grid.map((row, rowIndex) =>
            row.map((_, colIndex) => (
              <div
                key={`${rowIndex}-${colIndex}`}
                className="aspect-square w-8 h-8 md:w-10 md:h-10 lg:w-12 lg:h-12 flex items-center justify-center rounded-lg bg-primary/20 animate-pulse"
                style={{ animationDelay: `${(rowIndex * cols + colIndex) * 20}ms` }}
              >
                <div className="w-full h-full rounded-md bg-primary/80 shadow-[0_0_8px_hsl(var(--primary))]"></div>
              </div>
            ))
          )}
        </div>
        <p className="mt-6 text-muted-foreground font-code">{rows * cols} Power Cells</p>
      </div>
    </div>
  );
}
