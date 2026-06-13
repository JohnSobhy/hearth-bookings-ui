
export type SlotResponse = {
  available_slots: string[];
  reason: "fully_booked" | "venue_closed" | "outside_hours" | null;
};

// to switch between scenarios while testing
const ACTIVE_MOCK: keyof typeof MOCKS = "success";

const MOCKS = {
  success: {
    available_slots: ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"],
    reason: null,
  },
  fully_booked: {
    available_slots: [],
    reason: "fully_booked" as const,
  },
  venue_closed: {
    available_slots: [],
    reason: "venue_closed" as const,
  },
  outside_hours: {
    available_slots: [],
    reason: "outside_hours" as const,
  },
};

// 2-second delay on every call so we can always see the loading state
export function fetchSlots(_venueId: string, _date: string): Promise<SlotResponse> {
  return new Promise((resolve) => {
    setTimeout(() => resolve(MOCKS[ACTIVE_MOCK]), 2000); // simulate network delay
  });
}