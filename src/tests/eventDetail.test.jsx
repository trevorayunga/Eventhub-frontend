// Tests for the EventDetail page, using the MSW mocks from src/mocks.
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { http, HttpResponse } from "msw/http";

// firebase.js needs real keys, so use a fake "nobody is logged in" auth.
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import { resetEvents } from "../mocks/data";
import EventDetail from "../pages/EventDetail";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
// D's CommentSection calls these two endpoints, so the test answers them.
beforeEach(() =>
  server.use(
    http.get("*/comments/", () => HttpResponse.json([])),
    http.get("*/auth/me", () => HttpResponse.json({ role: "user" }))
  )
);
afterEach(() => {
  server.resetHandlers();
  resetEvents();
});
afterAll(() => server.close());

// MemoryRouter fakes the browser URL, so useParams() finds the id.
function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events/:id" element={<EventDetail />} />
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
