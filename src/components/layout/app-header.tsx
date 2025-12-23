'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Progress } from '@/components/ui/progress';
import { useGamification } from '@/context/gamification-context';
import { Logo } from './logo';
import { PanelLeft } from 'lucide-react';

export function AppHeader() {
  const { progress, xp } = useGamification();

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
       <SidebarTrigger className="sm:hidden">
        <PanelLeft />
        <span className="sr-only">Toggle Menu</span>
      </SidebarTrigger>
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
