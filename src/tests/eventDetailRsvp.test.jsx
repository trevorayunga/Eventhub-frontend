import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { setupServer } from "msw/node";
import EventDetail from "../pages/EventDetail";
import { handlers } from "../mocks/handlers";
import useCurrentUser from "../hooks/useCurrentUser";

// we fake the login, so each test can choose who is looking
vi.mock("../hooks/useCurrentUser", () => ({ default: vi.fn() }));
// firebase need real keys, so we fake it also
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

const server = setupServer(...handlers);

beforeAll(() => server.listen());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

// open the page of event number 1, as this person
function showAs(user) {
  vi.mocked(useCurrentUser).mockReturnValue({ user: user });
  return render(
    <MemoryRouter initialEntries={["/events/1"]}>
      <Routes>
        <Route path="/events/:id" element={<EventDetail />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("EventDetail RSVP spot", () => {
  it("asks a visitor to log in", async () => {
    showAs(null);
    expect(await screen.findByText("Log in to RSVP")).toBeTruthy();
    expect(screen.queryByText("Attendees (3)")).toBeNull();
  });

  it("shows the RSVP button but no attendees to a normal user", async () => {
    showAs({ id: 999, role: "user" });
    expect(await screen.findByRole("button", { name: "RSVP" })).toBeTruthy();
    expect(screen.queryByText("Attendees (3)")).toBeNull();
  });

  it("shows the attendees to an admin", async () => {
    showAs({ id: 999, role: "admin" });
    // this one wait for the list, which load after the event
    expect(await screen.findByText("Attendees (3)")).toBeTruthy();
  });
});