import { expect as playwrightExpect, test } from "@playwright/test";

const expect = playwrightExpect.configure({ timeout: 30000 });
const sections = (page) => page.getByRole("button", { name: "Разделы", exact: true });
const nav = (page) => page.getByRole("navigation", { name: "Разделы атласа", exact: true });
const tokens = ["--an-bg", "--an-panel", "--an-text", "--an-muted", "--an-accent", "--an-accent-ink", "--an-focus"];

const relativeLuminance = (rgb) => rgb.slice(0, 3).map((v) => {
  const channel = v / 255;
  return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
}).reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index], 0);
const ratio = (x, y) => {
  const a = relativeLuminance(x);
  const b = relativeLuminance(y);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
};

test("Новая палитра: контраст текста, акцентных кнопок и клавиатурного фокуса", async ({ page }) => {
  test.setTimeout(110000);
  await page.goto("/");
  await expect(sections(page)).toBeVisible();

  const colors = await page.evaluate((names) => {
    const styles = getComputedStyle(document.documentElement);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 1;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    const toPixel = (color) => {
      if (!color || !CSS.supports("color", color)) return null;
      const paint = (fallback) => {
        context.clearRect(0, 0, 1, 1);
        context.fillStyle = fallback;
        context.fillStyle = color;
        context.fillRect(0, 0, 1, 1);
        return Array.from(context.getImageData(0, 0, 1, 1).data);
      };
      const a = paint("#000000");
      const b = paint("#ffffff");
      return a.every((channel, i) => channel === b[i]) ? a : null;
    };
    return Object.fromEntries(names.map((name) => {
      const css = styles.getPropertyValue(name).trim();
      return [name, { css, rgba: toPixel(css) }];
    }));
  }, tokens);

  for (const token of tokens) {
    expect(colors[token].css, `${token}: should be declared`).not.toBe("");
    expect(colors[token].rgba, `${token}: should resolve to a CSS color`).not.toBeNull();
    expect(colors[token].rgba[3], `${token}: contrast requires an opaque color`).toBe(255);
  }
  for (const [front, back, minimum] of [
    ["--an-text", "--an-bg", 4.5],
    ["--an-text", "--an-panel", 4.5],
    ["--an-muted", "--an-bg", 4.5],
    ["--an-muted", "--an-panel", 4.5],
    ["--an-accent-ink", "--an-accent", 4.5],
    ["--an-focus", "--an-panel", 3],
    ["--an-focus", "--an-bg", 3],
  ]) {
    const contrast = ratio(colors[front].rgba, colors[back].rgba);
    expect(contrast, `${front} over ${back}: ${contrast.toFixed(2)}:1`).toBeGreaterThanOrEqual(minimum);
  }
});

test("Новая палитра не мешает навигации и открытию микроскопа на телефоне", async ({ page }) => {
  test.setTimeout(110000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = sections(page);
  await toggle.click();
  const menu = nav(page);
  await expect(menu).toBeVisible();
  await expect(menu.getByRole("button", { name: "Атлас", exact: true })).toHaveAttribute("aria-current", "page");
  await menu.getByRole("button", { name: "Травма", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(menu.getByRole("button", { name: "Травма", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(menu.getByRole("button", { name: "Атлас", exact: true })).not.toHaveAttribute("aria-current", "page");

  await menu.getByRole("button", { name: "Микроскоп", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Микроскоп", exact: true });
  await expect(dialog.getByRole("heading", { name: "Виртуальный микроскоп стопы", exact: true })).toBeVisible();
  await expect(menu).not.toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(toggle).toBeFocused();
});
