'use client';
import React from 'react';
import { AppSidebar } from '@/components/layout/app-sidebar';
import { AppHeader } from '@/components/layout/app-header';
import { CyberBot } from '@/components/ai/cyber-bot';
import { useParams, usePathname } from 'next/navigation';
import { syllabus } from '@/lib/syllabus';

export function MainLayout({ children }: { children: React.ReactNode }) {
    const pathname = usePathname();
    const params = useParams();
    const isLessonPage = pathname.startsWith('/chapters/');
    
    let lessonName = "General";
    if (isLessonPage && params.chapterId && params.lessonId) {
        const chapter = syllabus.find(c => c.id === String(params.chapterId));
        const lesson = chapter?.lessons.find(l => l.id === String(params.lessonId));
        if (lesson) {
            lessonName = lesson.title;
        }
    }

  if (isLessonPage) {
    return (
        <div className="flex min-h-screen w-full flex-col bg-background">
          <AppSidebar />
          <div className="flex flex-col sm:gap-4 sm:py-4 sm:pl-14">
            <AppHeader />
            <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
                {children}
            </main>
            <CyberBot lessonName={lessonName} />
          </div>
        </div>
      );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <div className="flex flex-col">
        <AppHeader />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
