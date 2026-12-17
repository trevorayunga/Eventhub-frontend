// Fake data for MSW. Field names copy the backend EventOut schema
// (app/schemas/event.py): id, title, description, venue, start_time, end_time,
// capacity, category_id, status, organizer_id.

// Pretend this organizer is logged in (used by GET /events/mine).
export const CURRENT_USER_ID = 1;

// 12 published events + 1 draft. Owners alternate between user 1 and user 2.
const seedEvents = Array.from({ length: 12 }, (_, i) => ({
  id: i + 1,
  title: `Event ${i + 1}`,
  description: `Description for event ${i + 1}`,
  venue: "Nairobi",
  start_time: "2027-01-10T10:00:00",
  end_time: "2027-01-10T12:00:00",
  capacity: 20,
  category_id: (i % 3) + 1,
  status: "published",
  organizer_id: i % 2 === 0 ? CURRENT_USER_ID : 2,
}));

seedEvents.push({
  id: 13,
  title: "My draft event",
  description: null, // description is optional in the backend, so null is allowed
  venue: "Mombasa",
  start_time: "2027-02-01T10:00:00",
  end_time: "2027-02-01T12:00:00",
  capacity: 10,
  category_id: 1,
  status: "draft",
  organizer_id: CURRENT_USER_ID,
});

// The "database" the handlers read and change. We mutate this one array
// (splice/push) so every file that imports it sees the same data.
export const events = [];

// Put the array back to the starting data (tests call this after each test).
export function resetEvents() {
  events.splice(0, events.length, ...seedEvents.map((e) => ({ ...e })));
}
resetEvents();

// Build the page format the backend returns: {items, total, page, limit}.
export function makePage(list, page, limit) {
  const start = (page - 1) * limit;
  return { items: list.slice(start, start + limit), total: list.length, page, limit };
}
