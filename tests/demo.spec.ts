import { expect, test } from "@playwright/test";

test("the demo fits a phone and survives a nested page reload", async ({ page }) => {
  for (const path of ["/", "/demo/visit"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { name: "BillCheck" })).toBeVisible();
    await page.reload();
    await expect(page.getByText(/Check khata settlements/)).toBeVisible();
    await expect(page.getByText("Demo: made-up data only")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(360);
  }
});

test("health returns JSON", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("application/json");
  expect(await response.json()).toEqual({ ok: true });
});

test("unknown API requests and navigations return JSON 404s", async ({ page, request }) => {
  for (const path of ["/api", "/api/", "/api/missing/path"]) {
    const response = await request.get(path);
    expect(response.status()).toBe(404);
    expect(await response.json()).toEqual({ error: "Not found" });

    const navigation = await page.goto(path);
    expect(navigation?.status()).toBe(404);
    expect(navigation?.headers()["content-type"]).toContain("application/json");
  }
});

test("a missing asset does not return the page", async ({ request }) => {
  const response = await request.get("/missing.js");
  expect(response.status()).toBe(404);
});
