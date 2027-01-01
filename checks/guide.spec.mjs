import { expect, test } from "@playwright/test";

test.use({ actionTimeout: 10000 });

const sections = (page) => page.getByRole("button", { name: "Разделы", exact: true });
const guide = (page) => page.getByRole("dialog", { name: "Учебный гид" });
const openMotion = (page) => page.getByRole("button", { name: "Как это произошло", exact: true });
const openRecovery = (page) => page.getByRole("button", { name: "Восстановление", exact: true });

test("Учебный гид: механизмы, перемотка и переход к тому же примеру в 3D", async ({ page }) => {
  const pageErrors = [];
  page.on("pageerror", (e) => pageErrors.push(e.message));
  await page.goto("/");
  await sections(page).click();
  await openMotion(page).click();
  const dialog = guide(page);
  await expect(dialog).toBeVisible();

  const mechanism = dialog.getByLabel("Механизм травмы", { exact: true });
  const phase = dialog.getByRole("slider", { name: "Фаза движения", exact: true });
  await expect(mechanism).toHaveValue("1");
  await mechanism.selectOption("2");
  await expect(mechanism).toHaveValue("2");
  await expect(dialog).toContainText(/Эверсия/i);
  await mechanism.selectOption("3");
  await expect(dialog).toContainText(/Наружная ротация/i);
  await mechanism.selectOption("2");

  const drawing = dialog.getByRole("img", { name: /Эверсия/i });
  await expect(drawing).toBeVisible();
  const foot = drawing.locator('g[transform^="rotate("]').first();
  await phase.focus();
  await phase.press("Home");
  const startAngle = await foot.getAttribute("transform");
  expect(startAngle).toMatch(/^rotate\(/);
  await phase.press("End");
  const max = await phase.evaluate((el) => el.max || "100");
  await expect(phase).toHaveValue(max);
  await expect(foot).not.toHaveAttribute("transform", startAngle);
  await phase.press("Home");
  const min = await phase.evaluate((el) => el.min || "0");
  await expect(phase).toHaveValue(min);

  // Keep the 3.2 s clip from ending between actions on slow software WebGL.
  const start = new Date("2026-12-20T08:00:00Z");
  await page.clock.install({ time: start });
  await page.clock.pauseAt(new Date(start.getTime() + 1000));
  const play = dialog.getByRole("button", { name: "Воспроизвести", exact: true });
  await play.dispatchEvent("click");
  const pause = dialog.getByRole("button", { name: "Пауза", exact: true });
  await expect(pause).toBeVisible();
  await page.clock.runFor(450);
  const moved = Number(await phase.inputValue());
  expect(moved).toBeGreaterThan(Number(min));
  expect(moved).toBeLessThan(Number(max));
  await pause.dispatchEvent("click");
  await expect(play).toBeVisible();
  await page.clock.runFor(400);
  await expect(phase).toHaveValue(String(moved));
  await page.clock.resume();

  await dialog.getByRole("button", { name: "Нет", exact: true }).click();
  await expect(dialog.getByRole("status")).toContainText("Верно");
  await phase.press("End");
  await dialog.getByRole("button", { name: "Открыть в 3D", exact: true }).click({ timeout: 35000 });
  await expect(dialog).not.toBeVisible();
  const selector = page.getByRole("group", { name: "Механизм травмы", exact: true });
  await expect(selector.getByRole("button", { name: /^Эверсия/ })).toHaveAttribute("aria-pressed", "true");
  await expect(selector.getByRole("button", { name: /^Инверсия/ })).toHaveAttribute("aria-pressed", "false");
  await expect(page.getByRole("slider", { name: "Этап движения", exact: true })).toHaveValue("90");
  await expect(page.locator(".loading")).toHaveCount(0, { timeout: 60000 });
  expect(pageErrors).toEqual([]);
});

test("Учебный гид: восстановление на узком экране, источники и возврат фокуса", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  const trigger = openRecovery(page);
  await sections(page).click();
  await trigger.click();
  const dialog = guide(page);
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(/образовательн|учебн|не заменяет/i);
  await expect(dialog).toContainText(/срочн|медицинск.*помощ/i);
  await expect(dialog.locator('a[href^="https://www.nhs.uk/"], a[href^="https://orthoinfo.aaos.org/"]').first()).toBeVisible();

  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(sections(page)).toBeFocused();
  await sections(page).click();
  await trigger.click();
  await dialog.getByRole("button", { name: "Закрыть гид", exact: true }).click();
  await expect(dialog).not.toBeVisible();
  await expect(sections(page)).toBeFocused();
});
