import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("main, library and introduction pass automated accessibility checks", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  for (const route of ["/#atlas", "/#library", "/#learn"]) {
    await page.goto(route);
    await page.waitForTimeout(1400);
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations, route).toEqual([]);
  }
});

test("English detail panels pass automated accessibility checks", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#hexagram/54");
  await page
    .getByRole("dialog")
    .getByRole("button", { name: "Switch to English" })
    .click();
  for (const tab of ["Meaning", "Structure", "Relationships"]) {
    await page.getByRole("tab", { name: tab, exact: true }).click();
    await expect
      .poll(() =>
        page
          .locator(".detail-tab-content")
          .evaluate((el) => getComputedStyle(el).opacity),
      )
      .toBe("1");
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations, tab).toEqual([]);
  }
});
