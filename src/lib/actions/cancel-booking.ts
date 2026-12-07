import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, callIdProp, clean, saybookedRequest } from '../common';

export const cancelBooking = createAction({
  auth: saybookedAuth,
  name: 'cancel_booking',
  displayName: 'Cancel Booking',
  description: "Cancel a booking and remove it from the owner's calendar. Found by confirmation code or phone number.",
  aiMetadata: { description: 'Cancels one booking found by code or phone. Cancelling twice is safe.', idempotent: true },
  props: {
    code: Property.ShortText({ displayName: 'Confirmation Code', required: false }),
    phone: Property.ShortText({ displayName: 'Phone', description: 'Used when there is no code.', required: false }),
    calendar_id: calendarDropdown(false),
    call_id: callIdProp,
  },
  async run({ auth, propsValue: p }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.POST,
      path: '/v1/bookings/cancel',
      body: clean({ code: p.code, phone: p.phone, calendar_id: p.calendar_id, call_id: p.call_id }),
    });
  },
});
