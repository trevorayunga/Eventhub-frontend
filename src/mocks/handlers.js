// MSW handlers: each one pretends to be a backend endpoint.
// "*/events" matches any base URL, so it works with or without VITE_API_URL.
import { http, HttpResponse } from "msw/http";
import { events, CURRENT_USER_ID, makePage } from "./data";
import { rsvpHandlers } from "./rsvpHandlers";

// Same error format as the backend: {"detail": "message"}
// Confirmed against app/services/event_service.py: detail is "Event not found".
const notFound = () =>
  HttpResponse.json({ detail: "Event not found" }, { status: 404 });

// Read ?page= and ?limit= (backend defaults: page 1, limit 10)
function readPaging(url) {
  return {
    page: Number(url.searchParams.get("page") ?? 1),
    limit: Number(url.searchParams.get("limit") ?? 10),
  };
}

export const handlers = [
  // RSVP endpoints (join, cancel, status, attendees, my rsvps)
  ...rsvpHandlers,

  // GET /events: published only, paginated, with ?search= and ?category_id=
  http.get("*/events", ({ request }) => {
    const url = new URL(request.url);
    const { page, limit } = readPaging(url);
    const search = (url.searchParams.get("search") ?? "").toLowerCase();
    const categoryId = url.searchParams.get("category_id");

    const list = events
      .filter((e) => e.status === "published")
      .filter(
        (e) =>
          !search ||
          e.title.toLowerCase().includes(search) ||
          (e.description ?? "").toLowerCase().includes(search) // description can be null
      )
      .filter((e) => !categoryId || e.category_id === Number(categoryId));

    return HttpResponse.json(makePage(list, page, limit));
  }),

  // GET /events/mine: must come BEFORE /events/:id, same rule as the backend
  http.get("*/events/mine", ({ request }) => {
    const { page, limit } = readPaging(new URL(request.url));
    const mine = events.filter((e) => e.organizer_id === CURRENT_USER_ID);
    return HttpResponse.json(makePage(mine, page, limit));
  }),

  // GET /events/:id
  http.get("*/events/:id", ({ params }) => {
    const event = events.find((e) => e.id === Number(params.id));
    return event ? HttpResponse.json(event) : notFound();
  }),

  // POST /events: the client sends EventCreate; the SERVER adds id, status, organizer_id
  http.post("*/events", async ({ request }) => {
    const body = await request.json();
    const nextId = Math.max(0, ...events.map((e) => e.id)) + 1;
    const created = {
      description: null,
      category_id: null,
      ...body,
      id: nextId,
      status: "published", // matches the model default in app/models/event.py
      organizer_id: CURRENT_USER_ID,
    };
    events.push(created);
    return HttpResponse.json(created, { status: 201 });
  }),

  // PUT /events/:id: change only the fields that were sent (EventUpdate)
  http.put("*/events/:id", async ({ params, request }) => {
    const event = events.find((e) => e.id === Number(params.id));
    if (!event) return notFound();
    Object.assign(event, await request.json());
    return HttpResponse.json(event);
  }),

  // DELETE /events/:id: answers 204 with no body, like the backend
  http.delete("*/events/:id", ({ params }) => {
    const index = events.findIndex((e) => e.id === Number(params.id));
    if (index === -1) return notFound();
    events.splice(index, 1);
    return new HttpResponse(null, { status: 204 });
  }),
];