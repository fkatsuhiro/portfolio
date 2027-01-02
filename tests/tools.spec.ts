import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { selectGameFromHub as selectFromHub } from "./helpers";

async function openTool(page: Page, name: string) {
  await page.goto("/portfolio/tools");
  await selectFromHub(page, name);
}

async function expectNoViolations(page: Page) {
  // A button clicked a moment ago is still fading between colors.
  await page.evaluate(() =>
    Promise.all(document.getAnimations().map((a) => a.finished)),
  );
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
    .analyze();
  expect(violations).toEqual([]);
}

test("amidakuji shows the results only after the reveal", async ({ page }) => {
  await openTool(page, "あみだくじ");
  await page.getByLabel("本数").selectOption("3");
  await page.getByLabel("1人目の名前").fill("Alex");
  await page.getByRole("button", { name: "くじを作る" }).click();

  await expect(page.getByTestId("amida-board")).toBeVisible();
  await expect(page.getByTestId("amida-results")).toHaveCount(0);

  await page.getByRole("button", { name: "結果を見る" }).click();
  const results = page.getByTestId("amida-results").getByRole("listitem");
  await expect(results).toHaveCount(3);
  await expect(results.first()).toContainText("Alex");
  await expect(results.filter({ hasText: "当たり" })).toHaveCount(1);
  await page.getByRole("button", { name: "参加者2" }).click();
  await expect(page.getByTestId("amida-path")).toBeVisible();
  await expectNoViolations(page);
});

test("team splitter divides the named members", async ({ page }) => {
  await openTool(page, "チーム分け");
  const split = page.getByRole("button", { name: "チームを分ける" });
  await expect(split).toBeDisabled();

  await page.getByLabel("チーム数").selectOption("3");
  for (const name of ["a1", "b2", "c3", "d4"]) {
    await page.getByLabel("メンバー名").fill(name);
    await page.getByLabel("メンバー名").press("Enter");
  }
  await split.click();

  await expect(page.getByTestId("team")).toHaveCount(3);
  await expect(page.getByTestId("team").getByRole("listitem")).toHaveCount(4);
  await expectNoViolations(page);
});

test("character counter has an input and a count slot", async ({ page }) => {
  await openTool(page, "文字数カウンター");
  await page.getByLabel("文章を入力").fill("hello");
  await expect(page.getByTestId("char-count")).toBeVisible();
  await expectNoViolations(page);
});

test("RGB checker shows the values of the hovered color", async ({ page }) => {
  await openTool(page, "RGBチェッカー");
  await page.getByRole("button", { name: "#3B82F6" }).hover();
  await expect(page.getByRole("status")).toContainText("#3B82F6");
  await expect(page.getByRole("status")).toContainText("rgb(59, 130, 246)");
  await expectNoViolations(page);
});
