import {defineConfig,devices} from "@playwright/test";
export default defineConfig({
 testDir:"./scripts",
 testMatch:/rubi-(browser|navigation|history-alerts|video-feed|consumer-loading)\.e2e\.spec\.mjs/,
 timeout:45000,
 expect:{timeout:20000},
 retries:1,
 workers:1,
 reporter:[["list"],["html",{outputFolder:"artifacts/rubi-playwright-report",open:"never"}],["json",{outputFile:"artifacts/rubi-browser-results.json"}]],
 outputDir:"artifacts/rubi-browser-test-results",
 use:{...devices["Desktop Chrome"],baseURL:process.env.RUBI_BROWSER_TEST_URL ?? "http://127.0.0.1:4173",ignoreHTTPSErrors:false},
});
