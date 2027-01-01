import { expect as playwrightExpect, test } from "@playwright/test";

const sections = (page) => page.getByRole("button", { name: "Разделы", exact: true });
const expect = playwrightExpect.configure({ timeout: 30000 });
const regions = ["Пальцы", "Передний отдел", "Свод стопы", "Пятка", "Ахиллово сухожилие", "Наружный голеностоп"];
const openButton = page => page.getByRole("button", { name: "Микроскоп", exact: true });
const lens = page => page.getByRole("dialog", { name: "Микроскоп", exact: true });
const foot = dialog => dialog.getByRole("group", { name: "Карта стопы", exact: true });
const point = (dialog, name) => foot(dialog).getByRole("button", { name: `${regions.indexOf(name) + 1}. ${name}`, exact: true });
const compare = dialog => dialog.getByRole("button", { name: "Сравнить с нормой" }).or(
  dialog.getByRole("checkbox", { name: "Сравнить с нормой", exact: true }),
);
const normalHeading = dialog => dialog.getByRole("heading", { name: "Здоровая ткань", exact: true });
const exampleHeading = dialog => dialog.getByRole("heading", { name: "Пример после повреждения", exact: true });

test("Карта стопы, увеличения и сравнение только в подходящих зонах", async ({ page }) => {
  test.setTimeout(110000);
  await page.goto("/");
  await sections(page).click();
  await openButton(page).click();
  const dialog = lens(page);
  await expect(dialog).toBeVisible();

  for (const name of regions) {
    await expect(point(dialog, name)).toBeVisible();
  }

  await point(dialog, "Свод стопы").click();
  await expect(point(dialog, "Свод стопы")).toHaveAttribute("aria-pressed", "true");
  await expect(compare(dialog)).toHaveCount(0);
  await expect(normalHeading(dialog)).toHaveCount(0);
  await expect(exampleHeading(dialog)).toHaveCount(0);
  const image = dialog.getByRole("img", { name: /40×/ });
  await dialog.getByRole("button", { name: "40×", exact: true }).click();
  await expect(image).toBeVisible();
  await dialog.getByRole("button", { name: "100×", exact: true }).click();
  await expect(dialog.getByRole("img", { name: /100×/ })).toBeVisible();
  await dialog.getByRole("button", { name: "400×", exact: true }).click();
  await expect(dialog.getByRole("img", { name: /400×/ })).toBeVisible();

  await point(dialog, "Наружный голеностоп").click();
  await expect(point(dialog, "Свод стопы")).toHaveAttribute("aria-pressed", "false");
  await expect(point(dialog, "Наружный голеностоп")).toHaveAttribute("aria-pressed", "true");
  await compare(dialog).click();
  await expect(normalHeading(dialog)).toBeVisible();
  await expect(exampleHeading(dialog)).toBeVisible();

  await point(dialog, "Пальцы").click();
  await expect(point(dialog, "Пальцы")).toHaveAttribute("aria-pressed", "true");
  await expect(compare(dialog)).toHaveCount(0);
  await expect(normalHeading(dialog)).toHaveCount(0);
  await expect(exampleHeading(dialog)).toHaveCount(0);

  await point(dialog, "Ахиллово сухожилие").click();
  await expect(compare(dialog)).toBeVisible();
  if (!await normalHeading(dialog).isVisible()) await compare(dialog).click();
  await expect(normalHeading(dialog)).toBeVisible();
  await expect(exampleHeading(dialog)).toBeVisible();
});

test("Карта и сравнение работают на узком экране при уменьшенном движении", async ({ page }) => {
  test.setTimeout(110000);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await sections(page).click();
  await openButton(page).click();
  const dialog = lens(page);
  await expect(dialog).toBeVisible();

  const bounds = await dialog.boundingBox();
  expect(bounds).not.toBeNull();
  expect(bounds.x).toBeGreaterThanOrEqual(0);
  expect(bounds.x + bounds.width).toBeLessThanOrEqual(391);

  await point(dialog, "Пятка").click();
  await expect(point(dialog, "Пятка")).toHaveAttribute("aria-pressed", "true");
  await point(dialog, "Ахиллово сухожилие").focus();
  await page.keyboard.press("Enter");
  await expect(point(dialog, "Ахиллово сухожилие")).toHaveAttribute("aria-pressed", "true");
  await compare(dialog).click();
  await expect(normalHeading(dialog)).toBeVisible();
  await expect(exampleHeading(dialog)).toBeVisible();
  await expect.poll(() => dialog.evaluate(node => node.scrollWidth - node.clientWidth)).toBeLessThanOrEqual(2);
  expect(await dialog.evaluate(node => node.getAnimations({ subtree: true }).some(animation =>
    animation.playState === "running" && animation.effect?.getTiming().iterations === Infinity
  ))).toBe(false);

  await page.keyboard.press("Escape");
  await expect(dialog).not.toBeVisible();
  await expect(sections(page)).toBeFocused();
});
