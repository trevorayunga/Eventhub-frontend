import client from "./client";

// every function here is one call to the backend

export async function joinEvent(eventId) {
  const response = await client.post(`/events/${eventId}/rsvp`);
  return response.data;
}

export async function cancelRsvp(eventId) {
  const response = await client.delete(`/events/${eventId}/rsvp`);
  return response.data;
}

// gives back { seats_left, my_status }
export async function getRsvpStatus(eventId) {
  const response = await client.get(`/events/${eventId}/rsvp`);
  return response.data;
}

// gives back { items, total, page, limit }
export async function getAttendees(eventId, page = 1, limit = 10) {
  const response = await client.get(`/events/${eventId}/attendees`, {
    params: { page, limit },
  });
  return response.data;
}

export async function getMyRsvps(page = 1, limit = 10) {
  const response = await client.get("/users/me/rsvps", {
    params: { page, limit },
  });
  return response.data;
}
