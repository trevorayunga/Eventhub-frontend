// Tests for the EventDetail page, using the MSW mocks from src/mocks.
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from "vitest";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw/http";

// firebase.js needs real keys, so use a fake "nobody is logged in" auth.
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import { events, resetEvents } from "../mocks/data";
import EventDetail from "../pages/EventDetail";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
// D's CommentSection calls these two endpoints, so the test answers them.
// By default the visitor is a normal user (no Edit / Delete buttons).
beforeEach(() =>
  server.use(
    http.get("*/comments/", () => HttpResponse.json([])),
    http.get("*/auth/me", () => HttpResponse.json({ id: 50, role: "user" }))
  )
);
afterEach(() => {
  server.resetHandlers();
  resetEvents();
  vi.restoreAllMocks();
});
afterAll(() => server.close());

// Make GET /auth/me answer with a specific logged-in person.
function loggedInAs(me) {
  server.use(http.get("*/auth/me", () => HttpResponse.json(me)));
}

// Give pending requests a moment to finish (used when we expect something NOT to appear).
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 50)));

// MemoryRouter fakes the browser URL, so useParams() finds the id.
// /events is a tiny stand-in for the list page, to check where Delete sends us.
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events/:id" element={<EventDetail />} />
        <Route path="/events" element={<p>Events list page</p>} />
      </Routes>
    </MemoryRouter>
  );
}

describe("EventDetail page", () => {
  it("shows the event details", async () => {
    renderAt("/events/1");
    expect(await screen.findByRole("heading", { name: "Event 1" })).toBeInTheDocument();
    expect(screen.getByText("Nairobi")).toBeInTheDocument();
    expect(screen.getByText("Description for event 1")).toBeInTheDocument();
  });

  it("shows a status badge and a placeholder for a draft without description", async () => {
    renderAt("/events/13");
    expect(await screen.findByText("No description yet.")).toBeInTheDocument();
    expect(screen.getByText("draft")).toBeInTheDocument();
  });

  it("shows a message for an unknown event", async () => {
    renderAt("/events/999");
    expect(await screen.findByText("Event not found.")).toBeInTheDocument();
  });

  it("has the RSVP spot and the comments section", async () => {
    renderAt("/events/1");
    expect(await screen.findByTestId("rsvp-spot")).toBeInTheDocument();
    expect(await screen.findByText("Comments (0)")).toBeInTheDocument();
  });
});

describe("Edit and Delete buttons", () => {
  it("are shown to the organizer who owns the event", async () => {
    loggedInAs({ id: 1, role: "organizer" }); // event 1 belongs to user 1 in the mock data
    renderAt("/events/1");
    expect(await screen.findByRole("link", { name: "Edit" })).toHaveAttribute("href", "/events/1/edit");
    expect(screen.getByRole("button", { name: "Delete" })).toBeInTheDocument();
  });

  it("are shown to an admin on any event", async () => {
    loggedInAs({ id: 99, role: "admin" });
    renderAt("/events/1");
    expect(await screen.findByRole("link", { name: "Edit" })).toBeInTheDocument();
  });

  it("are hidden from another organizer", async () => {
    loggedInAs({ id: 2, role: "organizer" });
    renderAt("/events/1");
    await screen.findByRole("heading", { name: "Event 1" });
    await settle();
    expect(screen.queryByRole("link", { name: "Edit" })).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("are hidden from a normal user, even the creator", async () => {
    loggedInAs({ id: 1, role: "user" }); // the backend would answer 403 for this role
    renderAt("/events/1");
    await screen.findByRole("heading", { name: "Event 1" });
    await settle();
    expect(screen.queryByRole("button", { name: "Delete" })).not.toBeInTheDocument();
  });

  it("delete the event after confirming and go back to the list", async () => {
    loggedInAs({ id: 1, role: "organizer" });
    vi.spyOn(window, "confirm").mockReturnValue(true); // pretend the user clicked OK
    renderAt("/events/1");
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Events list page")).toBeInTheDocument();
    expect(events.find((e) => e.id === 1)).toBeUndefined();
  });

  it("do nothing when the user cancels the confirmation", async () => {
    loggedInAs({ id: 1, role: "organizer" });
    vi.spyOn(window, "confirm").mockReturnValue(false); // pretend the user clicked Cancel
    renderAt("/events/1");
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(screen.getByRole("heading", { name: "Event 1" })).toBeInTheDocument();
    expect(events.find((e) => e.id === 1)).toBeDefined();
  });
});
