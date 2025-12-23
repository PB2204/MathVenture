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
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { syllabus } from '@/lib/syllabus';
import { Logo } from './logo';
import {
  Map,
  Shield,
  BarChart,
  Settings,
  User,
} from 'lucide-react';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useGamification } from '@/context/gamification-context';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';

export function AppSidebar() {
  const pathname = usePathname();
  const { setOpen } = useSidebar();
  const { xp } = useGamification();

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
      <SidebarContent className="flex flex-col">
        {/* Cyber-Pilot Profile */}
        <div className="p-4 space-y-4">
          <div className="flex items-center gap-4">
            <Avatar className="h-16 w-16 border-2 border-primary shadow-glow-primary">
              <AvatarImage src="https://picsum.photos/seed/cyber-pilot/100" data-ai-hint="futuristic robot" />
              <AvatarFallback>
                <User />
              </AvatarFallback>
            </Avatar>
            <div>
              <h3 className="font-bold text-lg">Cyber-Pilot</h3>
              <div className="text-sm text-muted-foreground">Power Level: {xp}</div>
            </div>
          </div>
          <div>
            <div className="flex justify-between items-center text-xs text-muted-foreground mb-1">
              <span>Daily Streak</span>
              <span>3 Days</span>
            </div>
            <Progress value={60} className="h-2 [&>div]:bg-primary" />
          </div>
        </div>

        <Separator className="my-2 bg-border/50"/>

        {/* Command Center Menu */}
        <div className="flex-1 overflow-y-auto">
          <Accordion
            type="single"
            collapsible
            className="w-full"
            defaultValue="mission-log"
          >
            {/* Mission Log */}
            <AccordionItem value="mission-log">
              <AccordionTrigger className="text-base font-medium hover:no-underline px-4 py-3 rounded-md transition-colors hover:bg-sidebar-accent focus:bg-sidebar-accent">
                <div className="flex items-center gap-3">
                  <Map className="text-primary" />
                  <span>Mission Log</span>
                </div>
              </AccordionTrigger>
              <AccordionContent>
                <SidebarMenu className="py-2 pl-8 pr-2">
                  {syllabus.map((chapter) => (
                    <Accordion
                      key={chapter.id}
                      type="single"
                      collapsible
                      className="w-full"
                      defaultValue={
                        pathname.includes(`/chapters/${chapter.id}`)
                          ? `chapter-${chapter.id}`
                          : undefined
                      }
                    >
                      <AccordionItem
                        value={`chapter-${chapter.id}`}
                        className="border-b-0"
                      >
                        <AccordionTrigger className="text-sm font-medium hover:no-underline p-2 rounded-md transition-colors hover:bg-sidebar-accent/50 focus:bg-sidebar-accent/50">
                          {`Chapter ${chapter.id}: ${chapter.title}`}
                        </AccordionTrigger>
                        <AccordionContent className="pl-4 pb-0">
                          <SidebarMenu className="border-l border-primary/20 ml-2">
                            {chapter.lessons.map((lesson) => {
                              const lessonPath = `/chapters/${chapter.id}/lessons/${lesson.id}`;
                              return (
                                <SidebarMenuItem key={lesson.id} className="pl-4">
                                  <Link
                                    href={lessonPath}
                                    onClick={handleLinkClick}
                                    className="w-full"
                                  >
                                    <SidebarMenuButton
                                      variant="ghost"
                                      size="sm"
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
                    </Accordion>
                  ))}
                </SidebarMenu>
              </AccordionContent>
            </AccordionItem>

            {/* The Armory */}
            <AccordionItem value="the-armory">
              <AccordionTrigger className="text-base font-medium hover:no-underline px-4 py-3 rounded-md transition-colors hover:bg-sidebar-accent focus:bg-sidebar-accent" disabled>
                 <div className="flex items-center gap-3">
                    <Shield className="text-primary" />
                    <span>The Armory</span>
                  </div>
              </AccordionTrigger>
            </AccordionItem>

             {/* Data Analysis */}
            <AccordionItem value="data-analysis">
              <AccordionTrigger className="text-base font-medium hover:no-underline px-4 py-3 rounded-md transition-colors hover:bg-sidebar-accent focus:bg-sidebar-accent" disabled>
                <div className="flex items-center gap-3">
                  <BarChart className="text-primary" />
                  <span>Data Analysis</span>
                </div>
              </AccordionTrigger>
            </AccordionItem>
          </Accordion>
        </div>
        
        <Separator className="my-2 bg-border/50"/>

        {/* Neural Link (Settings) */}
        <div className="p-2">
           <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton tooltip="Neural Link" disabled>
                  <Settings className="text-primary" />
                  <span>Neural Link</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
        </div>

      </SidebarContent>
    </Sidebar>
  );
}
