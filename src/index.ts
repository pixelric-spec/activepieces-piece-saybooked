import { createPiece } from '@activepieces/pieces-framework';
import { PieceCategory } from '@activepieces/shared';
import { saybookedAuth } from './lib/auth';
import { actions } from './lib/actions';
import { triggers } from './lib/triggers';

export { saybookedAuth };

export const saybooked = createPiece({
  displayName: 'Saybooked',
  description:
    "Booking for AI receptionists: check free times and book, move or cancel appointments on each client's own Google Calendar or Outlook, in the caller's words.",
  minimumSupportedRelease: '0.36.1',
  logoUrl: 'https://saybooked.com/static/icon-512.png',
  categories: [PieceCategory.PRODUCTIVITY, PieceCategory.ARTIFICIAL_INTELLIGENCE],
  authors: ['pixelric-spec'],
  auth: saybookedAuth,
  actions,
  triggers,
});
