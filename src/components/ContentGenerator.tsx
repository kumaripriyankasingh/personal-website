'use client';

import { useState } from 'react';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { generateIdeas } from '@/app/actions';
import type { ContentIdeasOutput } from '@/ai/flows/ai-content-tool';
import { Loader2 } from 'lucide-react';

const formSchema = z.object({
  topic: z.string().min(5, { message: 'Topic must be at least 5 characters.' }),
});

export function ContentGenerator() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [topic, setTopic] = useState('');
  const [error, setError] = useState('');
  const [results, setResults] = useState<ContentIdeasOutput | null>(null);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = formSchema.safeParse({ topic });
    if (!validation.success) {
      setError(validation.error.errors[0].message);
      return;
    }
    setError('');
    setIsLoading(true);
    setResults(null);

    const result = await generateIdeas({ topic });

    setIsLoading(false);

    if (result.success && result.data) {
      setResults(result.data);
    } else {
      toast({
        variant: 'destructive',
        title: 'Generation Failed',
        description: result.message,
      });
    }
  }

  return (
    <div className="space-y-8">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Textarea
          placeholder="Enter a topic, e.g., 'The future of frontend development'"
          value={topic}
          onChange={e => setTopic(e.target.value)}
          rows={3}
        />
        {error && <p className="text-sm font-medium text-destructive">{error}</p>}
        <Button type="submit" disabled={isLoading}>
          {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {isLoading ? 'Generating...' : 'Generate Ideas'}
        </Button>
      </form>

      {results && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Suggested Titles</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5">
                {results.suggestedTitles.map((title, index) => (
                  <li key={`title-${index}`}>{title}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Suggested Intros</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {results.suggestedIntros.map((intro, index) => (
                  <p key={`intro-${index}`} className="border-l-4 pl-4">
                    {intro}
                  </p>
                ))}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Suggested Outlines</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="list-disc space-y-2 pl-5">
                {results.suggestedOutlines.map((outline, index) => (
                  <li key={`outline-${index}`}>{outline}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
