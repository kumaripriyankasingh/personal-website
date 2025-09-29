import { ContentGenerator } from '@/components/ContentGenerator';

export default function ContentToolPage() {
  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">AI Content Tool</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          Stuck on what to write? Use this AI-powered tool to generate article titles, intros, and outlines for your next
          blog post.
        </p>
      </header>
      <ContentGenerator />
    </div>
  );
}
