'use client';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { Logo } from './logo';

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background/80 backdrop-blur-sm px-4 sm:px-6">
      <div className="flex items-center gap-4">
        <Logo />
      </div>
      <div className="ml-auto">
        <SidebarTrigger>
          <span className="sr-only">Toggle Menu</span>
        </SidebarTrigger>
      </div>
    </header>
  );
}
