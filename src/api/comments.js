import client from "./client";

export async function getComments(eventId) {
  const { data } = await client.get("/comments/", { params: { event_id: eventId } });
  return data;
}

export async function createComment(eventId, body) {
  const { data } = await client.post("/comments/", { event_id: Number(eventId), body });
  return data;
}
