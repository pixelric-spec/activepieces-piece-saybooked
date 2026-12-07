import {
  AppConnectionValueForAuthProperty,
  createTrigger,
  TriggerStrategy,
} from '@activepieces/pieces-framework';
import { DedupeStrategy, HttpMethod, Polling, pollingHelper } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, saybookedRequest } from '../common';

type Booking = { id: string; created_at: string; [key: string]: unknown };

const polling: Polling<AppConnectionValueForAuthProperty<typeof saybookedAuth>, { calendar_id?: string }> = {
  strategy: DedupeStrategy.TIMEBASED,
  items: async ({ auth, propsValue }) => {
    // Newest made first, so a booking for a far-off date is never missed behind earlier appointments.
    const res = await saybookedRequest<{ bookings: Booking[] }>({
      apiKey: auth.secret_text,
      method: HttpMethod.GET,
      path: '/v1/bookings',
      query: { order: 'created', limit: 100, calendar_id: propsValue.calendar_id },
    });
    return res.bookings.map((b) => ({ epochMilliSeconds: Date.parse(b.created_at), data: b }));
  },
};

export const newBooking = createTrigger({
  auth: saybookedAuth,
  name: 'new_booking',
  displayName: 'New Booking',
  description: 'Fires when a booking is made, by a voice agent or any other app, on one calendar or all of them.',
  props: {
    calendar_id: calendarDropdown(false),
  },
  sampleData: {
    id: 'bk_3jeajedhf4ehison',
    calendar_id: 'cal_qi6kzjc7kd2nn4qg',
    status: 'confirmed',
    summary: 'Appointment on Tuesday 8 December 2026 at 11:00 (America/New_York), confirmed.',
    confirmation_code: '839867',
    verified: true,
    start: '2026-12-08T11:00:00-05:00',
    end: '2026-12-08T11:30:00-05:00',
    timezone: 'America/New_York',
    title: 'Appointment',
    attendee: { name: 'Ana Ruiz', email: null, phone: '+34600111222' },
    text_message:
      'Your appointment is booked for Tuesday 8 December at 11 AM. Confirmation code 839867. To change or cancel, call us and give this code.',
    created_at: '2026-12-07T21:48:11Z',
  },
  type: TriggerStrategy.POLLING,
  async onEnable(context) {
    await pollingHelper.onEnable(polling, { auth: context.auth, store: context.store, propsValue: context.propsValue });
  },
  async onDisable(context) {
    await pollingHelper.onDisable(polling, { auth: context.auth, store: context.store, propsValue: context.propsValue });
  },
  async test(context) {
    return await pollingHelper.test(polling, context);
  },
  async run(context) {
    return await pollingHelper.poll(polling, context);
  },
});
