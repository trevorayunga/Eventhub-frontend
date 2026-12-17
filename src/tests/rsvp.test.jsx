import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { setupServer } from "msw/node";
import RSVPButton from "../components/RSVPButton";
import AttendeeList from "../components/AttendeeList";
import MyEvents from "../pages/MyEvents";
import { resetRsvpMocks, rsvpHandlers } from "../mocks/rsvpHandlers";
import useCurrentUser from "../hooks/useCurrentUser";

// we fake the login, so we dont need the Auth person code
vi.mock("../hooks/useCurrentUser", () => ({ default: vi.fn() }));
// firebase need real keys, so we fake it too (no keys in the test)
vi.mock("../firebase", () => ({ auth: { currentUser: null } }));

const server = setupServer(...rsvpHandlers);

beforeAll(() => server.listen());
afterEach(() => {
  cleanup();
  server.resetHandlers();
  resetRsvpMocks();
});
// every test start with a logged in user
beforeEach(() => {
  vi.mocked(useCurrentUser).mockReturnValue({ user: { id: 99, name: "Me" } });
});
afterAll(() => server.close());

function show(ui) {
  return render(<MemoryRouter>{ui}</MemoryRouter>);
}

describe("RSVPButton", () => {
  it("shows RSVP and seats left", async () => {
    show(<RSVPButton eventId={7} />);
    expect(await screen.findByRole("button", { name: "RSVP" })).toBeTruthy();
    expect(screen.getByText("1 seats left")).toBeTruthy();
  });

  it("changes to Cancel RSVP after joining", async () => {
    show(<RSVPButton eventId={7} />);
    await userEvent.click(await screen.findByRole("button", { name: "RSVP" }));
    expect(await screen.findByRole("button", { name: "Cancel RSVP" })).toBeTruthy();
    expect(screen.getByText("Event is full")).toBeTruthy();
  });

  it("offers the waitlist when event is full", async () => {
    resetRsvpMocks(3);
    show(<RSVPButton eventId={7} />);
    await userEvent.click(await screen.findByRole("button", { name: "Join waitlist" }));
    expect(await screen.findByRole("button", { name: "Leave waitlist" })).toBeTruthy();
  });

  it("goes back to RSVP after cancel", async () => {
    resetRsvpMocks(3, "going");
    show(<RSVPButton eventId={7} />);
    await userEvent.click(await screen.findByRole("button", { name: "Cancel RSVP" }));
    expect(await screen.findByRole("button", { name: "RSVP" })).toBeTruthy();
  });

  it("asks to log in when nobody is logged in", () => {
    vi.mocked(useCurrentUser).mockReturnValue({ user: null });
    show(<RSVPButton eventId={7} />);
    expect(screen.getByText("Log in to RSVP")).toBeTruthy();
  });
});

describe("AttendeeList", () => {
  it("lists the attendees", async () => {
    show(<AttendeeList eventId={7} />);
    expect(await screen.findByText("Amina")).toBeTruthy();
    expect(screen.getByText("Attendees (3)")).toBeTruthy();
  });
});

describe("MyEvents", () => {
  it("lists my events", async () => {
    show(<MyEvents />);
    expect(await screen.findByText("Nairobi Tech Meetup")).toBeTruthy();
    expect(screen.getByText("Maps and Coffee")).toBeTruthy();
  });
});