import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import EventCard from "../components/EventCard";
import { events } from "../mocks/data";

// Link needs a router around it, so the test wraps the card in MemoryRouter.
function renderCard(event) {
  return render(
    <MemoryRouter>
      <EventCard event={event} />
    </MemoryRouter>
  );
}

describe("EventCard", () => {
  it("shows the title as a link to the event page", () => {
    renderCard(events[0]); // Event 1, published
    expect(screen.getByRole("link", { name: "Event 1" })).toHaveAttribute("href", "/events/1");
    expect(screen.getByText(/Nairobi/)).toBeInTheDocument();
    expect(screen.queryByText("draft")).not.toBeInTheDocument();
  });

  it("shows a draft badge and a placeholder when there is no description", () => {
    renderCard(events.find((e) => e.id === 13)); // the draft
    expect(screen.getByText("draft")).toBeInTheDocument();
    expect(screen.getByText("No description yet.")).toBeInTheDocument();
  });
});
