import { createAction, Property } from '@activepieces/pieces-framework';
import { HttpMethod } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { clean, saybookedRequest } from '../common';

export const createConnectLink = createAction({
  auth: saybookedAuth,
  name: 'create_connect_link',
  displayName: 'Create Connect Link',
  description:
    'A one-time link to send a new client. They open it, choose Google Calendar or Outlook and approve. No account on their side. Use it after a new client signs up.',
  aiMetadata: { description: 'Makes a single-use link for a calendar owner to connect their calendar. Not idempotent: each call makes a new link.', idempotent: false },
  props: {
    external_id: Property.ShortText({ displayName: 'Client Name or Your ID', description: 'Shown in your dashboard, such as "Park Dental".', required: false }),
    language: Property.StaticDropdown({
      displayName: 'Their Language',
      required: false,
      options: {
        options: [
          { label: 'English', value: 'en' },
          { label: 'Spanish', value: 'es' },
          { label: 'German', value: 'de' },
          { label: 'French', value: 'fr' },
          { label: 'Portuguese', value: 'pt' },
          { label: 'Italian', value: 'it' },
        ],
      },
    }),
    redirect_url: Property.ShortText({ displayName: 'Redirect URL', description: 'Optional. Where they land after connecting.', required: false }),
  },
  async run({ auth, propsValue: p }) {
    return await saybookedRequest({
      apiKey: auth.secret_text,
      method: HttpMethod.POST,
      path: '/v1/connect-links',
      body: clean({ external_id: p.external_id, language: p.language, redirect_url: p.redirect_url }),
    });
  },
});
