import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, callIdProp, clean, saybookedRequest } from '../common';

export const bookAppointment = createAction({
  auth: saybookedAuth,
  name: 'book_appointment',
  displayName: 'Book Appointment',
  description:
    "Book into a client's Google Calendar or Outlook in the caller's words. The time is checked again, the event is read back from the calendar, and a confirmation code comes back.",
  aiMetadata: {
    description:
      'Books one appointment. Send the day and time as the caller said them ("friday", "3pm"). Refused with a reason and a sentence for the caller when the time is taken, closed, or the day can be read two ways. Send an idempotency key to make retries safe.',
    idempotent: false,
  },
  props: {
    calendar_id: calendarDropdown(true),
    day: Property.ShortText({ displayName: 'Day', description: 'A date or the caller\'s words, such as "friday" or "the 14th".', required: true }),
    time: Property.ShortText({ displayName: 'Time', description: 'As the caller said it, such as "3pm", "half past ten" or "15:30".', required: true }),
    attendee_name: Property.ShortText({ displayName: 'Caller Name', required: true }),
    attendee_phone: Property.ShortText({ displayName: 'Caller Phone', description: 'Lets the caller find or change the booking later.', required: false }),
    attendee_email: Property.ShortText({ displayName: 'Caller Email', description: 'Optional. The calendar emails them an invitation.', required: false }),
    service: Property.ShortText({ displayName: 'Service', description: 'Optional. One of the services set for this client.', required: false }),
    staff: Property.ShortText({ displayName: 'Staff Member', description: 'Optional. For a client with several calendars.', required: false }),
    or_anyone: Property.Checkbox({
      displayName: 'Anyone If Busy',
      description: 'With a staff member: book whoever is free if that person is not.',
      required: false,
    }),
    weekday: Property.ShortText({
      displayName: 'Weekday Said',
      description: 'Optional. The weekday the caller said with a date ("friday the 14th"), so a mismatch is caught instead of booked.',
      required: false,
    }),
    notes: Property.LongText({ displayName: 'Notes', required: false }),
    idempotency_key: Property.ShortText({
      displayName: 'Idempotency Key',
      description: 'Optional. The same key returns the first booking instead of making a second one.',
      required: false,
    }),
    call_id: callIdProp,
  },
  async run({ auth, propsValue: p }) {
    const attendee = clean({ name: p.attendee_name, phone: p.attendee_phone, email: p.attendee_email });
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.POST,
      path: '/v1/bookings',
      body: clean({
        calendar_id: p.calendar_id,
        day: p.day,
        time: p.time,
        attendee,
        service: p.service,
        staff: p.staff,
        or_anyone: p.or_anyone ? true : undefined,
        weekday: p.weekday,
        notes: p.notes,
        idempotency_key: p.idempotency_key,
        call_id: p.call_id,
      }),
    });
  },
});
