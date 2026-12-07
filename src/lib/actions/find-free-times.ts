import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { calendarDropdown, callIdProp, clean, saybookedRequest } from '../common';

export const findFreeTimes = createAction({
  auth: saybookedAuth,
  name: 'find_free_times',
  displayName: 'Find Free Times',
  description: "Free slots on a client's calendar for a day, in the calendar owner's time zone and opening hours.",
  aiMetadata: {
    description:
      "Returns free start times for a day. The day can be the caller's own words (\"friday\", \"next tuesday\", \"tomorrow\") or a date; times come back in the calendar's time zone, inside its opening hours. Read-only.",
    idempotent: true,
  },
  props: {
    calendar_id: calendarDropdown(true),
    day: Property.ShortText({
      displayName: 'Day',
      description: 'A date (2027-01-15) or the caller\'s words, such as "friday", "tomorrow" or "next tuesday".',
      required: true,
    }),
    service: Property.ShortText({
      displayName: 'Service',
      description: 'Optional. One of the services set for this client, such as "haircut". Its length is used.',
      required: false,
    }),
    staff: Property.ShortText({
      displayName: 'Staff Member',
      description: 'Optional. For a client with several calendars: the person the caller asked for.',
      required: false,
    }),
    limit: Property.Number({ displayName: 'Limit', description: 'Most slots to return.', required: false }),
    call_id: callIdProp,
  },
  async run({ auth, propsValue }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.POST,
      path: '/v1/availability',
      body: clean({
        calendar_id: propsValue.calendar_id,
        from: propsValue.day,
        service: propsValue.service,
        staff: propsValue.staff,
        limit: propsValue.limit,
        call_id: propsValue.call_id,
      }),
    });
  },
});
