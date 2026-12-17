// Every call to the /events endpoints lives here, so pages never write URLs.
// client already has the base URL (/api/v1) and adds the Firebase token.
import client from "./client";

// GET /events?page=&limit=&search=&category_id=   (names match the backend router)
// Axios leaves out params that are undefined, so we can always pass all of them.
export async function getEvents({ page = 1, limit = 10, search, categoryId } = {}) {
  const { data } = await client.get("/events", {
    params: { page, limit, search, category_id: categoryId },
  });
  return data; // {items, total, page, limit}
}

// GET /events/mine: the logged-in user's events, drafts included
export async function getMyEvents({ page = 1, limit = 10 } = {}) {
  const { data } = await client.get("/events/mine", { params: { page, limit } });
  return data;
}

// GET /events/{id}
export async function getEvent(id) {
  const { data } = await client.get(`/events/${id}`);
  return data;
}

// POST /events (organizer or admin). payload = EventCreate fields.
export async function createEvent(payload) {
  const { data } = await client.post("/events", payload);
  return data;
}

// PUT /events/{id} (owner or admin). payload = only the fields to change.
export async function updateEvent(id, payload) {
  const { data } = await client.put(`/events/${id}`, payload);
  return data;
}

// DELETE /events/{id} (owner or admin): the server answers 204, no body
export async function deleteEvent(id) {
  await client.delete(`/events/${id}`);
}
