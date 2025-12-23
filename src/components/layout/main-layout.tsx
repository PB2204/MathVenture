'use client';
import React from 'react';
import { SidebarProvider, SidebarInset } from '@/components/ui/sidebar';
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
        const chapter = syllabus.find(c => c.id === params.chapterId);
        const lesson = chapter?.lessons.find(l => l.id === params.lessonId);
        if (lesson) {
            lessonName = lesson.title;
        }
    }

  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full flex-col">
        <AppSidebar />
        <SidebarInset className="flex flex-col">
          <AppHeader />
          <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
            {children}
          </main>
        </SidebarInset>
        {isLessonPage && <CyberBot lessonName={lessonName} />}
      </div>
    </SidebarProvider>
  );
}
