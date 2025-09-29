'use server';

import { bookMeeting as bookMeetingFlow, BookMeetingInput } from '@/ai/flows/book-meeting-flow';
import { z } from 'zod';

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

export async function bookMeeting(input: BookMeetingInput) {
  try {
    await bookMeetingFlow(input);
    return { success: true, message: 'Meeting booked! Check your email for the invite.' };
  } catch (e: any) {
    console.error(e);
    return { success: false, message: e.message || 'Failed to book meeting.' };
  }
}
