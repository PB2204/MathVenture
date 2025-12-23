'use client';

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarTrigger,
  useSidebar,
} from '@/components/ui/sidebar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { syllabus } from '@/lib/syllabus';
import { Logo } from './logo';
import { Map, Zap, FlaskConical, BarChart, Settings } from 'lucide-react';

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpen } = useSidebar();

  const handleLinkClick = () => {
    setOpen(false);
  };
  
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
            <Link href="/" onClick={handleLinkClick} className="w-full">
              <SidebarMenuButton isActive={pathname === '/'} tooltip="Command Map">
                <Map className="text-primary" />
                <span>Command Map</span>
              </SidebarMenuButton>
            </Link>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Power-Ups (XP)" disabled>
              <Zap className="text-primary" />
              <span>Power-Ups (XP)</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="The Lab" disabled>
              <FlaskConical className="text-primary" />
              <span>The Lab</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="Data Logs" disabled>
              <BarChart className="text-primary" />
              <span>Data Logs</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton tooltip="System Settings" disabled>
              <Settings className="text-primary" />
              <span>System Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
        <div className="px-2 mt-4">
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
                          <Link href={lessonPath} onClick={handleLinkClick} className="w-full">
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
