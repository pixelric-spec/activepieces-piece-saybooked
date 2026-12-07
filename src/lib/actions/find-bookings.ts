import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, callIdProp, clean, saybookedRequest } from '../common';

export const findBookings = createAction({
  auth: saybookedAuth,
  name: 'find_bookings',
  displayName: "Find a Caller's Bookings",
  description: "A caller's coming bookings, by their phone number or six-digit confirmation code.",
  aiMetadata: { description: 'Looks up coming bookings by phone number or confirmation code. Read-only.', idempotent: true },
  props: {
    phone: Property.ShortText({ displayName: 'Phone', required: false }),
    code: Property.ShortText({ displayName: 'Confirmation Code', required: false }),
    calendar_id: calendarDropdown(false),
    call_id: callIdProp,
  },
  async run({ auth, propsValue: p }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.POST,
      path: '/v1/bookings/find',
      body: clean({ phone: p.phone, code: p.code, calendar_id: p.calendar_id, call_id: p.call_id }),
    });
  },
});
