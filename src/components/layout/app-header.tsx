'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { PanelLeft } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { Logo } from './logo';

export function AppHeader() {
  const pathname = usePathname();
  const isLessonPage = pathname.startsWith('/chapters/');

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 sm:px-6">
      <div className="flex w-full items-center gap-4">
        {!isLessonPage && <Logo />}
        {isLessonPage && (
          <SidebarTrigger className="sm:hidden">
            <PanelLeft />
            <span className="sr-only">Toggle Menu</span>
          </SidebarTrigger>
        )}
      </div>
    </header>
  );
}
