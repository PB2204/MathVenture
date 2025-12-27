'use client';

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { GamificationProvider, useGamification } from '@/context/gamification-context';
import { Hud } from '@/components/layout/hud';
import { useState } from 'react';
import { HistoryLog } from '@/components/layout/history-log';
import { LevelUpAnimation } from '@/components/effects/level-up-animation';

// This component now handles the logic for displaying the HistoryLog
function AppLayout({ children }: { children: React.ReactNode }) {
  const [isHistoryLogOpen, setIsHistoryLogOpen] = useState(false);
  const { logs } = useGamification(); // Get logs from the context

  return (
    <>
      <LevelUpAnimation />
      <div className="flex min-h-screen w-full flex-col bg-transparent">
        <Hud onHistoryClick={() => setIsHistoryLogOpen(true)} />
        <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 pt-48 md:pt-28">
          {children}
        </main>
      </div>
      <Toaster />
      <HistoryLog logs={logs} isOpen={isHistoryLogOpen} onClose={() => setIsHistoryLogOpen(false)} />
    </>
  );
}


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <head>
        <title>Mathventure</title>
        <meta name="description" content="An immersive math learning adventure." />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=PT+Sans:wght@400;700&family=JetBrains+Mono:wght@400;700;900&display=swap" rel="stylesheet" />
      </head>
      <body className="font-body antialiased">
        <div className="fixed inset-0 -z-10 h-full w-full bg-grid-pattern"></div>
        <div className="fixed inset-0 -z-10 h-full w-full bg-radial-gradient"></div>
        <GamificationProvider>
          <AppLayout>{children}</AppLayout>
        </GamificationProvider>
      </body>
    </html>
  );
}
