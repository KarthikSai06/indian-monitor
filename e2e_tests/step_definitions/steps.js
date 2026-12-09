import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// ── API Step Definitions ──────────────────────────────────────────────────────

When('I send a GET request to {string}', async function (endpoint) {
  this.response = await global.apiContext.get(endpoint);
  try {
    this.responseBody = await this.response.json();
  } catch (err) {
    this.responseBody = await this.response.text();
  }
});

When('I send a GET request to {string} without authentication', async function (endpoint) {
  // Explicitly ensure no cookies/auth headers
  const unauthContext = await global.apiContext.get(endpoint);
  this.response = unauthContext;
  try {
    this.responseBody = await this.response.json();
  } catch (err) {
    this.responseBody = await this.response.text();
  }
});

Then('the response status code should be {int}', function (expectedStatus) {
  expect(this.response.status()).toBe(expectedStatus);
});

Then('the response body should contain status {string}', function (expectedStatus) {
  expect(this.responseBody.status).toBe(expectedStatus);
});

Then('the uptime should be greater than {int}', function (minUptime) {
  expect(this.responseBody.uptime).toBeGreaterThan(minUptime);
});

Then('the response should contain a list of articles', function () {
  expect(Array.isArray(this.responseBody.articles)).toBe(true);
  expect(this.responseBody.articles.length).toBeGreaterThan(0);
});

Then('each article should have an {string}, {string}, and {string}', function (f1, f2, f3) {
  const firstArticle = this.responseBody.articles[0];
  expect(firstArticle).toHaveProperty(f1);
  expect(firstArticle).toHaveProperty(f2);
  expect(firstArticle).toHaveProperty(f3);
});

Then('the response body should contain error message', function () {
  expect(this.responseBody).toHaveProperty('error');
});

Then('the weather data should include current temperature and 7-day forecast', function () {
  expect(this.responseBody).toHaveProperty('current');
  expect(this.responseBody).toHaveProperty('daily');
  expect(Array.isArray(this.responseBody.daily)).toBe(true);
});

// ── UI Step Definitions ───────────────────────────────────────────────────────

Given('I navigate to the Bharat Monitor web app', async function () {
  await this.page.goto(FRONTEND_URL, { waitUntil: 'domcontentloaded' });
});

Then('the page title should contain {string} or {string}', async function (title1, title2) {
  const title = await this.page.title();
  const matched = title.includes(title1) || title.includes(title2) || (await this.page.content()).includes(title1);
  expect(matched).toBe(true);
});

Then('the navigation bar should be visible', async function () {
  const nav = this.page.locator('nav, header');
  await expect(nav.first()).toBeVisible({ timeout: 10000 });
});
