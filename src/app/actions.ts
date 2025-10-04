'use server';

import {
  bookMeeting as bookMeetingFlow,
  BookMeetingInput,
  getAvailableSlots as getAvailableSlotsFlow,
} from '@/ai/flows/book-meeting-flow';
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

  console.log('New contact form submission:', parsed.data);

  return { success: true, message: 'Your message has been sent!' };
}

export async function bookMeeting(input: BookMeetingInput) {
  try {
    const result = await bookMeetingFlow(input);
    if (!result.success) {
      throw new Error(result.error || 'Failed to create calendar event.');
    }
    return { success: true, message: 'Meeting booked successfully.' };
  } catch (e: any) {
    console.error(e);
    return { success: false, message: e.message || 'Failed to book meeting.' };
  }
}

export async function getAvailableSlots(date: Date): Promise<string[]> {
  try {
    const result = await getAvailableSlotsFlow({ date: date.toISOString() });
    return result.slots;
  } catch (e: any) {
    console.error('Error fetching available slots:', e);
    return [];
  }
}
