import { CalendarClient } from '@/components/CalendarClient';

export default function CalendarPage() {
  return (
    <div className="container max-w-5xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">
          Schedule a Meeting
        </h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Let me know when you&apos;re available. Select a date and then choose one or more time slots.
        </p>
      </header>
      <CalendarClient />
    </div>
  );
}
