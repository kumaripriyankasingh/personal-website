import { getAllQuotes } from '@/lib/quotes';
import { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Quotes',
    description: 'A collection of favorite quotes.',
};

export default function QuotesPage() {
  const quotes = getAllQuotes();

  return (
    <div className="container max-w-3xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
      <header className="mb-12">
        <h1 className="text-4xl font-bold tracking-tight text-primary sm:text-5xl font-headline">Quotes</h1>
        <p className="mt-2 text-lg text-muted-foreground">A collection of memorable lines.</p>
      </header>
      <div className="space-y-6 text-lg leading-relaxed text-foreground/90">
        {quotes.map((quote, index) => (
          <div key={index}>
            <p>
              {quote.text}
            </p>
            {quote.author && (
              <p className="text-base text-muted-foreground mt-2">— {quote.author}</p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
