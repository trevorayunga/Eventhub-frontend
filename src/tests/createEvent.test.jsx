// Tests for the create / edit event form, using the MSW mocks.
import { describe, it, expect, beforeAll, beforeEach, afterEach, afterAll, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useParams } from "react-router-dom";
import { http, HttpResponse } from "msw/http";

// firebase.js needs real keys, so use a fake "nobody is logged in" auth.
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

import { server } from "../mocks/server";
import { events, resetEvents } from "../mocks/data";
import CreateEvent from "../pages/CreateEvent";

vi.setConfig({ testTimeout: 15000 }); // slower machines need more time
beforeAll(() => server.listen({ onUnhandledRequest: "error" }));
// By default the visitor is organizer 1, and there are two categories.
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

// A tiny stand-in for the event page, to see where the form sends us after saving.
function EventStub() {
  const { id } = useParams();
  return <p>Event page {id}</p>;
}

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <Routes>
        <Route path="/events/new" element={<CreateEvent />} />
        <Route path="/events/:id/edit" element={<CreateEvent />} />
        <Route path="/events/:id" element={<EventStub />} />
      </Routes>
    </MemoryRouter>
  );
}

// datetime-local inputs are awkward to type into, so we set their value directly.
function setTime(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

// Set a field value directly. userEvent.type presses one key at a time, which is
// very slow on this machine; the form only cares about the final value.
function setField(label, value) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
}

// Fill the whole form with valid values.
async function fillForm() {
  await screen.findByLabelText("Title"); // wait until the form is shown
  setField("Title", "Launch party");
  setField("Venue", "Hall A");
  setTime("Starts", "2027-03-01T10:00");
  setTime("Ends", "2027-03-01T12:00");
  setField("Capacity", "30");
}

describe("Create event form", () => {
  it("creates an event and goes to its page", async () => {
    renderAt("/events/new");
    await fillForm();
    await screen.findByRole("option", { name: "Music" }); // categories have loaded
    await userEvent.selectOptions(screen.getByLabelText("Category"), "1");
    await userEvent.click(screen.getByRole("button", { name: "Create event" }));

    expect(await screen.findByText("Event page 14")).toBeInTheDocument();
    expect(events.at(-1)).toMatchObject({
      title: "Launch party", venue: "Hall A", capacity: 30, category_id: 1,
    });
  });

  it("refuses an end time before the start time", async () => {
    renderAt("/events/new");
    await fillForm();
    setTime("Ends", "2027-03-01T08:00");
    await userEvent.click(screen.getByRole("button", { name: "Create event" }));
    expect(await screen.findByText("End time must be after the start time.")).toBeInTheDocument();
  });

  it("shows a backend error message (400)", async () => {
    server.use(
      http.post("*/events", () =>
        HttpResponse.json({ detail: "Category not found" }, { status: 400 })
      )
    );
    renderAt("/events/new");
    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Create event" }));
    expect(await screen.findByText("Category not found")).toBeInTheDocument();
  });

  it("shows validation errors from the backend (422 list)", async () => {
    server.use(
      http.post("*/events", () =>
        HttpResponse.json(
          { detail: [{ loc: ["body", "venue"], msg: "String should have at least 1 character", type: "x" }] },
          { status: 422 }
        )
      )
    );
    renderAt("/events/new");
    await fillForm();
    await userEvent.click(screen.getByRole("button", { name: "Create event" }));
    expect(await screen.findByText(/String should have at least 1 character/)).toBeInTheDocument();
  });

  it("tells a normal user that only organizers and admins can create events", async () => {
    server.use(http.get("*/auth/me", () => HttpResponse.json({ id: 50, role: "user" })));
    renderAt("/events/new");
    expect(
      await screen.findByText("Only organizers and admins can create or edit events.")
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Title")).not.toBeInTheDocument();
  });
});

describe("Edit event form", () => {
  it("fills the form with the event and saves the changes", async () => {
    renderAt("/events/1/edit");
    const title = await screen.findByLabelText("Title");
    await waitFor(() => expect(title).toHaveValue("Event 1"));
    expect(screen.getByLabelText("Venue")).toHaveValue("Nairobi");

    await userEvent.clear(title);
    await userEvent.type(title, "Renamed event");
    await userEvent.click(screen.getByRole("button", { name: "Save changes" }));

    expect(await screen.findByText("Event page 1")).toBeInTheDocument();
    expect(events.find((e) => e.id === 1).title).toBe("Renamed event");
  });

  it("shows a message for an unknown event", async () => {
    renderAt("/events/999/edit");
    expect(await screen.findByText("Event not found.")).toBeInTheDocument();
  });
});
