'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { syllabus } from '@/lib/syllabus';
import { Logo } from './logo';
import { LayoutGrid } from 'lucide-react';

export function AppSidebar() {
  const pathname = usePathname();

  return (
    <Sidebar side="right">
      <SidebarHeader className="flex items-center justify-between border-b">
        <Logo />
        <SidebarTrigger>
          <span className="sr-only">Toggle Menu</span>
        </SidebarTrigger>
      </SidebarHeader>
      <SidebarContent>
        <SidebarMenu>
          <SidebarMenuItem>
            <Link href="/">
              <SidebarMenuButton isActive={pathname === '/'} tooltip="Dashboard">
                <LayoutGrid />
                <span>Dashboard</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-2">
          <Accordion type="single" collapsible className="w-full" defaultValue={`item-${pathname.split('/')[2]}`}>
            {syllabus.map(chapter => (
              <AccordionItem key={chapter.id} value={`item-${chapter.id}`}>
                <AccordionTrigger className="text-sm font-medium hover:no-underline px-3 py-2 rounded-md transition-colors hover:bg-sidebar-accent focus:bg-sidebar-accent">
                  {`Chapter ${chapter.id}: ${chapter.title}`}
                </AccordionTrigger>
                <AccordionContent>
                  <SidebarMenu className="py-2 pl-4">
                    {chapter.lessons.map(lesson => {
                      const lessonPath = `/chapters/${chapter.id}/lessons/${lesson.id}`;
                      const lessonUniqueId = `${chapter.id}-${lesson.id}`;
                      return (
                        <SidebarMenuItem key={lessonUniqueId}>
                          <Link href={lessonPath}>
                            <SidebarMenuButton
                              variant="ghost"
                              isActive={pathname === lessonPath}
                              className="justify-start h-auto py-1.5"
                            >
                              {lesson.title}
                            </SidebarMenuButton>
                          </Link>
                        </SidebarMenuItem>
                      );
                    })}
                  </SidebarMenu>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}
