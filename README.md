# Saybooked piece for Activepieces

Booking for AI receptionists and voice agents. Each client connects their own Google Calendar or Outlook through a one-time link. The piece checks free times and books, moves or cancels appointments in the caller's own words ("friday", "3pm"), in the calendar owner's time zone and opening hours. Every booking is checked again, read back from the calendar and confirmed with a six-digit code.

## Install

Activepieces lets you add a piece from npm by its package name:

- **Self-hosted:** Settings (or Platform Admin), Pieces, Install Piece, then enter `activepieces-piece-saybooked`.
- **Activepieces Cloud:** a platform admin adds it the same way, where the plan allows custom pieces.

Then add a connection with your API key from [saybooked.com/dashboard](https://saybooked.com/dashboard). To try it without an account, `curl -X POST https://saybooked.com/v1/trial` gives a 7-day key and a test calendar.

## What it does

- **Actions:** Find Free Times, Book Appointment, Find a Caller's Bookings, Move Booking, Cancel Booking, List Bookings, Create Connect Link, Check a Call, Custom API Call
- **Triggers:** New Booking, Caller Left Without a Booking (polling)

Refusals come back with a reason and the sentence your agent can say to the caller, such as "That time is taken. I can offer 3:30 PM or 4 PM the same day."

API docs: https://saybooked.com/docs

## Develop

```
npm install
npm run build
SAYBOOKED_KEY=sk_... SAYBOOKED_CAL=cal_... npm test
```

Releases publish to npm from GitHub Actions with provenance, when a GitHub release is published.
