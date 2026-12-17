import {
  render,
  screen,
  fireEvent,
  waitFor,
  cleanup,
} from "@testing-library/react";
import { afterEach, describe, it, expect, vi } from "vitest";
import Contact from "./Contact";
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
describe("Contact workflow", () => {
  it("blocks invalid input with useful errors", async () => {
    const request = vi.fn();
    vi.stubGlobal("fetch", request);
    render(<Contact />);
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Please enter your name.")).toBeVisible();
    expect(request).not.toHaveBeenCalled();
  });
  it("reports persistence without claiming delivery", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: "RECEIVED", emailDelivered: false }),
      }),
    );
    render(<Contact />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() =>
      expect(screen.getByText("Your message is saved.")).toBeVisible(),
    );
    expect(
      screen.getByText(/Email notifications are not configured/),
    ).toBeVisible();
  });
  it("keeps content available after an API failure", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 503 }),
    );
    render(<Contact />);
    fill();
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent(
        "service is unavailable",
      ),
    );
    expect(screen.getByLabelText(/Message/)).toHaveValue(
      "A sufficiently detailed engineering opportunity.",
    );
  });
});
function fill() {
  fireEvent.change(screen.getByLabelText(/Name/), {
    target: { value: "Test Engineer" },
  });
  fireEvent.change(screen.getByLabelText(/Email/), {
    target: { value: "engineer@example.com" },
  });
  fireEvent.change(screen.getByLabelText(/Subject/), {
    target: { value: "Engineering role" },
  });
  fireEvent.change(screen.getByLabelText(/^Message/), {
    target: { value: "A sufficiently detailed engineering opportunity." },
  });
}
