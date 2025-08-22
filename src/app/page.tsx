import { PcBuilder } from '@/components/PcBuilder';
import { Hammer } from 'lucide-react';

export default function Home() {
  return (
    <main className="container mx-auto px-4 py-8 md:py-16">
      <div className="flex flex-col items-center text-center mb-12">
        <div className="mb-4 flex items-center gap-4">
          <Hammer className="h-12 w-12 text-primary" />
          <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tighter text-accent">
            PC Builder's Forge
          </h1>
        </div>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Craft your perfect PC from the ground up. Select your components, see the cost in real-time, and get an AI-powered recommendation for your power supply.
        </p>
      </div>
      <PcBuilder />
    </main>
  );
}
