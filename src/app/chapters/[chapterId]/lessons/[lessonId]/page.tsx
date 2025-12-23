'use client';

import { useParams } from 'next/navigation';
import { syllabus } from '@/lib/syllabus';
import SimulationWrapper from '@/components/simulations/simulation-wrapper';
import { useGamification } from '@/context/gamification-context';
import { Button } from '@/components/ui/button';
import { CheckCircle2 } from 'lucide-react';
import { CyberBot } from '@/components/ai/cyber-bot';

export default function LessonPage() {
  const params = useParams();
  const { chapterId, lessonId } = params;

  const { completeLesson, isLessonCompleted } = useGamification();

  const chapter = syllabus.find(c => c.id === chapterId);
  const lesson = chapter?.lessons.find(l => l.id === lessonId);

  if (!chapter || !lesson) {
    return <div>Lesson not found</div>;
  }

  const lessonUniqueId = `${chapter.id}-${lesson.id}`;
  const alreadyCompleted = isLessonCompleted(lessonUniqueId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold font-headline">{lesson.title}</h1>
          <p className="mt-2 text-muted-foreground">{lesson.description}</p>
        </div>
        <Button
          onClick={() => completeLesson(lessonUniqueId)}
          disabled={alreadyCompleted}
          className="w-full md:w-auto hover:shadow-glow-primary transition-shadow"
        >
          {alreadyCompleted ? (
            <>
              <CheckCircle2 className="mr-2 text-[#39FF14]" /> Completed
            </>
          ) : (
            'Complete Lesson'
          )}
        </Button>
      </div>

      <div className="rounded-lg border bg-secondary/20 p-4 md:p-8 min-h-[400px]">
        <SimulationWrapper lesson={lesson} />
      </div>
      <CyberBot lessonName={lesson.title} />
    </div>
  );
}
