'use server';
/**
 * @fileOverview A flow for booking a 30-minute Google Meet call.
 * - bookMeeting: Books a meeting and creates a Google Calendar event.
 * - getAvailableSlots: Returns available time slots for a given day.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { google } from 'googleapis';
import {
  add,
  eachMinuteOfInterval,
  endOfDay,
  format,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
  set,
} from 'date-fns';
import { toDate, formatInTimeZone } from 'date-fns-tz';

// //////////////////////////////////////////////////////////////////////////////
// Admin Configuration
// //////////////////////////////////////////////////////////////////////////////

const ADMIN_EMAIL = process.env.GOOGLE_CALENDAR_ADMIN_EMAIL;
const TIME_ZONE = 'Asia/Kolkata'; // IMPORTANT: Set your timezone
const AVAILABILITY = {
  // All times in 24-hour format, in the TIME_ZONE above.
  Monday: [{ start: '19:00', end: '20:30' }],
  Tuesday: [{ start: '19:00', end: '20:30' }],
  Wednesday: [],
  Thursday: [],
  Friday: [{ start: '19:00', end: '20:30' }],
  Saturday: [],
  Sunday: [],
  // Add other days as needed, e.g., 'Tuesday': [], 'Thursday': [...]
};

const MEETING_DURATION_MINUTES = 30;
const BUFFER_MINUTES = 15;
const MIN_NOTICE_HOURS = 12;
const MAX_BOOKING_DAYS = 21;

// //////////////////////////////////////////////////////////////////////////////
// Schemas
// //////////////////////////////////////////////////////////////////////////////

const BookMeetingInputSchema = z.object({
  name: z.string().describe("The visitor's name."),
  email: z.string().email().describe("The visitor's email."),
  slot: z.date().describe('The chosen meeting time slot (ISO 8601).'),
});
type BookMeetingInput = z.infer<typeof BookMeetingInputSchema>;

const BookMeetingOutputSchema = z.object({
  success: z.boolean(),
  error: z.string().optional(),
});
type BookMeetingOutput = z.infer<typeof BookMeetingOutputSchema>;

const GetAvailableSlotsInputSchema = z.object({
  date: z.string().describe('The date to check for availability (ISO 8601).'),
});
type GetAvailableSlotsInput = z.infer<typeof GetAvailableSlotsInputSchema>;

const GetAvailableSlotsOutputSchema = z.object({
  slots: z.array(z.string()).describe('Array of available slot start times (ISO 8601).'),
});
type GetAvailableSlotsOutput = z.infer<typeof GetAvailableSlotsOutputSchema>;

// //////////////////////////////////////////////////////////////////////////////
// Google Calendar API Authentication
// //////////////////////////////////////////////////////////////////////////////

function checkCalendarConfig() {
    if (!ADMIN_EMAIL) {
      throw new Error(
        'Admin email (GOOGLE_CALENDAR_ADMIN_EMAIL) is not configured in environment variables. This is required to check for busy times.'
      );
    }
    if (
      !process.env.GOOGLE_API_CLIENT_EMAIL ||
      !process.env.GOOGLE_API_PRIVATE_KEY
    ) {
      throw new Error(
        'Google API credentials (GOOGLE_API_CLIENT_EMAIL, GOOGLE_API_PRIVATE_KEY) are not set in environment variables. This is required for Google Calendar integration.'
      );
    }
  }
  
  async function getGoogleAuth() {
    checkCalendarConfig();
    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: process.env.GOOGLE_API_CLIENT_EMAIL!,
        private_key: process.env.GOOGLE_API_PRIVATE_KEY!.replace(/\\n/g, '\n'),
      },
      scopes: ['https://www.googleapis.com/auth/calendar'],
    });
    return auth.getClient();
  }

// //////////////////////////////////////////////////////////////////////////////
// Public-facing Functions
// //////////////////////////////////////////////////////////////////////////////

export async function bookMeeting(
  input: BookMeetingInput
): Promise<BookMeetingOutput> {
  return bookMeetingFlow(input);
}

export async function getAvailableSlots(
  input: GetAvailableSlotsInput
): Promise<GetAvailableSlotsOutput> {
  return getAvailableSlotsFlow(input);
}

// //////////////////////////////////////////////////////////////////////////////
// Genkit Flows
// //////////////////////////////////////////////////////////////////////////////

const bookMeetingFlow = ai.defineFlow(
  {
    name: 'bookMeetingFlow',
    inputSchema: BookMeetingInputSchema,
    outputSchema: BookMeetingOutputSchema,
  },
  async (input) => {
    try {
      checkCalendarConfig(); // This will throw if config is missing
      const auth = await getGoogleAuth();
      const calendar = google.calendar({ version: 'v3', auth });

      const startTime = input.slot;
      const endTime = add(startTime, { minutes: MEETING_DURATION_MINUTES });
      
      const event = {
        summary: `30 Min Call with ${input.name}`,
        description: `A 30-minute meeting booked via the website.`,
        start: {
          dateTime: startTime.toISOString(),
          timeZone: TIME_ZONE,
        },
        end: {
          dateTime: endTime.toISOString(),
          timeZone: TIME_ZONE,
        },
        attendees: [
          { email: ADMIN_EMAIL!, responseStatus: 'accepted' },
          { email: input.email, responseStatus: 'needsAction' },
        ],
        conferenceData: {
          createRequest: {
            requestId: `booking-${input.email}-${Date.now()}`,
            conferenceSolutionKey: {
              type: 'hangoutsMeet',
            },
          },
        },
      };

      await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
        conferenceDataVersion: 1,
        sendUpdates: 'all',
      });
      
      return { success: true };
    } catch (error: any) {
      console.error('Google Calendar API error:', error);
      return {
        success: false,
        error: error.message || 'Failed to create Google Calendar event.',
      };
    }
  }
);


const getAvailableSlotsFlow = ai.defineFlow(
  {
    name: 'getAvailableSlotsFlow',
    inputSchema: GetAvailableSlotsInputSchema,
    outputSchema: GetAvailableSlotsOutputSchema,
  },
  async ({ date }) => {
    checkCalendarConfig();

    // 1. Establish key date objects, all timezone-aware.
    const selectedDate = toDate(date, { timeZone: TIME_ZONE });
    const dayOfWeek = formatInTimeZone(selectedDate, TIME_ZONE, 'EEEE') as keyof typeof AVAILABILITY;
    const nowInTargetTz = toDate(new Date().toISOString(), { timeZone: TIME_ZONE });
    const minBookingTime = add(nowInTargetTz, { hours: MIN_NOTICE_HOURS });

    // 2. Get availability rules for the selected day.
    const dayAvailability = AVAILABILITY[dayOfWeek] || [];
    if (dayAvailability.length === 0) {
      return { slots: [] };
    }

    // 3. Fetch busy times from Google Calendar for the selected day.
    const auth = await getGoogleAuth();
    const calendar = google.calendar({ version: 'v3', auth });
    
    const startOfSelectedDay = startOfDay(selectedDate);
    const endOfSelectedDay = endOfDay(selectedDate);

    const busyTimesResponse = await calendar.freebusy.query({
      requestBody: {
        timeMin: startOfSelectedDay.toISOString(),
        timeMax: endOfSelectedDay.toISOString(),
        timeZone: TIME_ZONE,
        items: [{ id: 'primary' }],
      },
    });

    // 4. Create buffered intervals for all busy slots.
    const busySlots = busyTimesResponse.data.calendars?.primary.busy || [];
    const busyIntervals = busySlots.map(b => ({
      start: add(parseISO(b.start!), { minutes: -BUFFER_MINUTES }),
      end: add(parseISO(b.end!), { minutes: BUFFER_MINUTES }),
    }));

    // 5. Generate all possible slots based on AVAILABILITY rules.
    const allPossibleSlots: Date[] = [];
    
    dayAvailability.forEach(({ start, end }) => {
      const [startHour, startMinute] = start.split(':').map(Number);
      const [endHour, endMinute] = end.split(':').map(Number);

      // Create timezone-aware start and end Date objects for the interval
      const intervalStart = set(selectedDate, { hours: startHour, minutes: startMinute, seconds: 0, milliseconds: 0 });
      const intervalEnd = set(selectedDate, { hours: endHour, minutes: endMinute, seconds: 0, milliseconds: 0 });

      // Generate potential slots within this interval
      const potentialSlots = eachMinuteOfInterval(
        { start: intervalStart, end: add(intervalEnd, { minutes: -MEETING_DURATION_MINUTES }) },
        { step: 15 } // Use a smaller step to not miss slots due to buffer
      );
      allPossibleSlots.push(...potentialSlots);
    });

    // 6. Filter slots to find what is truly available.
    const availableSlots = allPossibleSlots.filter(slotStart => {
      const slotEnd = add(slotStart, { minutes: MEETING_DURATION_MINUTES });
      
      // Filter out slots that start too soon (before min notice period).
      if (isBefore(slotStart, minBookingTime)) {
        return false;
      }
      
      // Filter out slots that conflict with a busy/buffered interval.
      // A conflict exists if the proposed slot overlaps with any busy interval.
      const isBusy = busyIntervals.some(busy => 
        isAfter(slotEnd, busy.start) && isBefore(slotStart, busy.end)
      );

      return !isBusy;
    });

    // 7. Remove duplicates and return as ISO strings.
    const uniqueSlots = [...new Set(availableSlots.map(date => date.toISOString()))];
    
    return { slots: uniqueSlots.sort() };
  }
);
