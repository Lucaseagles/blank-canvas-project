import { test, expect } from "@playwright/test";

const viewports = [
  { name: "mobile", width: 390, height: 844 },
  { name: "desktop", width: 1366, height: 768 },
];

for (const viewport of viewports) {
  test.describe(`Video feed loading — ${viewport.name}`, () => {
    test.use({ viewport: { width: viewport.width, height: viewport.height } });

    test("Video feed loading termina em conteúdo, vazio ou erro recuperável", async ({ page }) => {
      // The public video query is GET-only. Block analytics RPCs so playback
      // telemetry cannot write to the connected project during browser QA.
      await page.route("**/rest/v1/**", (route) => {
        if (["POST", "PATCH", "PUT", "DELETE"].includes(route.request().method())) {
          return route.fulfill({ status: 200, headers: { "content-type": "application/json" }, body: "[]" });
        }
        return route.continue();
      });

      await page.goto("/videos", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("status", { name: "Carregando vídeos" })).toHaveCount(0, { timeout: 16_000 });
      await expect(page.getByRole("link", { name: "Voltar para o início" })).toBeVisible();
      await expect(page.locator("body")).toBeVisible();
      await page.screenshot({ path: `artifacts/rubi-video-feed-${viewport.name}.png`, fullPage: true });
    });
  });
}

test("Video feed loading also reveals sections mounted after route effects", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator('body[data-rubi-shell-hydrated="true"]')).toBeAttached();
  await page.evaluate(() => {
    const lateSection = document.createElement("section");
    lateSection.id = "qa-late-reveal-section";
    lateSection.className = "reveal-on-scroll";
    lateSection.textContent = "Conteúdo dinâmico visível";
    Object.assign(lateSection.style, {
      position: "fixed",
      top: "40px",
      left: "16px",
      zIndex: "9999",
      padding: "16px",
      background: "white",
      color: "black",
    });
    document.body.append(lateSection);
    const lateClassSection = document.createElement("section");
    lateClassSection.id = "qa-late-class-reveal-section";
    lateClassSection.textContent = "Conteúdo com classe dinâmica visível";
    Object.assign(lateClassSection.style, {
      position: "fixed",
      top: "100px",
      left: "16px",
      zIndex: "9999",
      padding: "16px",
      background: "white",
      color: "black",
    });
    document.body.append(lateClassSection);
    lateClassSection.classList.add("reveal-on-scroll");
  });
  await expect(page.getByText("Conteúdo dinâmico visível")).toBeVisible({ timeout: 5_000 });
  await expect(page.getByText("Conteúdo com classe dinâmica visível")).toBeVisible({ timeout: 5_000 });
});
