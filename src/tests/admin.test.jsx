import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import Admin from "../pages/Admin";
import CommentSection from "../components/CommentSection";
import CategoryFilter from "../components/CategoryFilter";

// firebase needs real keys, so we fake it
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

const server = setupServer(
  http.get("*/categories/", () => HttpResponse.json([{ id: 1, name: "Tech" }])),
  http.post("*/categories/", () => HttpResponse.json({ id: 2, name: "Music" }, { status: 201 })),
  http.get("*/admin/users", () =>
    HttpResponse.json([{ id: 1, name: "Amina", email: "amina@example.com", role: "user" }])
  ),
  http.get("*/auth/me", () => HttpResponse.json({ role: "user" })),
  http.get("*/comments/", () => HttpResponse.json([])),
  http.post("*/comments/", () =>
    HttpResponse.json(
      { id: 1, user_id: 1, event_id: 7, body: "See you there", created_at: "2026-12-16T09:00:00Z" },
      { status: 201 }
    )
  )
);

beforeAll(() => server.listen());
afterEach(() => {
  cleanup();
  server.resetHandlers();
});
afterAll(() => server.close());

describe("Admin", () => {
  it("lists users and adds a category", async () => {
    render(<Admin />);
    expect(await screen.findByText("Amina (amina@example.com)")).toBeTruthy();
    await userEvent.type(screen.getByLabelText("New category"), "Music");
    await userEvent.click(screen.getByRole("button", { name: "Add" }));
    expect(await screen.findByText("Music")).toBeTruthy();
  });

  it("blocks people who are not admins", async () => {
    server.use(http.get("*/admin/users", () => new HttpResponse(null, { status: 403 })));
    render(<Admin />);
    expect(await screen.findByText("Admins only.")).toBeTruthy();
  });
});

describe("CommentSection", () => {
  it("posts a comment", async () => {
    render(<CommentSection eventId={7} />);
    await userEvent.type(screen.getByLabelText("Comment"), "See you there");
    await userEvent.click(screen.getByRole("button", { name: "Post" }));
    expect(await screen.findByText("See you there")).toBeTruthy();
  });
});

describe("Admin comment delete", () => {
  it("lets an admin delete a comment", async () => {
    server.use(
      http.get("*/auth/me", () => HttpResponse.json({ role: "admin" })),
      http.get("*/comments/", () =>
        HttpResponse.json([
          { id: 5, user_id: 1, event_id: 7, body: "Spam", created_at: "2026-12-16T09:00:00Z" },
        ])
      ),
      http.delete("*/admin/comments/5", () => new HttpResponse(null, { status: 204 }))
    );
    render(<CommentSection eventId={7} />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByText("Spam")).toBeNull());
  });
});

describe("CategoryFilter", () => {
  it("sends the chosen category to the parent", async () => {
    const onSelect = vi.fn();
    render(<CategoryFilter selected="All" onSelect={onSelect} />);
    await userEvent.click(await screen.findByRole("button", { name: "Tech" }));
    expect(onSelect).toHaveBeenCalledWith("Tech");
  });
});
