import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { http, HttpResponse } from "msw";
import { setupServer } from "msw/node";
import Admin from "../pages/Admin";
import CommentSection from "../components/CommentSection";
import CategoryFilter from "../components/CategoryFilter";
import { updateCategory } from "../api/categories";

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

const fail = (status, detail) => () => HttpResponse.json({ detail }, { status });
const spam = {
  id: 5,
  user_id: 1,
  event_id: 7,
  body: "Spam",
  created_at: "2026-12-16T09:00:00Z",
};

describe("Admin actions", () => {
  it("changes a user's role", async () => {
    server.use(
      http.patch("*/admin/users/1/role", () =>
        HttpResponse.json({ id: 1, name: "Amina", email: "amina@example.com", role: "organizer" })
      )
    );
    render(<Admin />);
    const select = await screen.findByLabelText("Role for amina@example.com");
    await userEvent.selectOptions(select, "organizer");
    await waitFor(() => expect(select.value).toBe("organizer"));
  });

  it("deletes a category", async () => {
    server.use(http.delete("*/categories/1", () => new HttpResponse(null, { status: 204 })));
    render(<Admin />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    await waitFor(() => expect(screen.queryByText("Tech")).toBeNull());
  });

  it("shows the back end's message when an action fails", async () => {
    server.use(http.delete("*/categories/1", fail(400, "Category is in use")));
    render(<Admin />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Category is in use")).toBeTruthy();
  });

  it("shows an error when the page cannot load", async () => {
    server.use(http.get("*/admin/users", fail(500)));
    render(<Admin />);
    expect(await screen.findByText("Could not load the admin page.")).toBeTruthy();
  });

  it("updates a category", async () => {
    server.use(http.put("*/categories/1", () => HttpResponse.json({ id: 1, name: "Art" })));
    expect(await updateCategory(1, "Art")).toEqual({ id: 1, name: "Art" });
  });
});

describe("Errors", () => {
  it("says when comments cannot load", async () => {
    server.use(http.get("*/comments/", fail(500)));
    render(<CommentSection eventId={7} />);
    expect(await screen.findByText("Could not load comments.")).toBeTruthy();
  });

  it.each([
    [401, "Log in to post a comment."],
    [500, "Could not post your comment."],
  ])("handles a %i when posting", async (status, message) => {
    server.use(http.post("*/comments/", fail(status)));
    render(<CommentSection eventId={7} />);
    await userEvent.type(screen.getByLabelText("Comment"), "Hello");
    await userEvent.click(screen.getByRole("button", { name: "Post" }));
    expect(await screen.findByText(message)).toBeTruthy();
  });

  it("says when a comment cannot be deleted", async () => {
    server.use(
      http.get("*/auth/me", () => HttpResponse.json({ role: "admin" })),
      http.get("*/comments/", () => HttpResponse.json([spam])),
      http.delete("*/admin/comments/5", fail(500))
    );
    render(<CommentSection eventId={7} />);
    await userEvent.click(await screen.findByRole("button", { name: "Delete" }));
    expect(await screen.findByText("Could not delete the comment.")).toBeTruthy();
  });

  it("says when categories cannot load", async () => {
    server.use(http.get("*/categories/", fail(500)));
    render(<CategoryFilter selected="All" onSelect={() => {}} />);
    expect(await screen.findByText("Could not load categories.")).toBeTruthy();
  });
});
