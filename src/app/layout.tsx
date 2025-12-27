'use client';

import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { GamificationProvider } from '@/context/gamification-context';
import { Hud } from '@/components/layout/hud';
import { useState } from 'react';
import { HistoryLog } from '@/components/layout/history-log';
import { LevelUpAnimation } from '@/components/effects/level-up-animation';

// export const metadata: Metadata = {
//   title: 'Mathventure',
//   description: 'An immersive math learning adventure.',
// };

const mockLogs = [
  { id: 1, chapter: 'Chapter 3: Array Architect', question: 'What is 5 x 4?', userAnswer: '20', timestamp: '27 Dec 2025 | 10:45 AM' },
  { id: 2, chapter: 'Chapter 1: Rounding Radar', question: 'Round 345 to the nearest 100.', userAnswer: '300', timestamp: '27 Dec 2025 | 10:42 AM' },
  { id: 3, chapter: 'Chapter 8: Fraction Slicer', question: 'Show the fraction 2/3.', userAnswer: 'Correct Model', timestamp: '26 Dec 2025 | 03:15 PM' },
  { id: 4, chapter: 'Chapter 6: Inverse Invaders', question: 'What is 45 / 9?', userAnswer: '5', timestamp: '26 Dec 2025 | 03:12 PM' },
  { id: 5, chapter: 'Chapter 11: Perimeter Patrol', question: 'Perimeter of a 5x5 square?', userAnswer: '20', timestamp: '25 Dec 2025 | 11:00 AM' },
  { id: 6, chapter: 'Chapter 2: Data Detective', question: 'How many more blue than red?', userAnswer: '3', timestamp: '25 Dec 2025 | 10:55 AM' },
];


export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [isHistoryLogOpen, setIsHistoryLogOpen] = useState(false);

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
            <LevelUpAnimation />
            <div className="flex min-h-screen w-full flex-col bg-transparent">
              <Hud onHistoryClick={() => setIsHistoryLogOpen(true)} />
              <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8 pt-48 md:pt-28">
                {children}
              </main>
            </div>
          <Toaster />
          <HistoryLog logs={mockLogs} isOpen={isHistoryLogOpen} onClose={() => setIsHistoryLogOpen(false)} />
        </GamificationProvider>
      </body>
    </html>
  );
}
