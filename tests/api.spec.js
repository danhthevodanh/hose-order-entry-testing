import { test, expect } from '@playwright/test';

const START_CASH = 5_000_000_000;

test.beforeEach(async ({ request }) => {
  await request.post('/api/test/reset');
});

const place = (request, side, quantity, symbol, price) =>
  request.post('/api/orders', { data: { side, quantity, symbol, price } });
const cancel = (request, id) => request.post(`/api/orders/${id}/cancel`);
const cash = async (request) => (await (await request.get('/api/account')).json()).cash;

async function expectRejected(response, status, message) {
  expect(response.status()).toBe(status);
  expect((await response.json()).error).toMatch(message);
}

test('TC-01 ceiling and floor are correct for every stock @smoke', async ({ request }) => {
  const stocks = await (await request.get('/api/stocks')).json();
  expect(stocks).toEqual([
    { symbol: 'QCA', reference: 9_500, floor: 8_840, ceiling: 10_150 },
    { symbol: 'QCB', reference: 27_350, floor: 25_450, ceiling: 29_250 },
    { symbol: 'QCC', reference: 49_500, floor: 46_050, ceiling: 52_900 },
    { symbol: 'QCD', reference: 120_000, floor: 111_600, ceiling: 128_400 },
  ]);
});

for (const [id, name, price] of [
  ['TC-02', 'floor', 25_450],
  ['TC-03', 'ceiling', 29_250],
]) {
  test(`${id} price at the ${name} is accepted`, async ({ request }) => {
    const response = await place(request, 'BUY', 100, 'QCB', price);
    expect(response.status()).toBe(201);
    expect((await response.json()).status).toBe('PENDING');
  });
}

for (const [id, name, price] of [
  ['TC-04', 'below the floor', 25_400],
  ['TC-05', 'above the ceiling', 29_300],
]) {
  test(`${id} price one tick ${name} is rejected`, async ({ request }) => {
    await expectRejected(await place(request, 'BUY', 100, 'QCB', price), 400, /between 25450 and 29250/);
  });
}

test('TC-06 valid ticks are accepted in all three price ranges', async ({ request }) => {
  for (const [symbol, price] of [['QCA', 9_510], ['QCA', 10_000], ['QCC', 49_950], ['QCC', 50_000], ['QCD', 120_100]]) {
    expect((await place(request, 'BUY', 100, symbol, price)).status(), `${symbol} at ${price}`).toBe(201);
  }
});

test('TC-07 wrong tick inside one price range is rejected', async ({ request }) => {
  await expectRejected(await place(request, 'BUY', 100, 'QCA', 9_505), 400, /multiple of 10$/);
  await expectRejected(await place(request, 'BUY', 100, 'QCB', 27_310), 400, /multiple of 50$/);
  await expectRejected(await place(request, 'BUY', 100, 'QCD', 120_050), 400, /multiple of 100$/);
});

test('TC-08 tick follows the order price when it crosses 10 000', async ({ request }) => {
  await expectRejected(await place(request, 'BUY', 100, 'QCA', 10_010), 400, /multiple of 50$/);
});

test('TC-09 tick follows the order price when it crosses 50 000', async ({ request }) => {
  await expectRejected(await place(request, 'BUY', 100, 'QCC', 50_050), 400, /multiple of 100$/);
});

test('TC-10 valid quantities are accepted at each boundary', async ({ request }) => {
  for (const quantity of [1, 99, 100, 200, 500_000]) {
    await request.post('/api/test/reset');
    expect((await place(request, 'BUY', quantity, 'QCA', 8_840)).status(), `quantity ${quantity}`).toBe(201);
  }
});

test('TC-11 invalid quantities are rejected', async ({ request }) => {
  for (const quantity of [0, -100, 101, 150, 500_100, 1.5]) {
    await expectRejected(await place(request, 'BUY', quantity, 'QCA', 8_840), 400, /quantity/i);
  }
});

test('TC-12 buy order reserves money @smoke', async ({ request }) => {
  await place(request, 'BUY', 100, 'QCB', 27_350);
  expect(await cash(request)).toBe(START_CASH - 2_735_000);
});

test('TC-13 buy order can use exactly all buying power', async ({ request }) => {
  expect((await place(request, 'BUY', 500_000, 'QCA', 10_000)).status()).toBe(201);
  expect(await cash(request)).toBe(0);
});

test('TC-14 buy order above buying power is rejected', async ({ request }) => {
  await place(request, 'BUY', 500_000, 'QCA', 10_000);
  await expectRejected(await place(request, 'BUY', 1, 'QCA', 8_840), 400, /buying power/);
});

test('TC-15 all owned shares can be sold @smoke', async ({ request }) => {
  const response = await place(request, 'SELL', 1_000, 'QCB', 27_350);
  expect(response.status()).toBe(201);
  expect((await response.json()).status).toBe('PENDING');
});

test('TC-16 selling more shares than owned is rejected', async ({ request }) => {
  await expectRejected(await place(request, 'SELL', 1_100, 'QCB', 27_350), 400, /Not enough shares/);
  await expectRejected(await place(request, 'SELL', 100, 'QCD', 120_000), 400, /Not enough shares/);
});

test('TC-17 the same shares cannot be sold twice', async ({ request }) => {
  expect((await place(request, 'SELL', 1_000, 'QCB', 27_350)).status()).toBe(201);
  await expectRejected(await place(request, 'SELL', 1_000, 'QCB', 27_350), 400, /Not enough shares/);
});

test('TC-18 cancelling a buy order releases the money @smoke', async ({ request }) => {
  await place(request, 'BUY', 100, 'QCB', 27_350);
  const response = await cancel(request, 1);
  expect(response.status()).toBe(200);
  expect((await response.json()).status).toBe('CANCELLED');
  expect(await cash(request)).toBe(START_CASH);
});

test('TC-19 cancelling a sell order releases the shares', async ({ request }) => {
  await place(request, 'SELL', 1_000, 'QCB', 27_350);
  await cancel(request, 1);
  expect((await place(request, 'SELL', 1_000, 'QCB', 27_350)).status()).toBe(201);
});

test('TC-20 cancelling twice does not release money twice', async ({ request }) => {
  await place(request, 'BUY', 100, 'QCB', 27_350);
  await cancel(request, 1);
  const second = await cancel(request, 1);
  expect.soft(second.status()).toBe(409);
  expect(await cash(request)).toBe(START_CASH);
});

test('TC-21 cancelling an unknown order is rejected', async ({ request }) => {
  await expectRejected(await cancel(request, 999), 404, /Order not found/);
});

test('TC-22 bad request bodies are rejected', async ({ request }) => {
  const broken = { headers: { 'Content-Type': 'application/json' }, data: Buffer.from('{"symbol":') };
  await expectRejected(await request.post('/api/orders', broken), 400, /JSON/);
  await expectRejected(await request.post('/api/orders', { data: {} }), 400, /symbol/);
  await expectRejected(await place(request, 'BUY', 100, 'XXX', 27_350), 400, /symbol/);
  await expectRejected(await place(request, 'HOLD', 100, 'QCB', 27_350), 400, /Side/);
  await expectRejected(await place(request, 'BUY', '100', 'QCB', 27_350), 400, /Quantity/);
});

test('TC-23 a rejected order changes nothing', async ({ request }) => {
  await expectRejected(await place(request, 'BUY', 100, 'QCB', 1), 400, /Price/);
  expect(await cash(request)).toBe(START_CASH);
  expect(await (await request.get('/api/orders')).json()).toEqual([]);
});
