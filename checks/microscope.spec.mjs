import { expect, test } from "@playwright/test";

const sections = (page) => page.getByRole("button", { name: "Разделы", exact: true });
const trigger = (page) => page.getByRole("button", { name: "Микроскоп", exact: true });
const lens = (page) => page.getByRole("dialog", { name: "Микроскоп", exact: true });
const button = (dialog, name) => dialog.getByRole("button", { name, exact: true });

const geometry = (image) => image.evaluate((svg) => {
  const copy = svg.cloneNode(true);
  copy.querySelectorAll("title, desc, style, text, tspan").forEach((el) => el.remove());
  return [...copy.querySelectorAll('path,line,polyline,ellipse,rect,circle')].map((el) =>
    [...el.attributes].filter(({ name }) => ['d','x','y','x1','x2','y1','y2','points','cx','cy','r','rx','ry','width','height','transform'].includes(name))
      .map(({name,value}) => `${name}=${value}`).join(':')).join('|');
});

test("Микроскоп: увеличение меняет схему, а слои тканей можно сравнивать", async ({ page }) => {
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/");
  await sections(page).click();
  await trigger(page).focus();
  await page.keyboard.press("Enter");
  const dialog = lens(page);
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("heading", { name: "Виртуальный микроскоп стопы" })).toBeVisible({ timeout: 30000 });

  const map = dialog.getByRole("group", { name: "Карта стопы" });
  const achilles = button(map, "5. Ахиллово сухожилие");
  const ligament = button(map, "6. Наружный голеностоп");
  await expect(achilles).toHaveAttribute("aria-pressed", "true");
  await expect(button(dialog, "40×")).toHaveAttribute("aria-pressed", "true");
  const low = dialog.getByRole("img", { name: /Ахиллово сухожилие.*40×/i });
  await expect(low).toBeVisible();
  const lowGeometry = await geometry(low);
  expect(lowGeometry).toMatch(/d=M/);

  await button(dialog, "100×").click();
  await expect(button(dialog, "40×")).toHaveAttribute("aria-pressed", "false");
  await expect(button(dialog, "100×")).toHaveAttribute("aria-pressed", "true");
  const middle = dialog.getByRole("img", { name: /Ахиллово сухожилие.*100×/i });
  await expect(middle).toBeVisible();
  const middleGeometry = await geometry(middle);
  expect(middleGeometry).not.toBe(lowGeometry);

  await button(dialog, "400×").click();
  await expect(button(dialog, "100×")).toHaveAttribute("aria-pressed", "false");
  const high = dialog.getByRole("img", { name: /Ахиллово сухожилие.*400×/i });
  await expect(high).toBeVisible();
  expect(await geometry(high)).not.toBe(middleGeometry);

  await ligament.click();
  await expect(achilles).toHaveAttribute("aria-pressed", "false");
  await expect(ligament).toHaveAttribute("aria-pressed", "true");
  await button(dialog, "400×").click();
  const ligamentImage = dialog.getByRole("img", { name: /Связка.*400×$/i });
  await expect(ligamentImage).toBeVisible();
  const ligamentGeometry = await geometry(ligamentImage);

  await button(dialog, "Сравнить с нормой").click();
  await expect(ligament).toHaveAttribute("aria-pressed", "true");
  const repaired = dialog.getByRole("img", { name: /Связка.*400×.*перестройка/i });
  await expect(repaired).toBeVisible();
  expect(await geometry(repaired)).not.toBe(ligamentGeometry);
  await expect(dialog).toContainText(/учебн|схемат|условн/i);
  expect(errors).toEqual([]);

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(sections(page)).toBeFocused();
});

test("Микроскоп помещается на узком экране и работает при уменьшенном движении", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await sections(page).click();
  await trigger(page).click();
  const dialog = lens(page);
  await expect(dialog).toBeVisible();
  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);

  await button(dialog.getByRole("group", { name: "Карта стопы" }), "6. Наружный голеностоп").click();
  await button(dialog, "100×").click();
  await expect(dialog.getByRole("img", { name: /Связка.*100×/i })).toBeVisible();
  await expect(dialog.locator(".anatomica-micro-plate")).toHaveCSS("animation-name", "none");
  await dialog.getByRole("button", { name: /Закрыть/i }).click();
  await expect(dialog).not.toBeVisible();
  await expect(sections(page)).toBeFocused();
});
