// Tests for the Events list page, using the MSW mocks (12 published events).
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw/http";

// firebase.js needs real keys, so use a fake "nobody is logged in" auth.
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import { resetEvents } from "../mocks/data";
import Events from "../pages/Events";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
// D's CategoryFilter and our page both load the categories.
beforeEach(() =>
  server.use(
    http.get("*/auth/me", () => HttpResponse.json({ id: 1, role: "organizer" })),
    http.get("*/categories/", () =>
      HttpResponse.json([
        { id: 1, name: "Music" },
        { id: 2, name: "Tech" },
      ])
    )
  )
);
afterEach(() => {
  server.resetHandlers();
  resetEvents();
});
afterAll(() => server.close());

function renderPage() {
  return render(
    <MemoryRouter>
      <Events />
    </MemoryRouter>
  );
}

describe("Events page", () => {
  it("shows the first page of cards and the page buttons", async () => {
    renderPage();
    expect(await screen.findAllByRole("article")).toHaveLength(9);
    expect(screen.getByText("Page 1 of 2")).toBeInTheDocument();
  });

  it("goes to the second page", async () => {
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Next" }));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(3));
    expect(screen.getByText("Page 2 of 2")).toBeInTheDocument();
  });

  it("searches by text", async () => {
    renderPage();
    await screen.findAllByRole("article");
    await userEvent.type(screen.getByLabelText("Search events"), "event 12");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(1));
    expect(screen.getByRole("link", { name: "Event 12" })).toBeInTheDocument();
  });

  it("filters by category using the category id", async () => {
    renderPage();
    await userEvent.click(await screen.findByRole("button", { name: "Music" }));
    // in the mock data, events 1, 4, 7 and 10 are in category 1 (Music)
    await waitFor(() => expect(screen.getAllByRole("article")).toHaveLength(4));
  });

  it("shows a message when nothing matches", async () => {
    renderPage();
    await screen.findAllByRole("article");
    await userEvent.type(screen.getByLabelText("Search events"), "zzzz");
    await userEvent.click(screen.getByRole("button", { name: "Search" }));
    expect(await screen.findByText("No events found.")).toBeInTheDocument();
  });

  it("shows a New event link to an organizer", async () => {
    renderPage();
    const link = await screen.findByRole("link", { name: "New event" });
    expect(link).toHaveAttribute("href", "/events/new");
  });

  // Loads the page while /auth/me gives `answer`, then checks the link is NOT shown.
  async function expectNoLinkWhen(answer) {
    let asked = false;
    server.use(
      http.get("*/auth/me", () => {
        asked = true;
        return answer();
      })
    );
    renderPage();
    await screen.findAllByRole("article");
    await waitFor(() => expect(asked).toBe(true));
    await new Promise((resolve) => setTimeout(resolve, 50)); // let the answer reach the hook
    expect(screen.queryByRole("link", { name: "New event" })).not.toBeInTheDocument();
  }

  it("hides the New event link from a normal user", async () => {
    await expectNoLinkWhen(() => HttpResponse.json({ id: 3, role: "user" }));
  });

  it("hides the New event link from a visitor who is not logged in", async () => {
    await expectNoLinkWhen(() => HttpResponse.json({ detail: "Invalid or expired token" }, { status: 401 }));
  });
});
