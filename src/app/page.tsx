import WorldMap from '@/components/dashboard/world-map';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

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
      <section className="container">
        <Card className="bg-secondary/20 backdrop-blur-sm border-primary/20">
          <CardHeader>
            <CardTitle className="font-headline text-2xl">Mission Dashboard</CardTitle>
          </CardHeader>
          <CardContent>
            <WorldMap />
          </CardContent>
        </Card>
      </section>

      <section className="container">
        <h2 className="text-3xl font-headline font-bold text-center mb-8">
          How It Works
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card
              key={feature.title}
              className="bg-secondary/20 backdrop-blur-sm border-primary/20 text-center"
              style={{
                animation: `fade-in-up 0.5s ease-out ${
                  0.5 + index * 0.2
                }s forwards`,
                opacity: 0,
              }}
            >
              <CardHeader>
                <div className="mx-auto bg-primary/10 rounded-full h-16 w-16 flex items-center justify-center text-3xl mb-4">
                  {feature.icon}
                </div>
                <CardTitle className="font-headline text-xl">
                  {feature.title}
                </CardTitle>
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
