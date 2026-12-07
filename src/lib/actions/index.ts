import { createCustomApiCallAction } from '@activepieces/pieces-common';
import { saybookedAuth } from '../auth';
import { SAYBOOKED_URL } from '../common';
import { findFreeTimes } from './find-free-times';
import { bookAppointment } from './book-appointment';
import { findBookings } from './find-bookings';
import { rescheduleBooking } from './reschedule-booking';
import { cancelBooking } from './cancel-booking';
import { listBookings } from './list-bookings';
import { createConnectLink } from './create-connect-link';
import { getCall } from './get-call';

export const actions = [
  findFreeTimes,
  bookAppointment,
  findBookings,
  rescheduleBooking,
  cancelBooking,
  listBookings,
  createConnectLink,
  getCall,
  createCustomApiCallAction({
    auth: saybookedAuth,
    baseUrl: () => SAYBOOKED_URL,
    authMapping: async (auth) => ({ Authorization: `Bearer ${(auth as { secret_text: string }).secret_text}` }),
  }),
];
