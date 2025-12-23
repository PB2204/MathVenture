'use client';

import { useGamification } from '@/context/gamification-context';
import { Progress } from '@/components/ui/progress';
import { useParams, usePathname } from 'next/navigation';
import { syllabus } from '@/lib/syllabus';
import { Logo } from './logo';
import { CyberBot } from '../ai/cyber-bot';

const XP_PER_LEVEL = 1000;

export function Hud() {
  const { xp } = useGamification();
  const params = useParams();
  const pathname = usePathname();

  const level = Math.floor(xp / XP_PER_LEVEL) + 1;
  const xpInLevel = xp % XP_PER_LEVEL;
  const levelProgress = (xpInLevel / XP_PER_LEVEL) * 100;
  
  let currentChapterTitle = "Mathventure";
  let chapterProgress = 0;
  
  const { isLessonCompleted } = useGamification();

  if (params.chapterId && typeof params.chapterId === 'string') {
    const chapter = syllabus.find(c => c.id === params.chapterId);
    if(chapter) {
      currentChapterTitle = `Chapter ${chapter.id}: ${chapter.title}`;
      const completedLessons = chapter.lessons.filter(l => isLessonCompleted(`${chapter.id}-${l.id}`)).length;
      chapterProgress = (completedLessons / chapter.lessons.length) * 100;
    }
  } else if (pathname === '/') {
      currentChapterTitle = "Main Dashboard";
  }


  return (
    <div className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b border-primary/20">
      {/* Top Left: Power Core */}
      <div className="flex items-center gap-4">
        <div className="relative w-20 h-20">
          <svg className="w-full h-full" viewBox="0 0 100 100">
            <circle
              className="text-primary/10"
              strokeWidth="8"
              stroke="currentColor"
              fill="transparent"
              r="42"
              cx="50"
              cy="50"
            />
            <circle
              className="text-primary animate-xp-pulse"
              strokeWidth="8"
              strokeDasharray={2 * Math.PI * 42}
              strokeDashoffset={2 * Math.PI * 42 * (1 - levelProgress / 100)}
              strokeLinecap="round"
              stroke="currentColor"
              fill="transparent"
              r="42"
              cx="50"
              cy="50"
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="text-xs font-bold text-primary">LVL {level}</span>
            <span className="text-sm font-bold">{xp} XP</span>
          </div>
        </div>
        <Logo />
      </div>

      {/* Top Right: Sector Status */}
      <div className="hidden md:flex flex-col items-end gap-2 text-right">
        <h2 className="font-headline text-lg text-primary">{currentChapterTitle}</h2>
        {params.chapterId && (
            <div className='w-64'>
                <Progress value={chapterProgress} className="h-2 [&>div]:bg-primary" />
            </div>
        )}
      </div>
    </div>
  );
}
