# Hearth Bookings — Time Slot Picker

Fixes the blank time-slot grid shown when no availability exists for a selected date.

## What was built

A `TimeSlotPicker` React component that fetches slot availability and renders a
distinct state for every possible outcome.

| State | Trigger |
|---|---|
| Loading | Any venue or date change — 2 second simulated delay |
| Slots available | `available_slots` is non-empty |
| Fully booked | `reason: "fully_booked"` |
| Venue closed | `reason: "venue_closed"` |
| Outside hours | `reason: "outside_hours"` |

Each empty state tells the user what to do next, not just that something went wrong.

The user's last selected venue is saved to `localStorage` and restored on page load.
Loading state uses a CSS pulse skeleton — no third-party libraries.

## Switching mock scenarios

In `src/mockApi.ts`:

```ts
const ACTIVE_MOCK: keyof typeof MOCKS = "fully_booked"; // change this value
```

Options: `"success"` | `"fully_booked"` | `"venue_closed"` | `"outside_hours"`

## Running locally

```bash
npm install
npm run dev
```

---

## Trade-offs

**Clarity over animation**
The loading state uses a static pulse skeleton rather than animated transitions
between states. A crossfade would feel more polished but requires managing two
rendered trees simultaneously and a `prefers-reduced-motion` path alongside it.
At this stage, a clear state is worth more than motion.

**Resilience over optimism**
The component re-fetches on every venue or date change rather than caching
results. Caching would feel snappier on repeat selections but requires
invalidation logic and risks showing stale availability — which in a booking
context is a worse outcome than a short wait.

---

## Pushback

**"Show the next available date automatically"**

This requires speculatively fetching forward through an unknown number of dates
until one with availability is found — unbounded API calls with no clear loading
state. A "check nearby dates" link gives most of the benefit with none of the
complexity, and keeps the user in control of which date they actually want.
