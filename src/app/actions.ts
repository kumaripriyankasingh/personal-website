'use server';

import { z } from 'zod';
import { generateContentIdeas, ContentIdeasInput } from '@/ai/flows/ai-content-tool';

export async function handleContactForm(data: unknown) {
  const schema = z.object({
    name: z.string().min(2),
    email: z.string().email(),
    message: z.string().min(10),
  });

  const parsed = schema.safeParse(data);

  if (!parsed.success) {
    return { success: false, message: 'Invalid data' };
  }

  // In a real app, you'd send an email or save to a database.
  console.log('New contact form submission:', parsed.data);

  return { success: true, message: 'Your message has been sent!' };
}

export async function handleCalendarSubmit(data: { date: Date | undefined; slots: string[] }) {
  if (!data.date || data.slots.length === 0) {
    return { success: false, message: 'Please select a date and at least one time slot.' };
  }

  // In a real app, you'd save this to a database or calendar API.
  console.log('New meeting availability submission:', data);

  return { success: true, message: 'Your availability has been submitted!' };
}

export async function generateIdeas(input: ContentIdeasInput) {
  try {
    const output = await generateContentIdeas(input);
    return { success: true, data: output };
  } catch (error) {
    console.error('AI content generation failed:', error);
    return { success: false, message: 'An error occurred while generating ideas. Please try again.' };
  }
}
