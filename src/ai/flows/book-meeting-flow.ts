'use server';
/**
 * @fileOverview A flow for booking a 30-minute Google Meet call.
 * - bookMeeting: Books a meeting and creates a Google Calendar event.
 * - getAvailableSlots: Returns available time slots for a given day.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { google, Auth } from 'googleapis'; // Import Auth
import {
  add,
  eachMinuteOfInterval,
  endOfDay,
  isAfter,
  isBefore,
  parseISO,
  startOfDay,
  set,
  areIntervalsOverlapping,
} from 'date-fns';
import { toDate, formatInTimeZone } from 'date-fns-tz';

// //////////////////////////////////////////////////////////////////////////////
// Admin Configuration
// //////////////////////////////////////////////////////////////////////////////

const ADMIN_EMAIL = process.env.GOOGLE_CALENDAR_ADMIN_EMAIL;
const TIME_ZONE = 'Asia/Kolkata'; // IMPORTANT: Set your timezone
const AVAILABILITY = {
  // All times in 24-hour format, in the TIME_ZONE above.
  Monday: [{ start: '19:00', end: '19:30' }],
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

// MODIFIED: Returns the GoogleAuth instance
function getGoogleAuthInstance(): Auth.GoogleAuth {
  checkCalendarConfig();
  const auth = new google.auth.GoogleAuth({
    credentials: {
      client_email: process.env.GOOGLE_API_CLIENT_EMAIL!,
      private_key: process.env.GOOGLE_API_PRIVATE_KEY!.replace(/\\n/g, '\n'),
    },
    scopes: ['https://www.googleapis.com/auth/calendar'],
  });
  return auth; // Return the instance
}

/**
 * Handles Google API errors and provides more specific feedback.
 * @param error The error object from the Google API call.
 * @returns A formatted error message.
 */
