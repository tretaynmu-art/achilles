import { test, expect } from "@playwright/test";
test("Загрузка атласа и модели", async ({ page }) => {
  const errors = [];
  page.on("console", m=>{if(m.type()==="error" && /shader|webgl/i.test(m.text())) errors.push(m.text())});
  page.on("pageerror", (e) => errors.push(e.message));
  const model = page.waitForResponse((r) => r.url().endsWith("/ankle.glb"), {
    timeout: 60000,
  });
  await page.goto("/");
  await expect(page.locator("h1").first()).toContainText(
    "Голеностопный сустав",
  );
  expect((await model).ok()).toBeTruthy();
  await expect(page.locator("canvas").first()).toBeVisible({ timeout: 30000 });
  await expect(page.locator(".loading")).toHaveCount(0, { timeout: 60000 });
  await page.locator(".graphics summary").click();
  const resolution=page.getByLabel("Разрешение сцены");
  const canvas=page.locator(".space canvas").first();
  await expect(resolution).toHaveValue("3");
  await expect(canvas).toHaveAttribute("data-render-quality","1");
  await resolution.selectOption("0");
  const low=Number(await canvas.getAttribute("width"));
  await resolution.selectOption("2");
  await expect.poll(async()=>Number(await canvas.getAttribute("width"))).toBeGreaterThan(low);
  await page.getByLabel("Свет следует за камерой").uncheck();
  await page.reload();
  await expect(resolution).toHaveValue("2");
  await expect(page.getByLabel("Свет следует за камерой")).not.toBeChecked();
  await expect(page.locator(".loading")).toHaveCount(0,{timeout:60000});
  await page.locator(".graphics summary").click();
  await resolution.selectOption("3");
  await expect(canvas).toHaveAttribute("data-render-quality","1");
  await expect(page.locator(".graphics-note")).toBeVisible();
  const search=page.getByRole("textbox",{name:"Найти структуру"});
  await search.fill("ATFL");
  await page.getByRole("button",{name:"Передняя таранно-малоберцовая связка (ATFL)",exact:true}).click();
  const card=page.locator(".card").filter({has:page.getByRole("heading",{name:/\(ATFL\)/})});
  await card.getByText("Костные ориентиры и источник",{exact:true}).click();
  await expect(card).toContainText("Передний край наружной лодыжки");
  await expect(card.getByRole("link",{name:/Исследование мест прикрепления/}))
    .toHaveAttribute("href","https://pubmed.ncbi.nlm.nih.gov/24951749/");
  await card.getByRole("button",{name:"Приблизить",exact:true}).click();
  await expect.poll(()=>canvas.evaluate(node=>node.toDataURL().length),{timeout:20000}).toBeGreaterThan(10000);
  await page.getByRole("button",{name:"Закрыть карточку"}).click();
  await search.fill("Joint capsule");
  await page.getByRole("button",{name:"Капсула сустава",exact:true}).click();
  const cap=page.locator(".card").filter({has:page.getByRole("heading",{name:"Капсула сустава",exact:true})});
  await cap.getByText("Костные ориентиры и источник",{exact:true}).click();
  await expect(cap).toContainText("условная оболочка");
  expect(errors).toEqual([]);
});
