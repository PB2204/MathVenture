'use client';

import { useParams } from 'next/navigation';
import { syllabus } from '@/lib/syllabus';
import SimulationWrapper from '@/components/simulations/simulation-wrapper';
import { CyberBot } from '@/components/ai/cyber-bot';

export default function LessonPage() {
  const params = useParams();
  const { chapterId, lessonId } = params;

  const chapter = syllabus.find(c => c.id === chapterId);
  const lesson = chapter?.lessons.find(l => l.id === lessonId);

  if (!chapter || !lesson) {
    return <div>Lesson not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col">
        <h1 className="text-4xl font-bold font-headline">{lesson.title}</h1>
        <p className="mt-2 text-muted-foreground">{lesson.description}</p>
      </div>

      <div className="rounded-lg border bg-secondary/20 p-4 md:p-8 min-h-[400px]">
        <SimulationWrapper chapter={chapter} lesson={lesson} />
      </div>
      <CyberBot lessonName={lesson.title} />
    </div>
  );
}
