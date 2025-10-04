import { CalendarClient } from '@/components/CalendarClient';

export default function CalendarPage() {
  return (
    <div className="container max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">
          Book a 30-min Call
        </h1>
        <p className="mt-4 text-lg text-muted-foreground max-w-2xl mx-auto">
          I'm always open to connecting with new people. Select a day and time that works for you. I'm looking forward to our conversation!
        </p>
      </header>
      <CalendarClient />
    </div>
  );
}
