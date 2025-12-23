'use client';

import { syllabus } from '@/lib/syllabus';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import { ArrowRight, CheckCircle } from 'lucide-react';
import { useGamification } from '@/context/gamification-context';
import { Progress } from '@/components/ui/progress';

const chapterColors = [
  '#4A90E2', '#50E3C2', '#F5A623', '#F8E71C', '#D0021B', '#9013FE',
  '#417505', '#BD10E0', '#7ED321', '#B8E986', '#007BFF', '#FF5733'
];

export default function Home() {
  const { isLessonCompleted } = useGamification();

  return (
    <div className="flex flex-col gap-12">
      <section className="text-center animate-fade-in-down">
        <h1 className="text-5xl font-bold font-headline text-primary tracking-wider">Welcome to Mathventure</h1>
        <p className="mt-4 text-xl text-muted-foreground">Your epic journey into the world of mathematics begins now!</p>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
        {syllabus.map((chapter, index) => {
          const chapterColor = chapterColors[index % chapterColors.length];
          const completedInChapter = chapter.lessons.filter(l => isLessonCompleted(`${chapter.id}-${l.id}`)).length;
          const totalInChapter = chapter.lessons.length;
          const progressPercentage = totalInChapter > 0 ? (completedInChapter / totalInChapter) * 100 : 0;

          return (
            <div
              key={chapter.id}
              className="bg-secondary/20 backdrop-blur-sm border rounded-lg p-4 transition-all duration-300 hover:scale-105 hover:shadow-[0_0_15px_rgba(255,0,0,0.5)]"
              style={{
                '--chapter-color': chapterColor,
                borderColor: 'hsl(var(--primary) / 0.3)',
                boxShadow: '0 0 10px rgba(255,0,0,0.3)',
                animation: `fade-in-up 0.5s ease-out ${0.2 + index * 0.1}s forwards`,
                opacity: 0,
              } as React.CSSProperties}
            >
              <CardHeader className="p-2">
                <div className="flex justify-between items-start">
                  <div>
                    <Badge
                      className="text-white"
                      style={{ backgroundColor: chapterColor }}
                    >
                      {`Chapter ${chapter.id}`}
                    </Badge>
                    <CardTitle className="font-headline text-xl mt-2">{chapter.title}</CardTitle>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-2 flex flex-col gap-2">
                <div className="space-y-3">
                  {chapter.lessons.map((lesson) => {
                      const lessonUniqueId = `${chapter.id}-${lesson.id}`;
                      const isCompleted = isLessonCompleted(lessonUniqueId);
                      return (
                        <Link
                            key={lesson.id}
                            href={`/chapters/${chapter.id}/lessons/${lesson.id}`}
                            className={`block p-3 rounded-md transition-colors ${
                            isCompleted
                                ? 'bg-green-500/10 hover:bg-green-500/20'
                                : 'bg-secondary/50 hover:bg-secondary'
                            }`}
                        >
                            <div className="flex items-center justify-between">
                            <span className={`font-medium ${isCompleted ? 'text-[#39FF14]' : 'text-foreground'}`}>
                                {lesson.title}
                            </span>
                            {isCompleted ? (
                                <CheckCircle className="h-5 w-5 text-[#39FF14]" />
                            ) : (
                                <ArrowRight className="h-5 w-5 text-muted-foreground" />
                            )}
                            </div>
                        </Link>
                      );
                  })}
                </div>
              </CardContent>
              <div className="p-2 mt-2">
                <Progress value={progressPercentage} className="h-2 [&>div]:bg-primary" />
              </div>
            </div>
          );
        })}
      </section>
    </div>
  );
}
