import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import CodingSection from "./CodingSection";
import CodingJourney from "../pages/CodingJourney";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("Coding showcase and journey", () => {
  it("renders verified snapshot KPIs on the homepage without backend availability", () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal("fetch", fetchSpy);

    render(
      <MemoryRouter>
        <CodingSection />
      </MemoryRouter>,
    );

    expect(screen.getByText("Top 4%")).toBeVisible();
    expect(screen.getByText("311")).toBeVisible();
    expect(screen.getByText("206")).toBeVisible();
    expect(screen.getByText("+265")).toBeVisible();
    expect(screen.getByText(/SNAPSHOT, NOT A LIVE FEED/i)).toBeVisible();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("renders full metrics, distinguishes scopes, and supports verified profile links", () => {
    render(
      <MemoryRouter>
        <CodingJourney />
      </MemoryRouter>,
    );

    expect(screen.getAllByText(/C-Score 786/i)[0]).toBeVisible();
    expect(screen.getByText("September 17")).toBeVisible();
    expect(screen.getByText("56 submissions")).toBeVisible();
    expect(screen.getByText("2,202")).toBeVisible();
    expect(screen.getByText(/not unique problems solved/i)).toBeVisible();
    expect(screen.getByText(/not commits/i)).toBeVisible();
    expect(screen.getByText("Challenger")).toBeVisible();
    expect(screen.getByText("Marathoner")).toBeVisible();

    expect(
      screen.getByRole("link", { name: /Codolio · @ykwJND24/i }),
    ).toHaveAttribute("href", "https://codolio.com/profile/ykwJND24");
    expect(
      screen.getByRole("link", { name: /Codeforces · parthdhote54/i }),
    ).toHaveAttribute("href", "https://codeforces.com/profile/parthdhote54");
    expect(
      screen.getByRole("link", { name: /LeetCode · ParthDhote/i }),
    ).toHaveAttribute("href", "https://leetcode.com/u/ParthDhote/");
  });

  it("supports keyboard contest inspection, scope toggle, and evidence modal", () => {
    render(
      <MemoryRouter>
        <CodingJourney />
      </MemoryRouter>,
    );

    const scopeBtn = screen.getByRole("button", { name: /Scope/i });
    expect(scopeBtn).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(scopeBtn);
    expect(scopeBtn).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/not a global competitive programming rank/i),
    ).toBeVisible();

    const prevContestBtn = screen.getByRole("button", {
      name: /Previous contest/i,
    });
    fireEvent.click(prevContestBtn);
    expect(screen.getByText(/Codeforces Round 1090/i)).toBeVisible();

    fireEvent.click(
      screen.getByRole("button", {
        name: /Inspect full-resolution Codolio 2026 Rewind snapshot/i,
      }),
    );
    expect(screen.getByRole("dialog")).toBeVisible();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("handles missing evidence images gracefully without crashing", () => {
    render(
      <MemoryRouter>
        <CodingJourney />
      </MemoryRouter>,
    );

    const images = screen.getAllByRole("img");
    const heatmapImg = images.find((img) =>
      img.getAttribute("src")?.includes("codolio-heatmap-2026"),
    );
    const rewindImg = images.find((img) =>
      img.getAttribute("src")?.includes("codolio-rewind-2026"),
    );
    expect(heatmapImg).toBeDefined();
    expect(rewindImg).toBeDefined();

    fireEvent.error(heatmapImg!);
    fireEvent.error(rewindImg!);

    expect(
      screen.getByText(/Snapshot heatmap graphic is unavailable/i),
    ).toBeVisible();
    expect(
      screen.getByText(/Snapshot image could not be loaded/i),
    ).toBeVisible();
  });
});
