import { test, expect } from "@playwright/test";
import {
  hexagrams,
  complement,
  reverse,
  nuclear,
  changeLine,
  searchHexagrams,
  trigrams,
} from "../src/data";

test("all 64 structures match the received upper/lower trigram table", () => {
  const table = [
    [1, 43, 14, 34, 9, 5, 26, 11],
    [10, 58, 38, 54, 61, 60, 41, 19],
    [13, 49, 30, 55, 37, 63, 22, 36],
    [25, 17, 21, 51, 42, 3, 27, 24],
    [44, 28, 50, 32, 57, 48, 18, 46],
    [6, 47, 64, 40, 59, 29, 4, 7],
    [33, 31, 56, 62, 53, 39, 52, 15],
    [12, 45, 35, 16, 20, 8, 23, 2],
  ];
  expect(hexagrams).toHaveLength(64);
  expect(new Set(hexagrams.map((h) => h.value)).size).toBe(64);
  trigrams.forEach((lower, row) =>
    trigrams.forEach((upper, col) => {
      const h = hexagrams[table[row][col] - 1];
      expect(h.upper.value).toBe(upper.value);
      expect(h.lower.value).toBe(lower.value);
      expect(h.bits).toHaveLength(6);
      expect(h.meaning.zh.length).toBeGreaterThan(30);
      expect(h.meaning.en.length).toBeGreaterThan(100);
    }),
  );
});

test("relationship algorithms are complete and reversible", () => {
  const edges = new Set<string>();
  let selfReversed = 0;
  for (const h of hexagrams) {
    expect(complement(complement(h.value).value).id).toBe(h.id);
    expect(reverse(reverse(h.value).value).id).toBe(h.id);
    if (reverse(h.value).id === h.id) selfReversed++;
    const neighbors = new Set<number>();
    for (let line = 0; line < 6; line++) {
      const next = changeLine(h.value, line);
      expect(changeLine(next.value, line).id).toBe(h.id);
      neighbors.add(next.id);
      edges.add([h.id, next.id].sort((a, b) => a - b).join("-"));
    }
    expect(neighbors.size).toBe(6);
    const expectedNuclearBits = [1, 2, 3, 2, 3, 4].map((i) => h.bits[i]);
    expect(nuclear(h.value).bits).toEqual(expectedNuclearBits);
  }
  expect(edges.size).toBe(192);
  expect(selfReversed).toBe(8);
  expect(changeLine(63, 0).id).toBe(44);
  expect(reverse(hexagrams[10].value).id).toBe(12);
  expect(complement(hexagrams[62].value).id).toBe(64);
});

test("search works across Chinese, English, pinyin and numbers", () => {
  expect(searchHexagrams("乾").some((h) => h.id === 1)).toBeTruthy();
  expect(searchHexagrams("qian").map((h) => h.id)).toContain(15);
  expect(searchHexagrams("qián").map((h) => h.id)).toContain(1);
  expect(searchHexagrams("the creative").map((h) => h.id)).toContain(1);
  expect(searchHexagrams("64").map((h) => h.id)).toContain(64);
  expect(searchHexagrams("water").length).toBeGreaterThan(0);
  expect(searchHexagrams("not-a-hexagram")).toHaveLength(0);
});

