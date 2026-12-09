import { BeforeAll, AfterAll, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, request } from 'playwright';

setDefaultTimeout(30 * 1000); // 30s timeout

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001';

BeforeAll(async function () {
  // Global API context for all API-level scenarios
  global.apiContext = await request.newContext({
    baseURL: BACKEND_URL,
    extraHTTPHeaders: {
      'Accept': 'application/json',
    },
  });
});

AfterAll(async function () {
  if (global.apiContext) {
    await global.apiContext.dispose();
  }
});

Before({ tags: '@ui' }, async function () {
  // Launch browser for UI scenarios
  this.browser = await chromium.launch({ headless: true });
  this.context = await this.browser.newContext();
  this.page = await this.context.newPage();
});

After({ tags: '@ui' }, async function () {
  if (this.page) await this.page.close();
  if (this.context) await this.context.close();
  if (this.browser) await this.browser.close();
});
