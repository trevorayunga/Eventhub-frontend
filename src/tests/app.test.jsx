import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { http, HttpResponse } from "msw/http";

// firebase need real keys, so we fake it
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import App from "../App";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

function openApp(address, who) {
  // who() builds a NEW response for every request (see the note below)
  server.use(http.get("*/auth/me", () => who()));
  return render(
    <MemoryRouter initialEntries={[address]}>
      <App />
    </MemoryRouter>
  );
}

// These are functions, not ready-made responses. A response body can be read only
// once, and the Navbar and the page can both ask /auth/me in the same test.
const nobody = () => HttpResponse.json({ detail: "no" }, { status: 401 });
const admin = () => HttpResponse.json({ id: 1, role: "admin" });

describe("App", () => {
  it("shows the Navbar and a Log in link to a visitor", async () => {
    openApp("/events", nobody);
    expect(await screen.findByText("Log in")).toBeTruthy();
    expect(screen.queryByText("Admin")).toBeNull();
  });

  it("shows My Events and Admin to an admin", async () => {
    openApp("/events", admin);
    expect(await screen.findByText("My Events")).toBeTruthy();
    expect(screen.getByText("Admin")).toBeTruthy();
  });

  it("shows the not found page for a bad address", async () => {
    openApp("/nothing-here", nobody);
    expect(await screen.findByText("Page not found")).toBeTruthy();
  });
});