test("atlas opens details, changes a line and follows relationships", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await expect(page.locator(".atlas-node")).toHaveCount(64);
  await expect(page.locator("html")).toHaveAttribute("lang", "zh-CN");
  await page.getByRole("button", { name: "走进这一卦" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".detail-title h1")).toHaveText("乾");
  await page.getByRole("button", { name: "初爻，阳，点击改变" }).click();
  await expect(page.locator(".result-link strong")).toHaveText("姤");
  await page.locator(".result-link").click();
  await expect(page.locator(".detail-title h1")).toHaveText("姤");
  await expect(page).toHaveURL(/hexagram\/44/);
  await page.getByRole("tab", { name: "关系与转化" }).click();
  await expect(page.locator(".relationship-row")).toHaveCount(3);
  await expect(page.locator(".line-neighbors button")).toHaveCount(6);
  await page.locator(".relationship-row").filter({ hasText: "综卦" }).click();
  await expect(page.locator(".detail-title h1")).toHaveText("夬");
  await page.getByRole("button", { name: "收藏此卦" }).click();
  await expect(page.getByRole("button", { name: "取消收藏" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: "六十四卦", exact: true }).click();
  await page.getByRole("button", { name: "我的收藏" }).click();
  await expect(page.locator(".library-hex")).toHaveCount(1);
  await expect(page.locator(".library-hex-name")).toContainText("夬");
  await page.reload();
  await page.getByRole("button", { name: "我的收藏" }).click();
  await expect(page.locator(".library-hex")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("search, view modes and bilingual content stay functional", async ({
  page,
}) => {
  await page.goto("/");
  await page
    .getByRole("button", { name: "八卦矩阵 上下相叠，万象由生" })
    .click();
  await expect(page.locator(".atlas-viewport")).toHaveClass(/layout-matrix/);
  await page.getByRole("switch", { name: "错卦: 阴阳互换" }).click();
  await expect(
    page.getByRole("switch", { name: "错卦: 阴阳互换" }),
  ).toHaveAttribute("aria-checked", "true");
  await page.getByRole("combobox").fill("不存在");
  await expect(page.locator(".search-empty")).toBeVisible();
  await page.getByRole("combobox").fill("未济");
  await page.getByRole("combobox").press("Enter");
  await expect(page.locator(".detail-title h1")).toHaveText("未济");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("button", { name: "Explore this hexagram" }).click();
  await expect(page.locator(".detail-title")).toContainText(
    "Before Completion",
  );
  await expect(page.locator(".meaning-copy p")).toContainText(
    "Fire above water",
  );
  await page.getByRole("tab", { name: "Structure", exact: true }).click();
  await expect(page.locator(".binary-code")).toHaveText("101010");
  await page
    .getByRole("button", { name: "Close details", exact: true })
    .click();
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the four-step guide is interactive", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "探索指南", exact: true }).click();
  await page.locator(".single-line-demo").click();
  await expect(page.locator(".single-line-demo b")).toHaveText("阴");
  await page.getByRole("button", { name: "继续发现" }).click();
  await page.locator(".trigram-picker button").last().click();
  await expect(page.locator(".trigram-demo-main h2")).toHaveText("坤 · 地");
  await page.getByRole("button", { name: "继续发现" }).click();
  await expect(page.locator(".composed-hex h2")).toContainText("泰");
  await page.getByRole("button", { name: "交换上下卦" }).click();
  await expect(page.locator(".composed-hex h2")).toContainText("否");
  await page.getByRole("button", { name: "继续发现" }).click();
  await page.getByRole("button", { name: "改变第1爻" }).click();
  await expect(page.locator(".guide-change-result h2")).toHaveText("姤");
  await page.getByRole("button", { name: "进入万象星图" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".hex-preview h2")).toHaveText("姤");
});

test("mobile controls, details and library have no horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByRole("button", { name: "打开星图控制面板" }).click();
  await expect(page.locator(".sidebar")).toBeVisible();
  await page
    .getByRole("button", { name: "八卦矩阵 上下相叠，万象由生" })
    .click();
  await expect(page.locator(".sidebar")).not.toBeVisible();
  await expect(page.locator(".atlas-viewport")).toHaveClass(/layout-matrix/);
  await page.getByRole("button", { name: "走进这一卦" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(
    await page
      .locator(".detail-modal")
      .evaluate((e) => e.scrollWidth <= e.clientWidth + 1),
  ).toBeTruthy();
  await page.getByRole("button", { name: "关闭详情" }).click();
  await page.getByRole("button", { name: "六十四卦", exact: true }).click();
  await expect(page.locator(".library-hex")).toHaveCount(64);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});

test("reduced motion and direct detail links are supported", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/#hexagram/11");
  await expect(page.locator(".detail-title h1")).toHaveText("泰");
  await page.getByRole("button", { name: "关闭详情" }).click();
  await expect(page.locator(".rotation-control")).toBeDisabled();
  await page.getByRole("button", { name: "关于此图", exact: true }).click();
  await expect(page.locator(".source-links a")).toHaveCount(2);
  await expect(page.locator(".about-modal")).toContainText("192");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("keyboard navigation and language switching work within a detail", async ({
  page,
}) => {
  await page.goto("/");
  await page.locator(".atlas-node-layer").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".rotation-control")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
  await page.locator(".atlas-node").first().focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog).toBeVisible();
  await dialog.getByRole("button", { name: "Switch to English" }).click();
  await expect(page.locator(".meaning-copy p")).toContainText("Six yang lines");
  await page.getByRole("tab", { name: "Meaning", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(
    page.getByRole("tab", { name: "Structure", exact: true }),
  ).toBeFocused();
  await expect(page.locator(".binary-code")).toHaveText("111111");
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".relationship-row")).toHaveCount(3);
  await page.keyboard.press("Escape");
  await expect(page.locator(".atlas-node").first()).toBeFocused();
});

test("browser history preserves the library as the detail origin", async ({
  page,
}) => {
  await page.goto("/#library");
  await page.locator(".library-hex").nth(10).click();
  await expect(page.locator(".detail-title h1")).toHaveText("泰");
  await page.getByRole("button", { name: "下一卦" }).click();
  await expect(page.locator(".detail-title h1")).toHaveText("否");
  await page.goBack();
  await expect(page.locator(".detail-title h1")).toHaveText("泰");
  await page.getByRole("button", { name: "关闭详情" }).click();
  await expect(page.locator(".library-page")).toBeVisible();
});

test("dragging works when the gesture starts on a node", async ({ page }) => {
  await page.goto("/");
  await page.locator(".rotation-control").click();
  const node = page.locator(".atlas-node.selected");
  await page.waitForTimeout(500);
  const before = await node.evaluate((e) => e.style.transform);
  const box = await node.boundingBox();
  expect(box).not.toBeNull();
  await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
  await page.mouse.down();
  await page.mouse.move(
    box!.x + box!.width / 2 + 80,
    box!.y + box!.height / 2 + 20,
    { steps: 12 },
  );
  await page.mouse.up();
  await page.waitForTimeout(300);
  expect(await node.evaluate((e) => e.style.transform)).not.toEqual(before);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await expect(page.locator(".rotation-control")).toHaveAttribute(
    "aria-pressed",
    "false",
  );
});
