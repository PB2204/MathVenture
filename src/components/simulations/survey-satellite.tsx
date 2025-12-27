
'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { useGamification } from '@/context/gamification-context';
import { Check, Loader2, RefreshCw, BarChart, Bug, Ghost, Rocket, View, Eye, Scan, PencilRuler } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { Chapter, Lesson } from '@/lib/syllabus';


const CREATURE_TYPES = [
  { name: 'Cyber-Bugs', color: '#39FF14', Icon: Bug },
  { name: 'Data-Phantoms', color: '#00FFFF', Icon: Ghost },
  { name: 'Rocket-Shrimps', color: '#FF00FF', Icon: Rocket },
];

const MIN_CREATURES = 10;
const MAX_CREATURES_TOTAL = 20;

type Creature = {
  id: number;
  typeIndex: number;
  counted: boolean;
};

const generateCreatures = (): Creature[] => {
  const count = Math.floor(Math.random() * (MAX_CREATURES_TOTAL - MIN_CREATURES + 1)) + MIN_CREATURES;
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    typeIndex: Math.floor(Math.random() * CREATURE_TYPES.length),
    counted: false,
  }));
};

const TallyMarks = ({ count, color }: { count: number, color: string }) => {
    const groupsOfFive = Math.floor(count / 5);
    const remainder = count % 5;
  
    return (
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        {Array.from({ length: groupsOfFive }).map((_, i) => (
          <svg key={i} width="30" height="24" viewBox="0 0 30 24" className="stroke-current" style={{ color: color }}>
            <path d="M2 2 L 2 22" strokeWidth="3" />
            <path d="M8 2 L 8 22" strokeWidth="3" />
            <path d="M14 2 L 14 22" strokeWidth="3" />
            <path d="M20 2 L 20 22" strokeWidth="3" />
            <path d="M26 2 L 4 22" strokeWidth="3" />
          </svg>
        ))}
        <div className="flex gap-x-1.5">
          {Array.from({ length: remainder }).map((_, i) => (
            <svg key={i} width="4" height="24" viewBox="0 0 4 24" className="stroke-current" style={{ color: color }}>
                <path d="M2 2 L 2 22" strokeWidth="3" />
            </svg>
          ))}
        </div>
      </div>
    );
  };

type SurveySatelliteProps = {
  lesson: Lesson;
  chapter: Chapter;
};

