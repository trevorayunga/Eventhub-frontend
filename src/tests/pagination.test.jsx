import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Pagination from "../components/Pagination";

describe("Pagination", () => {
  it("shows the page number and goes to the next page", async () => {
    const onPageChange = vi.fn(); // a fake function that records its calls
    render(<Pagination page={2} limit={10} total={25} onPageChange={onPageChange} />);

    expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Next" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
  });

  it("disables Previous on the first page and Next on the last", () => {
    const { rerender } = render(
      <Pagination page={1} limit={10} total={25} onPageChange={() => {}} />
    );
    expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();

    rerender(<Pagination page={3} limit={10} total={25} onPageChange={() => {}} />);
    expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
  });

  it("renders nothing when everything fits on one page", () => {
    const { container } = render(
      <Pagination page={1} limit={10} total={5} onPageChange={() => {}} />
    );
    expect(container).toBeEmptyDOMElement();
  });
});
