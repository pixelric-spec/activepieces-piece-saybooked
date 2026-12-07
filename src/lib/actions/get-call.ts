import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { saybookedRequest } from '../common';

export const getCall = createAction({
  auth: saybookedAuth,
  name: 'get_call',
  displayName: 'Check a Call',
  description: 'What one phone call really did: whether a booking was made, and whether it is on the calendar.',
  aiMetadata: { description: 'Returns the verdict for one call id sent with earlier requests. Read-only.', idempotent: true },
  props: {
    call_id: Property.ShortText({ displayName: 'Call ID', required: true }),
  },
  async run({ auth, propsValue }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.GET,
      path: `/v1/calls/${encodeURIComponent(propsValue.call_id)}`,
    });
  },
});