function handleGoogleApiError(error: any): string {
    if (error.code === 404) {
        return `Could not find the calendar. Ensure the GOOGLE_CALENDAR_ADMIN_EMAIL is correct and the calendar exists.`;
    }
    if (error.code === 403) {
        return `Permission denied. Ensure your service account has "Make changes to events" permission for the calendar. This is a common issue with Google Workspace accounts that restrict external sharing.`;
    }
    console.error('Google Calendar API Error:', error);
    return error.message || 'An unexpected error occurred with the Google Calendar API.';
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
  try {
    return await getAvailableSlotsFlow(input);
  } catch (error: any) {
    // Catch errors thrown from the flow and format them
    return { slots: [] };
  }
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
      const auth = getGoogleAuthInstance(); // MODIFIED: Get the instance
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
        const errorMessage = handleGoogleApiError(error);
        return {
            success: false,
            error: errorMessage,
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
    try {
        console.log(`\n[getAvailableSlotsFlow] Received date: ${date}`);
        checkCalendarConfig();

        const selectedDate = toDate(date, { timeZone: TIME_ZONE });
        const dayOfWeek = formatInTimeZone(selectedDate, TIME_ZONE, 'EEEE') as keyof typeof AVAILABILITY;
        console.log(`[getAvailableSlotsFlow] Selected Date: ${selectedDate.toISOString()}, Day: ${dayOfWeek}, TimeZone: ${TIME_ZONE}`);

        const dayAvailability = AVAILABILITY[dayOfWeek] || [];
        if (dayAvailability.length === 0) {
            console.log('[getAvailableSlotsFlow] No availability defined for this day.');
            return { slots: [] };
        }
        console.log('[getAvailableSlotsFlow] Day Availability Ranges:', JSON.stringify(dayAvailability, null, 2));

        const auth = getGoogleAuthInstance();
        const calendar = google.calendar({ version: 'v3', auth });

        const startOfSelectedDay = startOfDay(selectedDate);
        const endOfSelectedDay = endOfDay(selectedDate);
        console.log(`[getAvailableSlotsFlow] Querying FreeBusy from: ${startOfSelectedDay.toISOString()} to ${endOfSelectedDay.toISOString()}`);

        const busyTimesResponse = await calendar.freebusy.query({
            requestBody: {
              timeMin: startOfSelectedDay.toISOString(),
              timeMax: endOfSelectedDay.toISOString(),
              timeZone: TIME_ZONE,
              items: [{ id: ADMIN_EMAIL! }],
            },
        });

        const busySlots = busyTimesResponse.data.calendars?.[ADMIN_EMAIL!]?.busy || [];
        console.log('[getAvailableSlotsFlow] Raw Busy Slots from Google:', JSON.stringify(busySlots, null, 2));

        const busyIntervals = busySlots.map(b => ({
            start: add(parseISO(b.start!), { minutes: -BUFFER_MINUTES }),
            end: add(parseISO(b.end!), { minutes: BUFFER_MINUTES }),
        }));
        console.log('[getAvailableSlotsFlow] Buffered Busy Intervals:', JSON.stringify(busyIntervals.map(i => ({ start: i.start.toISOString(), end: i.end.toISOString() })), null, 2));

        const nowInTargetTz = toDate(new Date(), { timeZone: TIME_ZONE });
        const minBookingTime = add(nowInTargetTz, { hours: MIN_NOTICE_HOURS });
        const maxBookingDate = add(nowInTargetTz, { days: MAX_BOOKING_DAYS });
        console.log(`[getAvailableSlotsFlow] Current Time in ${TIME_ZONE}: ${nowInTargetTz.toISOString()}`);
        console.log(`[getAvailableSlotsFlow] Min Booking Time: ${minBookingTime.toISOString()}`);
        console.log(`[getAvailableSlotsFlow] Max Booking Date: ${maxBookingDate.toISOString()}`);

        const potentialSlots: Date[] = [];
        dayAvailability.forEach(({ start, end }) => {
            const [startHour, startMinute] = start.split(':').map(Number);
            const [endHour, endMinute] = end.split(':').map(Number);

            let intervalStart = set(selectedDate, { hours: startHour, minutes: startMinute, seconds: 0, milliseconds: 0 });
            const intervalEnd = set(selectedDate, { hours: endHour, minutes: endMinute, seconds: 0, milliseconds: 0 });

            while (isBefore(intervalStart, intervalEnd)) {
                const slotEnd = add(intervalStart, { minutes: MEETING_DURATION_MINUTES });
                if (!isAfter(slotEnd, intervalEnd)) {
                    potentialSlots.push(intervalStart);
                }
                intervalStart = add(intervalStart, { minutes: 15 }); // Using a 15-minute step
            }
        });
        console.log('[getAvailableSlotsFlow] Potential Slots Generated:', JSON.stringify(potentialSlots.map(d => d.toISOString()), null, 2));

        const availableSlots = potentialSlots.filter(slotStart => {
            const slotEnd = add(slotStart, { minutes: MEETING_DURATION_MINUTES });

            const isBeforeMin = isBefore(slotStart, minBookingTime);
            const isAfterMax = isAfter(slotStart, maxBookingDate);
            const isBusy = busyIntervals.some(busy =>
                areIntervalsOverlapping({start: slotStart, end: slotEnd}, busy, {inclusive: false})
            );

            console.log(`[getAvailableSlotsFlow] Checking Slot: ${slotStart.toISOString()} - ${slotEnd.toISOString()}`);
            console.log(`  - Is Before Min (${minBookingTime.toISOString()}): ${isBeforeMin}`);
            console.log(`  - Is After Max (${maxBookingDate.toISOString()}): ${isAfterMax}`);
            console.log(`  - Is Overlapping Busy: ${isBusy}`);

            return !isBeforeMin && !isAfterMax && !isBusy;
        });

        const uniqueSlots = [...new Set(availableSlots.map(date => date.toISOString()))];
        console.log('[getAvailableSlotsFlow] Final Unique Available Slots:', JSON.stringify(uniqueSlots.sort(), null, 2));

        return { slots: uniqueSlots.sort() };

    } catch (e: any) {
        console.error('[getAvailableSlotsFlow] Error:', e);
        const errorMessage = handleGoogleApiError(e);
        throw new Error(`Failed to fetch availability: ${errorMessage}`);
    }
  }
);

