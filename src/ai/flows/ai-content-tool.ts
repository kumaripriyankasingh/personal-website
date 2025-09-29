'use server';

/**
 * @fileOverview AI-powered content generation tool.
 *
 * - generateContentIdeas - A function that generates article titles, intros, and section outlines based on a topic.
 * - ContentIdeasInput - The input type for the generateContentIdeas function.
 * - ContentIdeasOutput - The return type for the generateContentIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'zod';

const ContentIdeasInputSchema = z.object({
  topic: z.string().describe('The topic for which content ideas should be generated.'),
});
export type ContentIdeasInput = z.infer<typeof ContentIdeasInputSchema>;

const ContentIdeasOutputSchema = z.object({
  suggestedTitles: z.array(z.string()).describe('A list of suggested article titles.'),
  suggestedIntros: z.array(z.string()).describe('A list of suggested introductory paragraphs.'),
  suggestedOutlines: z.array(z.string()).describe('A list of suggested section outlines.'),
});
export type ContentIdeasOutput = z.infer<typeof ContentIdeasOutputSchema>;

export async function generateContentIdeas(input: ContentIdeasInput): Promise<ContentIdeasOutput> {
  return generateContentIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'contentIdeasPrompt',
  input: {schema: ContentIdeasInputSchema},
  output: {schema: ContentIdeasOutputSchema},
  prompt: `You are a content creation assistant. Generate content ideas based on the given topic.

  Topic: {{{topic}}}

  Provide 3 possible article titles, 3 introductory paragraphs, and 3 possible section outlines. Return as a valid JSON object.
  {
    "suggestedTitles": [],
    "suggestedIntros": [],
    "suggestedOutlines": []
  }`,
});

const generateContentIdeasFlow = ai.defineFlow(
  {
    name: 'generateContentIdeasFlow',
    inputSchema: ContentIdeasInputSchema,
    outputSchema: ContentIdeasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
