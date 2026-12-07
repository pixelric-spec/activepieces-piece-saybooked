import {
  AppConnectionValueForAuthProperty,
  createTrigger,
  TriggerStrategy,
} from '@activepieces/pieces-framework';
import { DedupeStrategy, HttpMethod, Polling, pollingHelper } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, saybookedRequest } from '../common';

type Missed = { call_id: string; ended_at: string; [key: string]: unknown };

const polling: Polling<AppConnectionValueForAuthProperty<typeof saybookedAuth>, { calendar_id?: string }> = {
  strategy: DedupeStrategy.TIMEBASED,
  items: async ({ auth, propsValue }) => {
    const res = await saybookedRequest<{ missed: Missed[] }>({
      apiKey: auth.secret_text,
      method: HttpMethod.GET,
      path: '/v1/missed-bookings',
      query: { days: 7, limit: 100, calendar_id: propsValue.calendar_id },
    });
    return res.missed.map((m) => ({ epochMilliSeconds: Date.parse(m.ended_at), data: m }));
  },
};

export const missedBooking = createTrigger({
  auth: saybookedAuth,
  name: 'caller_left_without_booking',
  displayName: 'Caller Left Without a Booking',
  description:
    'Fires when a call that asked for an appointment ended without one, with the reason and the time they wanted. Use it to call or text them back. Needs your agent to send a call id.',
  props: {
    calendar_id: calendarDropdown(false),
  },
  sampleData: {
    call_id: 'call_8b799e2bbc36',
    calendar_id: 'cal_qi6kzjc7kd2nn4qg',
    kind: 'no_time',
    reason: 'The times they asked for were taken.',
    summary: 'Asked for Friday afternoon; Friday was full and no other day was accepted.',
    wanted_start: '2026-12-11T15:00:00-05:00',
    checked_times: 2,
    booking_attempts: 1,
    at: '2026-12-07T18:02:11Z',
    ended_at: '2026-12-07T18:04:40Z',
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
