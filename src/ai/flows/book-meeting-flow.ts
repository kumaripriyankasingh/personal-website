'use server';
/**
 * @fileOverview A flow for booking a meeting.
 *
 * - bookMeeting - A function that books a meeting.
 * - BookMeetingInput - The input type for the bookMeeting function.
 * - BookMeetingOutput - The return type for the bookMeeting function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const BookMeetingInputSchema = z.object({
  name: z.string().describe('The name of the person booking the meeting.'),
  email: z.string().email().describe('The email of the person booking the meeting.'),
  date: z.string().describe('The date of the meeting.'),
  slots: z.array(z.string()).describe('The time slots for the meeting.'),
});
export type BookMeetingInput = z.infer<typeof BookMeetingInputSchema>;

const BookMeetingOutputSchema = z.object({
  success: z.boolean(),
});
export type BookMeetingOutput = z.infer<typeof BookMeetingOutputSchema>;

function parseTime(time: string) {
  const [hour, minute] = time.split(':').map(Number);
  return { hour, minute };
}

export async function bookMeeting(input: BookMeetingInput): Promise<BookMeetingOutput> {
  return bookMeetingFlow(input);
}

const createCalendarEvent = ai.defineTool(
  {
    name: 'createCalendarEvent',
    description: 'Creates a Google Calendar event.',
    inputSchema: z.object({
      summary: z.string().describe('The summary or title of the event.'),
      description: z.string().describe('The description of the event.'),
      start: z.string().describe('The start time of the event in ISO 8601 format.'),
      end: z.string().describe('The end time of the event in ISO 8601 format.'),
      attendees: z.array(z.string().email()).describe('A list of attendee emails.'),
    }),
    outputSchema: z.object({
      success: z.boolean(),
      htmlLink: z.string().url(),
    }),
  },
  async (input) => {
    // This is a placeholder. In a real application, you would integrate with the
    // Google Calendar API to create an event.
    console.log('Creating calendar event:', input);
    return {
      success: true,
      htmlLink: 'https://www.google.com/calendar', // Placeholder link
    };
  }
);


const bookMeetingFlow = ai.defineFlow(
  {
    name: 'bookMeetingFlow',
    inputSchema: BookMeetingInputSchema,
    outputSchema: BookMeetingOutputSchema,
  },
  async (input) => {
    const meetingDate = new Date(input.date);
    const startTimeStr = input.slots[0].split(' - ')[0];
    const endTimeStr = input.slots[input.slots.length - 1].split(' - ')[1];
    
    const { hour: startHour, minute: startMinute } = parseTime(startTimeStr);
    const { hour: endHour, minute: endMinute } = parseTime(endTimeStr);

    const startDateTime = new Date(meetingDate.getFullYear(), meetingDate.getMonth(), meetingDate.getDate(), startHour, startMinute);
    const endDateTime = new Date(meetingDate.getFullYear(), meetingDate.getMonth(), meetingDate.getDate(), endHour, endMinute);

    const result = await createCalendarEvent({
      summary: `Meeting with ${input.name}`,
      description: 'Meeting booked via website.',
      start: startDateTime.toISOString(),
      end: endDateTime.toISOString(),
      attendees: [input.email],
    });

    if (!result.success) {
      throw new Error('Failed to create calendar event.');
    }
    
    return { success: true };
  }
);
