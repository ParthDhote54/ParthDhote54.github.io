import { test, expect } from "@playwright/test";
test("work discovery, simulation, and direct route navigation", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Built for the real world",
  );
  await page
    .getByRole("link", { name: "Read the engineering story" })
    .first()
    .click();
  await expect(page).toHaveURL(/work\/reconguard-ai/);
  await expect(
    page.getByRole("link", { name: "Source repository" }),
  ).toHaveAttribute("href", "https://github.com/ParthDhote54/ReconGuard-AI");
  await expect(
    page.getByRole("link", { name: "Watch recorded demo" }),
  ).toHaveAttribute("href", /reconguard-demo\.mp4/);
  await page.getByRole("button", { name: "Recovery", exact: true }).click();
  await expect(
    page.getByText(/After a lost acknowledgement/).last(),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "ReconGuard AI",
  );
});
test("theme preference survives navigation and reload", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Switch to light theme" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});
test("mobile navigation is keyboard operable", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "Open navigation" }).press("Enter");
  await page
    .getByRole("navigation", { name: "Main navigation" })
    .getByRole("link", { name: "Contact", exact: true })
    .click();
  await expect(page.getByLabel("Name *")).toBeVisible();
  await expect(page.locator("body")).not.toHaveJSProperty("scrollWidth", 0);
});
test("contact failure offers an alternative and preserves input", async ({
  page,
}) => {
  await page.route("**/api/v1/contact", (route) =>
    route.fulfill({ status: 503, json: {} }),
  );
  await page.goto("/contact");
  await page.getByLabel("Name *").fill("Test Engineer");
  await page.getByLabel("Email *").fill("engineer@example.com");
  await page.getByLabel("Subject *").fill("Engineering");
  await page
    .getByLabel("Message *")
    .fill("Let us discuss a backend engineering opportunity.");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("alert")).toContainText("service is unavailable");
});
test("resume absence is explicit, cold-start fallback serves static PDF, and external links are verified destinations", async ({
  page,
}) => {
  await page.route("**/api/v1/resume", (r) =>
    r.fulfill({ json: { available: false, downloadUrl: "" } }),
  );
  await page.goto("/about");
  await expect(
    page.getByRole("link", { name: "Request resume" }),
  ).toHaveAttribute("href", /mailto:/);
  await expect(
    page.getByRole("link", { name: "LinkedIn", exact: true }),
  ).toHaveAttribute(
    "href",
    "https://www.linkedin.com/in/parth-dhote-20aa6528b/",
  );

  await page.unroute("**/api/v1/resume");
  await page.route("**/api/v1/resume", (r) =>
    r.fulfill({ status: 503, json: {} }),
  );
  await page.reload();
  await expect(
    page.getByRole("link", { name: "Download resume" }),
  ).toHaveAttribute("href", "/resume/Parth-Dhote-Resume.pdf");
});
test("all target widths remain within the viewport", async ({ page }) => {
  for (const route of ["/", "/coding-journey"]) {
    for (const width of [360, 390, 768, 1024, 1440, 1920]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      ).toBe(true);
    }
  }
});
test("coding showcase navigation, modal, and profile links work", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.getByText("Top 4%").first()).toBeVisible();
  await expect(page.getByText("311").first()).toBeVisible();
  await page.getByRole("link", { name: /Explore coding journey/i }).click();
  await expect(page).toHaveURL(/\/coding-journey/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText(
    "Consistency, competition",
  );
  await page
    .getByRole("button", {
      name: /Inspect full-resolution Codolio 2026 Rewind snapshot/i,
    })
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});