export default function SurveySatellite({ lesson, chapter }: SurveySatelliteProps) {
  const [creatures, setCreatures] = useState<Creature[]>([]);
  const [stage, setStage] = useState<'counting' | 'graphing'>('counting');
  const { addXp, addLog } = useGamification();
  const [key, setKey] = useState(Date.now());

  const startNewSurvey = useCallback(() => {
    setCreatures(generateCreatures());
    setStage('counting');
    setKey(Date.now());
  }, []);

  useEffect(() => {
    startNewSurvey();
  }, [startNewSurvey]);

  const handleCreatureClick = (creatureId: number) => {
    if (stage !== 'counting') return;

    setCreatures(prev => {
      const creature = prev.find(c => c.id === creatureId);
      if (!creature || creature.counted) return prev;

      const newCreatures = prev.map(c => 
        c.id === creatureId ? { ...c, counted: true } : c
      );
      
      const allCounted = newCreatures.every(c => c.counted);
      if(allCounted) {
        addXp(15);
        addLog({
            chapter: chapter.title,
            lesson: lesson.title,
            question: "Survey all creatures",
            userAnswer: "All creatures counted",
            isCorrect: true,
        });
        setTimeout(() => setStage('graphing'), 1000);
      }
      return newCreatures;
    });
  };

  const creatureCounts = useMemo(() => {
    const counts = Array(CREATURE_TYPES.length).fill(0);
    creatures.forEach(c => {
      if (c.counted) {
        counts[c.typeIndex]++;
      }
    });
    return counts;
  }, [creatures]);

  const maxCountInGraph = useMemo(() => {
    if (creatureCounts.length === 0) return 1;
    return Math.max(...creatureCounts, 1);
  }, [creatureCounts]);

  const allCreaturesCounted = useMemo(() => creatures.every(c => c.counted), [creatures]);

  if (creatures.length === 0) {
    return <div className="flex justify-center items-center h-full min-h-[300px]"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>;
  }

  return (
    <div key={key} className="flex flex-col lg:flex-row gap-8 p-4 md:p-8 font-code">
      {/* Left Panel: Control & Data */}
      <Card className="lg:w-1/3 bg-transparent border-dashed animate-fade-in-up">
        <CardHeader>
          <CardTitle className="font-headline text-primary flex items-center gap-2"><Scan /> Satellite Control</CardTitle>
          <CardDescription>Scan all specimens and visualize the data.</CardDescription>
        </CardHeader>
        <CardContent>
          {stage === 'counting' && !allCreaturesCounted && (
             <div className="text-center text-cyan-400 p-3 bg-cyan-950/30 rounded-lg">
                <p>Status: Scanning Field</p>
                <p className="text-sm text-cyan-400/70">Click on each creature to log it.</p>
             </div>
          )}
          {allCreaturesCounted && (
             <div className="text-center text-green-400 p-3 bg-green-950/30 rounded-lg animate-fade-in-up">
                <p className="flex items-center justify-center gap-2"><Check /> Scan Complete!</p>
                <p className="text-sm text-green-400/70">
                    {stage === 'counting' ? "Proceeding to visualization..." : "Select a graph type to view data."}
                </p>
             </div>
          )}
          
          <Table className="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Specimen</TableHead>
                <TableHead className="text-right">Count</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {CREATURE_TYPES.map((type, index) => (
                <TableRow key={type.name}>
                  <TableCell className="font-medium flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: type.color, boxShadow: `0 0 8px ${type.color}` }} />
                    <span style={{ color: type.color }}>{type.name}</span>
                  </TableCell>
                  <TableCell className="text-right font-mono text-white text-lg">{creatureCounts[index]}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Button onClick={startNewSurvey} variant="outline" className="w-full mt-4">
             <RefreshCw className="mr-2"/> New Survey
          </Button>
        </CardContent>
      </Card>

      {/* Right Panel: Visualization */}
      <div className="flex-1 animate-fade-in-up" style={{animationDelay: '200ms'}}>
        {stage === 'counting' ? (
          <Card className="min-h-[400px] bg-secondary/20 border-primary/20 p-4 relative flex flex-wrap gap-4 items-center justify-center">
             <CardTitle className="absolute top-4 left-4 text-primary/80 text-lg">Containment Field</CardTitle>
             {creatures.map(c => {
                const TypeIcon = CREATURE_TYPES[c.typeIndex].Icon;
                return (
                    <button key={c.id} onClick={() => handleCreatureClick(c.id)} className={cn("transition-all duration-300 relative", c.counted && "opacity-20")}>
                        <TypeIcon 
                            className="w-10 h-10 md:w-12 md:h-12 transition-transform hover:scale-125" 
                            style={{ color: CREATURE_TYPES[c.typeIndex].color, filter: `drop-shadow(0 0 5px ${CREATURE_TYPES[c.typeIndex].color})`}} 
                        />
                        {c.counted && <Check className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-6 h-6 text-green-400"/>}
                    </button>
                )
             })}
          </Card>
        ) : (
           <Tabs defaultValue="tally" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="tally"><PencilRuler className="mr-2"/> Tally Chart</TabsTrigger>
              <TabsTrigger value="picture"><View className="mr-2"/> Picture Graph</TabsTrigger>
            </TabsList>
            <TabsContent value="tally">
                <Card className="min-h-[400px] bg-secondary/20 border-primary/20 p-4 space-y-4">
                  {CREATURE_TYPES.map((type, index) => (
                      <div key={index} className="flex items-center gap-4">
                          <h3 className="w-40 text-sm font-bold shrink-0" style={{color: type.color}}>{type.name}</h3>
                          <div className="flex-1">
                              <TallyMarks count={creatureCounts[index]} color={type.color} />
                          </div>
                      </div>
                  ))}
                </Card>
            </TabsContent>
            <TabsContent value="picture">
                <Card className="min-h-[400px] bg-secondary/20 border-primary/20 p-4 space-y-4">
                    {CREATURE_TYPES.map((type, index) => {
                         const TypeIcon = type.Icon;
                         return (
                            <div key={index} className="flex items-center gap-4">
                                <h3 className="w-40 text-sm font-bold shrink-0" style={{color: type.color}}>{type.name}</h3>
                                <div className="flex flex-wrap gap-2">
                                    {Array.from({length: creatureCounts[index]}).map((_, i) => (
                                        <TypeIcon key={i} className="w-7 h-7" style={{color: type.color}}/>
                                    ))}
                                </div>
                            </div>
                         )
                    })}
                </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}
