import WorldMap from '@/components/dashboard/world-map';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Home() {
  return (
    <div className="flex flex-col gap-8">
      <div className="text-center">
        <h1 className="text-4xl font-headline font-bold tracking-tight lg:text-5xl">
          Welcome to Mathventure
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Select a Cyber-Kingdom to begin your journey!
        </p>
      </div>
      <Card className="bg-secondary/10 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="font-headline">World Map</CardTitle>
        </CardHeader>
        <CardContent>
          <WorldMap />
        </CardContent>
      </Card>
    </div>
  );
}
