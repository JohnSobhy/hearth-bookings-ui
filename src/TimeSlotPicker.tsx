import { useReducer, useEffect, useState } from "react";
import { fetchSlots } from "./mockApi";
import type { SlotResponse } from "./mockApi";

// ─── Types ────────────────────────────────────────────────────────────────────

type EmptyReason = "fully_booked" | "venue_closed" | "outside_hours";

// Each possible state the slot area can be in — mutually exclusive.
// Using one object with a "status" field prevents impossible combinations
// like loading=true and slots=[...] existing at the same time.
type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; slots: string[] }
  | { status: "empty"; reason: EmptyReason };

type Action =
  | { type: "FETCH_START" }
  | { type: "FETCH_SUCCESS"; slots: string[] }
  | { type: "FETCH_EMPTY"; reason: EmptyReason };

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case "FETCH_START":   return { status: "loading" };
    case "FETCH_SUCCESS": return { status: "success", slots: action.slots };
    case "FETCH_EMPTY":   return { status: "empty", reason: action.reason };
    default:              return state;
  }
}

// ─── Constants ────────────────────────────────────────────────────────────────

const VENUES = [
  { id: "venue-london-1",      name: "The Grand Hall, London" },
  { id: "venue-manchester-1",  name: "Northern Lights, Manchester" },
  { id: "venue-bristol-1",     name: "Harbourside Suite, Bristol" },
];

// localStorage is used here rather than sessionStorage because the task requires
// the choice to persist across sessions. sessionStorage is wiped when the tab
// closes; localStorage survives browser restarts and new tabs entirely.
const LAST_VENUE_KEY = "hearth_last_venue";

// One message + suggested action per reason — each gives the user something to do
const REASON_CONTENT: Record<EmptyReason, { title: string; message: string; action: string }> = {
  fully_booked: {
    title:   "Fully booked",
    message: "All slots for this date have been taken.",
    action:  "Try a different date or browse other venues.",
  },
  venue_closed: {
    title:   "Venue closed",
    message: "This venue is not open on the selected date.",
    action:  "Check the venue's opening days and choose another date.",
  },
  outside_hours: {
    title:   "Outside booking hours",
    message: "No slots exist for the time you selected.",
    action:  "Bookings are available daily between 09:00 and 18:00.",
  },
};

// ─── Component ────────────────────────────────────────────────────────────────

export function TimeSlotPicker() {
  // Read last venue from localStorage on first render; fall back to first in list
  const [venue, setVenue] = useState<string>(
    () => localStorage.getItem(LAST_VENUE_KEY) ?? VENUES[0].id
  );

  // Default date = today in YYYY-MM-DD format
  const [date, setDate] = useState<string>(
    () => new Date().toISOString().split("T")[0]
  );

  const [state, dispatch] = useReducer(reducer, { status: "idle" });

  function handleVenueChange(newVenue: string) {
    localStorage.setItem(LAST_VENUE_KEY, newVenue); // persist immediately
    setVenue(newVenue);
  }

  // Re-fetch whenever venue or date changes
  useEffect(() => {
    dispatch({ type: "FETCH_START" });

    fetchSlots(venue, date).then((response: SlotResponse) => {
      if (response.available_slots.length > 0) {
        dispatch({ type: "FETCH_SUCCESS", slots: response.available_slots });
      } else if (response.reason) {
        dispatch({ type: "FETCH_EMPTY", reason: response.reason });
      }
    });
  }, [venue, date]);

  return (
    <div style={{ maxWidth: 480, margin: "40px auto", fontFamily: "sans-serif", padding: "8px 16px", color: "#222", background: "#fff"}}>
      <h1 style={{ fontSize: 22, marginBottom: 24 , color: "#2d9603"}}>Book a Slot</h1>

      {/* Venue selector */}
      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 13, marginBottom: 6, color: "#555" }}>
          Venue
        </label>
        <select
          value={venue}
          onChange={(e) => handleVenueChange(e.target.value)}
          aria-label="Select venue"
          style={{ width: "100%", padding: "8px 10px", fontSize: 15, borderRadius: 6, border: "1px solid #ccc" }}
        >
          {VENUES.map((v) => (
            <option key={v.id} value={v.id}>{v.name}</option>
          ))}
        </select>
      </div>

      {/* Date picker */}
      <div style={{ marginBottom: 24 }}>
        <label style={{ display: "block", fontSize: 13, marginBottom: 6, color: "#555" }}>
          Date
        </label>
        <input
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          aria-label="Select date"
          style={{ width: "100%", padding: "8px 10px", fontSize: 15, borderRadius: 6, border: "1px solid #ccc", boxSizing: "border-box" }}
        />
      </div>

      {/* ── Loading: pulsing skeleton blocks ── */}
      {state.status === "loading" && (
        <div aria-live="polite" aria-label="Loading available slots">
          {[...Array(6)].map((_, i) => (
            <div
              key={i}
              className="pulse"
              style={{ height: 40, borderRadius: 6, background: "#e9e9e9", marginBottom: 10 }}
            />
          ))}
        </div>
      )}

      {/* ── Success: slot grid ── */}
      {state.status === "success" && (
        <div>
          <p style={{ fontSize: 13, color: "#555", marginBottom: 12 }}>
            {state.slots.length} slot{state.slots.length !== 1 ? "s" : ""} available
          </p>
          <div
            role="list"
            aria-label="Available time slots"
            style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}
          >
            {state.slots.map((slot) => (
              <button
                key={slot}
                role="listitem"
                style={{
                  padding: "10px 0",
                  borderRadius: 6,
                  border: "1px solid #ccc",
                  background: "#fff",
                   color: "#222",
                  fontSize: 15,
                  cursor: "pointer",
                }}
              >
                {slot}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── Empty: distinct message per reason ── */}
      {state.status === "empty" && (
        <div
          role="status"
          aria-live="polite"
          style={{
            padding: 20,
            borderRadius: 8,
            background: "#fafafa",
            border: "1px solid #e5e5e5",
            textAlign: "center",
          }}
        >
          <p style={{ fontWeight: 600, fontSize: 16, margin: "0 0 8px" }}>
            {REASON_CONTENT[state.reason].title}
          </p>
          <p style={{ color: "#666", fontSize: 14, margin: "0 0 6px" }}>
            {REASON_CONTENT[state.reason].message}
          </p>
          <p style={{ color: "#888", fontSize: 13, margin: 0 }}>
            {REASON_CONTENT[state.reason].action}
          </p>
        </div>
      )}
    </div>
  );
}