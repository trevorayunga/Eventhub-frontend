import { http, HttpResponse } from "msw";

// fake data, so the frontend work before the backend is ready
const capacity = 3;
let going = 2; // how many seats are taken
let myStatus = null; // going, waitlist or null

// tests use this to start fresh or to make the event full
export function resetRsvpMocks(newGoing = 2, newMyStatus = null) {
  going = newGoing;
  myStatus = newMyStatus;
}

function makeRsvp(eventId, status) {
  return {
    id: 1,
    user_id: 99,
    event_id: Number(eventId),
    status,
    created_at: "2026-12-16T09:00:00Z",
  };
}

export const rsvpHandlers = [
  http.get("*/events/:id/rsvp", () => {
    let seatsLeft = capacity - going;
    if (seatsLeft < 0) {
      seatsLeft = 0;
    }
    return HttpResponse.json({ seats_left: seatsLeft, my_status: myStatus });
  }),

  http.post("*/events/:id/rsvp", ({ params }) => {
    if (going < capacity) {
      going = going + 1;
      myStatus = "going";
    } else {
      myStatus = "waitlist";
    }
    return HttpResponse.json(makeRsvp(params.id, myStatus));
  }),

  http.delete("*/events/:id/rsvp", ({ params }) => {
    if (myStatus === null) {
      return HttpResponse.json({ detail: "You have no RSVP for this event" }, { status: 404 });
    }
    if (myStatus === "going") {
      going = going - 1;
    }
    myStatus = null;
    return HttpResponse.json(makeRsvp(params.id, "cancelled"));
  }),

  http.get("*/events/:id/attendees", () => {
    return HttpResponse.json({
      items: [
        { user_id: 1, name: "Amina", status: "going", created_at: "2026-12-15T08:00:00Z" },
        { user_id: 2, name: "Brian", status: "going", created_at: "2026-12-15T09:00:00Z" },
        { user_id: 3, name: "Carol", status: "waitlist", created_at: "2026-12-15T10:00:00Z" },
      ],
      total: 3,
      page: 1,
      limit: 10,
    });
  }),

  http.get("*/users/me/rsvps", () => {
    return HttpResponse.json({
      items: [
        { event_id: 7, event_title: "Nairobi Tech Meetup", start_time: "2026-12-20T15:00:00Z", status: "going" },
        { event_id: 9, event_title: "Maps and Coffee", start_time: "2026-12-22T09:00:00Z", status: "waitlist" },
      ],
      total: 2,
      page: 1,
      limit: 10,
    });
  }),
];
