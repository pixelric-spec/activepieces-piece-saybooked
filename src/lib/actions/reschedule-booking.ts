import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, callIdProp, clean, saybookedRequest } from '../common';

export const rescheduleBooking = createAction({
  auth: saybookedAuth,
  name: 'reschedule_booking',
  displayName: 'Move Booking',
  description: 'Move a booking to a new day and time, if that time is free. Found by confirmation code or phone number.',
  aiMetadata: {
    description: 'Moves one booking, found by code or phone, to the new day and time in the caller\'s words. The old slot is freed only when the new one is booked.',
    idempotent: false,
  },
  props: {
    code: Property.ShortText({ displayName: 'Confirmation Code', required: false }),
    phone: Property.ShortText({ displayName: 'Phone', description: 'Used when there is no code.', required: false }),
    day: Property.ShortText({ displayName: 'New Day', required: true }),
    time: Property.ShortText({ displayName: 'New Time', required: true }),
    calendar_id: calendarDropdown(false),
    call_id: callIdProp,
  },
  async run({ auth, propsValue: p }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.POST,
      path: '/v1/bookings/reschedule',
      body: clean({ code: p.code, phone: p.phone, day: p.day, time: p.time, calendar_id: p.calendar_id, call_id: p.call_id }),
    });
  },
});
