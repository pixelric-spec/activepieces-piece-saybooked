import { PieceAuth } from '@activepieces/pieces-framework';
import { HttpMethod, httpClient } from '@activepieces/pieces-common';
import { SAYBOOKED_URL } from './common';

export const saybookedAuth = PieceAuth.SecretText({
  displayName: 'API Key',
  description: `To get your API key:
1. Sign in at [saybooked.com/dashboard](https://saybooked.com/dashboard) with Google, Microsoft or GitHub.
2. Under **Agent setup**, copy your API key (it starts with \`sk_\`).
3. Paste it here.

To try it without an account, make a 7-day trial key with a test calendar: \`curl -X POST https://saybooked.com/v1/trial\`.`,
  required: true,
  validate: async ({ auth }) => {
    // Older releases pass the key itself, newer ones an object with secret_text.
    const key = typeof auth === 'string' ? auth : (auth as unknown as { secret_text: string }).secret_text;
    try {
      await httpClient.sendRequest({
        method: HttpMethod.GET,
        url: `${SAYBOOKED_URL}/v1/account`,
        headers: { Authorization: `Bearer ${key}` },
      });
      return { valid: true };
    } catch {
      return { valid: false, error: 'Saybooked did not accept this API key. Copy it again from the dashboard.' };
    }
  },
});
