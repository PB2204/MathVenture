import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight } from 'lucide-react';
import Link from 'next/link';

const features = [
  {
    title: 'Interactive Simulations',
    description: 'Engage with math concepts through hands-on simulations that bring abstract ideas to life.',
    icon: '🎮',
  },
  {
    title: 'Gamified Learning',
    description: 'Earn XP, level up, and track your progress as you master new skills. Learning has never been this rewarding.',
    icon: '🏆',
  },
  {
    title: 'AI-Powered Hints',
    description: 'Stuck on a problem? Our Cyber-Bot assistant is here to provide helpful hints and guide you forward.',
    icon: '🤖',
  },
];

export default function Home() {
  return (
    <div className="flex flex-col gap-12 md:gap-16">
      <section className="relative text-center py-16 md:py-24 lg:py-32 overflow-hidden">
        <div className="absolute inset-0 bg-grid-pattern opacity-10 animate-pulse"></div>
        <div className="container relative z-10">
          <h1 className="text-4xl font-headline font-bold tracking-tight lg:text-6xl animate-fade-in-down">
            Welcome to <span className="text-primary">Mathventure</span>
          </h1>
          <p className="mt-4 text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto animate-fade-in-up delay-200">
            An immersive cyber-world where you can conquer the kingdoms of mathematics through gamified learning and AI assistance.
          </p>
          <div className="mt-8 flex gap-4 justify-center animate-fade-in-up delay-400">
            <Button asChild size="lg" className="hover:shadow-glow-primary transition-shadow">
              <Link href="/chapters/1/lessons/1">
                Start Your Journey <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="container">
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="bg-secondary/20 backdrop-blur-sm border-primary/20 text-center"
              style={{ animation: `fade-in-up 0.5s ease-out ${0.5 + index * 0.2}s forwards`, opacity: 0 }}
            >
              <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full h-16 w-16 flex items-center justify-center text-3xl mb-4">
                  {feature.icon}
                </div>
                <CardTitle className="font-headline text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{feature.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
