import { expect as playwrightExpect, test } from "@playwright/test";

const expect = playwrightExpect.configure({ timeout: 30000 });
const sections = (page) => page.getByRole("button", { name: "Разделы", exact: true });
const region = (page) => page.getByRole("navigation", { name: "Разделы атласа", exact: true }).or(
  page.getByRole("group", { name: "Разделы атласа", exact: true }),
);
const labels = ["Атлас", "Травма", "О суставе", "Снимки", "Как это произошло", "Восстановление", "Микроскоп"];

test("Свернутая навигация открывается с клавиатуры и закрывается по Escape или снаружи", async ({ page }) => {
  test.setTimeout(110000);
  await page.goto("/");
  const toggle = sections(page);
  const links = region(page);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(links).not.toBeVisible();
  for (const label of labels) {
    await expect(page.getByRole("button", { name: label, exact: true })).not.toBeVisible();
  }

  await toggle.focus();
  await page.keyboard.press("Enter");
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(links).toBeVisible();
  for (const label of labels) {
    await expect(links.getByRole("button", { name: label, exact: true })).toBeVisible();
  }

  await links.getByRole("button", { name: "Атлас", exact: true }).focus();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(links).not.toBeVisible();
  await expect(toggle).toBeFocused();

  await toggle.click();
  await expect(links).toBeVisible();
  const viewport = page.viewportSize();
  await page.mouse.click(viewport.width - 6, viewport.height - 6);
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(links).not.toBeVisible();
});

test("Меню помещается на телефоне, при открытии и закрытии раздела фокус возвращается к меню", async ({ page }) => {
  test.setTimeout(110000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const toggle = sections(page);
  const links = region(page);
  await toggle.click();
  await expect(links).toBeVisible();
  const bounds = await links.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);

  await links.getByRole("button", { name: "Микроскоп", exact: true }).click();
  const dialog = page.getByRole("dialog", { name: "Микроскоп", exact: true });
  await expect(dialog).toBeVisible();
  await expect(links).not.toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();

  await toggle.click();
  await links.getByRole("button", { name: "Травма", exact: true }).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(links).not.toBeVisible();
});
