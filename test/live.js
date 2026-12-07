const key = process.env.SAYBOOKED_KEY;
const cal = process.env.SAYBOOKED_CAL;
if (!key || !cal) {
  console.log('Set SAYBOOKED_KEY and SAYBOOKED_CAL (from POST https://saybooked.com/v1/trial) to run the live test.');
  process.exit(0);
}
const { saybooked } = require('../dist/src/index.js');
const by = Object.fromEntries(Object.values(saybooked._actions || {}).map((a) => [a.name, a]));
const ctx = (propsValue) => ({ auth: { secret_text: key }, propsValue });
(async () => {
  const free = await by.find_free_times.run(ctx({ calendar_id: cal, day: 'tomorrow', limit: 2 }));
  console.log('free times:', (free.slots || []).length);
  const b = await by.book_appointment.run(ctx({ calendar_id: cal, day: free.slots[0].start.slice(0, 10), time: free.slots[0].start.slice(11, 16), attendee_name: 'Live Test', attendee_phone: '+15550142' }));
  console.log('booked:', b.confirmation_code, 'verified:', b.verified);
  const c = await by.cancel_booking.run(ctx({ code: b.confirmation_code }));
  console.log('cancelled:', c.status);
})().catch((e) => { console.error('FAIL', e.message); process.exit(1); });
