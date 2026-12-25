import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page, request }) => {
  await request.post('/api/test/reset');
  await page.goto('/');
  await expect(page.locator('#cash')).toHaveText('5,000,000,000 VND');
});

async function fillOrder(page, quantity, price) {
  await page.getByLabel('Stock').selectOption('QCB');
  await page.getByLabel('Quantity').fill(quantity);
  await page.getByLabel('Price (VND)').fill(price);
}
const placeButton = (page) => page.getByRole('button', { name: 'Place order' });
const orderRows = (page) => page.locator('#orders tr');

test('TC-24 customer places a buy order @smoke', async ({ page }) => {
  await fillOrder(page, '100', '27350');
  await placeButton(page).click();
  await expect(page.getByRole('status').filter({ hasText: 'Order placed' })).toBeVisible();
  await expect(orderRows(page)).toHaveCount(1);
  await expect(orderRows(page)).toContainText('PENDING');
  await expect(page.locator('#cash')).toHaveText('4,997,265,000 VND');
});

test('TC-25 order value updates while typing', async ({ page }) => {
  await fillOrder(page, '100', '27350');
  await expect(page.locator('#value')).toHaveText('2,735,000 VND');
  await page.getByLabel('Quantity').fill('200');
  await expect(page.locator('#value')).toHaveText('5,470,000 VND');
});

test('TC-26 rejected order shows the reason and keeps the input', async ({ page }) => {
  await fillOrder(page, '150', '27350');
  await placeButton(page).click();
  await expect(page.getByRole('alert')).toHaveText('Quantity must be 1-99 (odd lot) or a multiple of 100');
  await expect(page.getByLabel('Quantity')).toHaveValue('150');
  await expect(page.getByLabel('Price (VND)')).toHaveValue('27350');
});

test('TC-27 old error disappears after a successful order', async ({ page }) => {
  await fillOrder(page, '150', '27350');
  await placeButton(page).click();
  await expect(page.getByRole('alert')).toBeVisible();
  await page.getByLabel('Quantity').fill('100');
  await placeButton(page).click();
  await expect(page.locator('#success')).toHaveText('Order placed');
  await expect(page.locator('#error')).toBeEmpty();
});

test('TC-28 customer cancels an order from the list', async ({ page }) => {
  await fillOrder(page, '100', '27350');
  await placeButton(page).click();
  await page.getByRole('button', { name: 'Cancel order 1' }).click();
  await expect(orderRows(page)).toContainText('CANCELLED');
  await expect(page.getByRole('button', { name: 'Cancel order 1' })).toHaveCount(0);
  await expect(page.locator('#cash')).toHaveText('5,000,000,000 VND');
});

test('TC-29 double-click creates one order', async ({ page, request }) => {
  await fillOrder(page, '100', '27350');
  await placeButton(page).dblclick();
  await expect(page.locator('#success')).toHaveText('Order placed');
  expect(await (await request.get('/api/orders')).json()).toHaveLength(1);
});

test('TC-30 order can be placed by keyboard only', async ({ page }) => {
  await page.keyboard.press('Tab'); // Stock
  await expect(page.getByLabel('Stock')).toBeFocused();
  await page.keyboard.type('QCB');
  await page.keyboard.press('Tab'); // Side stays Buy
  await page.keyboard.press('Tab');
  await page.keyboard.type('100');
  await page.keyboard.press('Tab');
  await page.keyboard.type('27350');
  await page.keyboard.press('Enter');
  await expect(page.locator('#success')).toHaveText('Order placed');
  await expect(orderRows(page)).toContainText('QCB');
});

test('TC-31 page fits a 360 px wide phone', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await fillOrder(page, '100', '27350');
  await placeButton(page).click();
  await expect(orderRows(page)).toHaveCount(1);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});
