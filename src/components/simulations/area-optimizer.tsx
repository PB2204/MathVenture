
'use client';

import { useState, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { RefreshCw, Zap, Check, Maximize } from 'lucide-react';

type Rectangle = {
  width: number;
  height: number;
  area: number;
};

type Problem = {
  perimeter: number;
  configA: Rectangle;
  configB: Rectangle;
};

const generateProblem = (): Problem => {
  const perimeter = (Math.floor(Math.random() * 6) + 5) * 2; // Even perimeters from 10 to 20
  const halfPerimeter = perimeter / 2;

  let w1, h1, w2, h2;

  // First config: a non-square rectangle
  do {
    w1 = Math.floor(Math.random() * (halfPerimeter - 2)) + 1; // width from 1 to halfP-2
    h1 = halfPerimeter - w1;
  } while (w1 === h1);
  
  // Second config: closer to a square
  w2 = Math.floor(halfPerimeter / 2);
  h2 = halfPerimeter - w2;

  return {
    perimeter,
    configA: { width: w1, height: h1, area: w1 * h1 },
    configB: { width: w2, height: h2, area: w2 * h2 },
  };
};

const RectangleVisual = ({ width, height, area, isOptimized }: { width: number; height: number; area: number; isOptimized: boolean }) => (
  <div className="flex flex-col items-center gap-3">
    <h3 className={cn("text-2xl font-bold text-cyan-300", isOptimized && "text-green-400")}>
      {width}m x {height}m
    </h3>
    <div
      className="bg-secondary/30 rounded-lg border-2 border-primary/20 p-2"
      style={{
        width: `${width * 1.2}rem`,
        height: `${height * 1.2}rem`,
        maxWidth: '15rem',
        maxHeight: '15rem'
      }}
    />
    <p className={cn("text-xl font-bold", isOptimized ? "text-green-400" : "text-white")}>
        Area: {area} m²
    </p>
  </div>
);

export default function AreaOptimizer() {
  const [problem, setProblem] = useState<Problem | null>(null);
  const [stage, setStage] = useState<'initial' | 'optimized' | 'confirmed'>('initial');
  const [key, setKey] = useState(Date.now());
  const { addXp } = useGamification();

  const startNewProblem = useCallback(() => {
    setProblem(generateProblem());
    setStage('initial');
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewProblem();
  }, [startNewProblem]);

  const handleOptimize = () => {
    setStage('optimized');
    addXp(20);
  };

  if (!problem) {
    return <div>Loading...</div>;
  }

  const { perimeter, configA, configB } = problem;

  return (
    <div key={key} className="flex flex-col items-center gap-6 p-4 md:p-8 animate-fade-in-up font-code">
      <div className="text-center">
        <h2 className="text-xl font-bold text-primary tracking-widest uppercase">Area Optimizer</h2>
        <p className="text-muted-foreground">Perimeter fence is fixed at {perimeter}m. Find the configuration with the largest area.</p>
      </div>

      <div className="flex items-center justify-center gap-8 w-full max-w-4xl min-h-[300px]">
        {stage === 'initial' && (
          <div className="animate-fade-in-up">
            <RectangleVisual width={configA.width} height={configA.height} area={configA.area} isOptimized={false} />
          </div>
        )}

        {stage === 'optimized' && (
          <div className="animate-fade-in-up">
             <RectangleVisual width={configB.width} height={configB.height} area={configB.area} isOptimized={true} />
          </div>
        )}
      </div>

      <div className="h-16">
        {stage === 'initial' && (
          <Button onClick={handleOptimize} size="lg" className="animate-xp-pulse">
            <Maximize className="mr-2"/>
            Optimize Configuration
          </Button>
        )}
        {stage === 'optimized' && (
          <div className="mt-4 flex flex-col items-center gap-3 text-center animate-fade-in-up">
            <p className="text-xl text-green-400">Configuration Optimized! Area Increased!</p>
            <Button onClick={startNewProblem} variant="outline" className="mt-2">
              <RefreshCw className="mr-2" /> New Mission
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
