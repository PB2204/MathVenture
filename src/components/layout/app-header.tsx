'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Progress } from '@/components/ui/progress';
import { useGamification } from '@/context/gamification-context';
import { PanelLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';

export function AppHeader() {
  const { progress, xp } = useGamification();
  const pathname = usePathname();
  const isLessonPage = pathname.startsWith('/chapters/');

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 sm:px-6">
       {isLessonPage && (
        <SidebarTrigger className="sm:hidden">
          <PanelLeft />
          <span className="sr-only">Toggle Menu</span>
        </SidebarTrigger>
       )}
      <div className="flex w-full items-center gap-4 md:ml-auto md:gap-2 lg:gap-4">
        <div className="ml-auto flex-1 sm:flex-initial">
          <div className="flex items-center gap-4">
            <div className="w-full min-w-48">
              <div className="mb-1 flex justify-between items-end">
                <span className="text-sm font-medium text-primary">Power Level</span>
                <span className="font-code text-sm font-bold text-primary">{xp} XP</span>
              </div>
              <Progress value={progress} className="h-2 [&>div]:bg-primary" />
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
