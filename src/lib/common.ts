import { HttpError, HttpMethod, httpClient } from '@activepieces/pieces-common';
import { Property } from '@activepieces/pieces-framework';

export const SAYBOOKED_URL = 'https://saybooked.com';

type Query = Record<string, string | number | boolean | undefined>;

/** Leaves out empty values, so the API only sees what the user filled in. */
export function clean<T extends Record<string, unknown>>(value: T): Partial<T> {
  return Object.fromEntries(
    Object.entries(value).filter(([, v]) => v !== undefined && v !== null && v !== '')
  ) as Partial<T>;
}

export async function saybookedRequest<T = Record<string, unknown>>(params: {
  apiKey: string;
  method: HttpMethod;
  path: string;
  body?: Record<string, unknown>;
  query?: Query;
}): Promise<T> {
  const queryParams: Record<string, string> = {};
  for (const [k, v] of Object.entries(params.query ?? {})) {
    if (v !== undefined && v !== '') queryParams[k] = String(v);
  }
  try {
    const response = await httpClient.sendRequest<T>({
      method: params.method,
      url: `${SAYBOOKED_URL}${params.path}`,
      headers: { Authorization: `Bearer ${params.apiKey}`, 'Content-Type': 'application/json' },
      body: params.body,
      queryParams,
    });
    return response.body;
  } catch (error) {
    if (error instanceof HttpError) {
      const body = error.response.body as { error?: { code?: string; message?: string; say?: string } } | undefined;
      const e = body?.error;
      if (e?.code) {
        // The API explains every refusal, and gives the sentence the agent can say to the caller.
        throw new Error(`Saybooked: ${e.code}: ${e.message ?? ''}${e.say ? ` (say to the caller: "${e.say}")` : ''}`);
      }
      throw new Error(`Saybooked API error (${error.response.status}): ${JSON.stringify(error.response.body)}`);
    }
    throw error;
  }
}

export const calendarDropdown = (required: boolean) =>
  Property.Dropdown({
    auth: undefined as never,
    displayName: 'Calendar',
    description: 'The client calendar. Each account also has a sandbox test calendar.',
    required,
    refreshers: [],
    options: async ({ auth }) => {
      if (!auth) {
        return { disabled: true, placeholder: 'Connect your Saybooked account first', options: [] };
      }
      const apiKey = typeof auth === 'string' ? auth : (auth as { secret_text: string }).secret_text;
      const res = await saybookedRequest<{ calendars: Array<{ id: string; client_name?: string | null; email?: string | null; sandbox?: boolean; staff_name?: string | null }> }>({
        apiKey,
        method: HttpMethod.GET,
        path: '/v1/calendars',
      });
      return {
        disabled: false,
        options: res.calendars.map((c) => ({
          label: c.sandbox
            ? `Sandbox test calendar (${c.id})`
            : `${c.client_name || c.email || c.id}${c.staff_name ? `, ${c.staff_name}` : ''}`,
          value: c.id,
        })),
      };
    },
  });

export const callIdProp = Property.ShortText({
  displayName: 'Call ID',
  description: "Optional. Your voice platform's id for this phone call, so you can later see what the call really did.",
  required: false,
});
