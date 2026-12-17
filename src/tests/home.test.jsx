import { describe, it, expect, beforeAll, afterEach, afterAll } from "vitest";
import { vi } from "vitest";
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { server } from "../mocks/server";
import { resetEvents } from "../mocks/data";
import Home from "../pages/Home";

beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
afterEach(() => {
  server.resetHandlers();
  resetEvents();
});
afterAll(() => server.close());

describe("Home page", () => {
  it("shows three featured events and a link to all events", async () => {
    render(
      <MemoryRouter>
        <Home />
      </MemoryRouter>
    );
    expect(await screen.findAllByRole("article")).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Browse all events" })).toHaveAttribute("href", "/events");
  });
});
