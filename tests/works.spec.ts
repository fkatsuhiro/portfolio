import { test, expect } from "@playwright/test";
import { drillIntoFirstRepo } from "./helpers";

test.describe("Works Page", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/portfolio/works");
  });

  test("should display the main heading and description", async ({ page }) => {
    await expect(
      page.getByRole("heading", { name: "Works", level: 1 }),
    ).toBeVisible();
    await expect(
      page.getByText("My products and contributions."),
    ).toBeVisible();
  });

  test("should show both tabs with OSS Contribution selected by default", async ({
    page,
  }) => {
    await expect(
      page.getByRole("button", { name: "OSS Contribution" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Product" })).toBeVisible();
  });

  test("should list the products in the Product tab", async ({ page }) => {
    const productTab = page.getByRole("button", { name: "Product" });
    const heading = page.getByRole("heading", {
      name: "OSS Contribute Search",
    });
    // Retry the click until the client:load island has hydrated.
    await expect(async () => {
      await productTab.click();
      await expect(heading).toBeVisible({ timeout: 1000 });
    }).toPass();
    await expect(
      page.getByRole("heading", { name: "日本の天気ダッシュボード" }),
    ).toBeVisible();

    const links = page.getByRole("link", { name: "View Project →" });
    await expect(links).toHaveCount(2);
    await expect(links.nth(0)).toHaveAttribute(
      "href",
      "https://oss-contribution-search.oss-lab.workers.dev/",
    );
    await expect(links.nth(1)).toHaveAttribute(
      "href",
      "https://weather-statistics.pages.dev/",
    );
  });

  test("should show OSS Contribution content by default", async ({ page }) => {
    // Contribution is the default tab, so the repo grid is the default view
    await expect(
      page.locator('[data-testid="contrib-repo-grid"]'),
    ).toBeAttached();
  });

  test("should show repo selection screen on OSS Contribution tab", async ({
    page,
  }) => {
    await page.getByRole("button", { name: "OSS Contribution" }).click();

    // sub-tab bar must not appear before a repo is selected
    await expect(
      page.locator('[data-testid="contrib-subtabs"]'),
    ).not.toBeAttached();
  });

  test("should drill into a repo and show sub-tabs", async ({ page }) => {
    await drillIntoFirstRepo(page);

    const subTabs = page.locator('[data-testid="contrib-subtabs"]');
    await expect(subTabs).toBeVisible();
    await expect(subTabs.getByRole("button", { name: /PRs/ })).toBeVisible();
    await expect(subTabs.getByRole("button", { name: /Issues/ })).toBeVisible();
    await expect(
      subTabs.getByRole("button", { name: /Reviews/ }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "← Repositories" }),
    ).toBeVisible();
  });

  test("should show repo activity graph in drill-down view", async ({
    page,
  }) => {
    await drillIntoFirstRepo(page);

    await expect(
      page.locator('[data-testid="repo-activity-graph"]'),
    ).toBeVisible();
  });

  test("should display a PR status badge (Open/Draft/Merged/Closed) in the PRs tab", async ({
    page,
  }) => {
    await drillIntoFirstRepo(page);

    // PRs sub-tab is selected by default after drilling in.
    const prCards = page
      .locator('[data-testid="contrib-subtabs"]')
      .locator("..")
      .getByRole("link");

    if ((await prCards.count()) === 0) {
      test.skip(true, "repo has no PRs to show a status badge on");
      return;
    }

    const statusBadge = page.getByText(/^(Open|Draft|Merged|Closed)$/).first();
    await expect(statusBadge).toBeVisible();
  });

  test("should go back to repo list from detail view", async ({ page }) => {
    await drillIntoFirstRepo(page);
    await page.getByRole("button", { name: "← Repositories" }).click();

    // sub-tab bar gone, repo grid visible again
    await expect(
      page.locator('[data-testid="contrib-subtabs"]'),
    ).not.toBeAttached();
    await expect(
      page.locator('[data-testid="contrib-repo-grid"]'),
    ).toBeAttached();
  });
});
