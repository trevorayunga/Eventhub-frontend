// Checks that the event addresses open the right pages. The important one: "/events/new"
// must open the create form, NOT the event page with id "new".
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw/http";

// firebase.js needs real keys, so use a fake "nobody is logged in" auth.
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import { resetEvents } from "../mocks/data";
import AppRoutes from "../routes/AppRoutes";

vi.setConfig({ testTimeout: 15000 }); // slower machines need more time
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
// The pages load these while they open; the visitor is organizer 1.
beforeEach(() =>
  server.use(
    http.get("*/auth/me", () => HttpResponse.json({ id: 1, role: "organizer" })),
    http.get("*/categories/", () => HttpResponse.json([{ id: 1, name: "Music" }])),
    http.get("*/comments/", () => HttpResponse.json([]))
  )
);
afterEach(() => {
  server.resetHandlers();
  resetEvents();
});
afterAll(() => server.close());

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AppRoutes />
    </MemoryRouter>
  );
}

describe("event routes", () => {
  it("/events/new opens the create form", async () => {
    renderAt("/events/new");
    expect(await screen.findByRole("heading", { name: "Create event" })).toBeInTheDocument();
    expect(screen.queryByText("Event not found.")).not.toBeInTheDocument();
  });

  it("/events/1/edit opens the edit form", async () => {
    renderAt("/events/1/edit");
    expect(await screen.findByRole("heading", { name: "Edit event" })).toBeInTheDocument();
  });

  it("/events/1 still opens the event page", async () => {
    renderAt("/events/1");
    expect(await screen.findByRole("heading", { name: "Event 1" })).toBeInTheDocument();
  });
});
