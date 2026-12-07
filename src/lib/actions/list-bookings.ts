import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, saybookedRequest } from '../common';

export const listBookings = createAction({
  auth: saybookedAuth,
  name: 'list_bookings',
  displayName: 'List Bookings',
  description: 'Bookings in a date range, for example tomorrow\'s, to send reminders.',
  aiMetadata: { description: 'Lists bookings, by appointment time. from and to take dates or words such as "tomorrow". Read-only.', idempotent: true },
  props: {
    calendar_id: calendarDropdown(false),
    from: Property.ShortText({ displayName: 'From', description: 'A date or words, such as "tomorrow".', required: false }),
    to: Property.ShortText({ displayName: 'To', description: 'A date or words.', required: false }),
    status: Property.StaticDropdown({
      displayName: 'Status',
      required: false,
      options: { options: [{ label: 'Confirmed', value: 'confirmed' }, { label: 'Cancelled', value: 'cancelled' }] },
    }),
    limit: Property.Number({ displayName: 'Limit', description: 'Up to 200. Default 50.', required: false }),
  },
  async run({ auth, propsValue: p }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.GET,
      path: '/v1/bookings',
      query: { calendar_id: p.calendar_id, from: p.from, to: p.to, status: p.status, limit: p.limit },
    });
  },
});
