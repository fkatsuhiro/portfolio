import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { selectGameFromHub } from "./helpers";

async function openGame(page: Page, name: string) {
  await page.goto("/portfolio/game");
  await selectGameFromHub(page, name);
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

test("connect four: players alternate and four in a row wins", async ({
  page,
}) => {
  await openGame(page, "4並べ");
  await expect(page.getByRole("status")).toHaveText("赤の番です");
  for (const col of [1, 2, 1, 2, 1, 2, 1]) {
    await page.getByRole("button", { name: `${col}列目に入れる` }).click();
  }
  await expect(page.getByRole("status")).toHaveText("赤の勝ち！🎉");
  await expect(
    page.getByRole("button", { name: "3列目に入れる" }),
  ).toBeDisabled();
  await expectNoViolations(page);
});

test("zip: dragging the route in order solves the first puzzle", async ({
  page,
}) => {
  // Dragging needs the whole board on screen.
  await page.setViewportSize({ width: 1280, height: 1200 });
  await openGame(page, "Zip");
  const courses = page
    .getByRole("group", { name: "パズルを選択" })
    .getByRole("button");
  await expect(courses).toHaveCount(10);
  await expectNoViolations(page);
  await page.getByRole("button", { name: "コース1", exact: true }).click();

  // The one solution of puzzle 1 (cell = row * 5 + col).
  const route = [
    18, 23, 24, 19, 14, 13, 8, 9, 4, 3, 2, 1, 0, 5, 10, 11, 6, 7, 12, 17, 22,
    21, 20, 15, 16,
  ];
  const center = async (cell: number) => {
    const box = (await page.locator(`[data-cell="${cell}"]`).boundingBox())!;
    return [box.x + box.width / 2, box.y + box.height / 2] as const;
  };
  await page.locator(`[data-cell="${route[0]}"]`).scrollIntoViewIfNeeded();
  await page.mouse.move(...(await center(route[0])));
  await page.mouse.down();
  for (const cell of route.slice(1)) {
    await page.mouse.move(...(await center(cell)));
  }
  await page.mouse.up();

  await expect(page.getByRole("status")).toContainText(
    /クリア！🎉 タイム \d+\.\d 秒/,
  );
  await expectNoViolations(page);

  // The record is shown on the course tile.
  await page.getByRole("button", { name: "コース一覧" }).click();
  await expect(
    page.getByRole("button", { name: "コース1", exact: true }),
  ).toContainText(/自己ベスト \d+\.\d 秒/);
});

test("2048: arrow keys move tiles and add new ones", async ({ page }) => {
  await openGame(page, "2048");
  const filled = page.getByTestId("tile").filter({ hasText: /\d/ });
  await expect(filled).toHaveCount(2);
  const before = await page.getByTestId("tile").allTextContents();

  // At least two of these directions change any two-tile board.
  for (const key of ["ArrowLeft", "ArrowUp", "ArrowRight", "ArrowDown"]) {
    await page.keyboard.press(key);
  }
  await expect
    .poll(() => page.getByTestId("tile").allTextContents())
    .not.toEqual(before);
  await expectNoViolations(page);
});
