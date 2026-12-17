// Checks that api/events.js and the MSW handlers agree with each other.
// vite.config.js already sets the jsdom environment and globals.
import { describe, it, expect, beforeAll, afterEach, afterAll, vi } from "vitest";

// client.js imports firebase.js, which needs real keys. Replace it with a fake
// "nobody is logged in" auth so the test does not need a .env file.
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import { resetEvents } from "../mocks/data";
import {
  getEvents, getMyEvents, getEvent, createEvent, updateEvent, deleteEvent,
} from "../api/events";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => { server.resetHandlers(); resetEvents(); });
afterAll(() => server.close());

describe("events api with mocks", () => {
  it("lists published events in the page format", async () => {
    const page = await getEvents({ page: 1, limit: 10 });
    expect(page.total).toBe(12); // the draft is hidden
    expect(page.items).toHaveLength(10);
    expect(page).toMatchObject({ page: 1, limit: 10 });
  });

  it("searches by title", async () => {
    const page = await getEvents({ search: "event 12" });
    expect(page.total).toBe(1);
    expect(page.items[0].id).toBe(12);
  });

  it("filters by category", async () => {
    const page = await getEvents({ categoryId: 1 });
    expect(page.items.every((e) => e.category_id === 1)).toBe(true);
  });

  it("gets one event and rejects with 404 for an unknown one", async () => {
    expect((await getEvent(1)).title).toBe("Event 1");
    await expect(getEvent(999)).rejects.toMatchObject({
      response: { status: 404, data: { detail: expect.any(String) } },
    });
  });

  it("mine includes my draft", async () => {
    const page = await getMyEvents();
    expect(page.items.map((e) => e.id)).toContain(13);
  });

  it("creates, edits and deletes an event", async () => {
    const created = await createEvent({
      title: "New", venue: "Here", capacity: 5,
      start_time: "2027-03-01T10:00:00", end_time: "2027-03-01T11:00:00",
    });
    expect(created.id).toBe(14);

    const edited = await updateEvent(created.id, { title: "Renamed" });
    expect(edited.title).toBe("Renamed");
    expect(edited.venue).toBe("Here"); // fields we did not send stay the same

    await deleteEvent(created.id);
    await expect(getEvent(created.id)).rejects.toMatchObject({
      response: { status: 404 },
    });
  });
});
