import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import * as orders from './orders.js';

const PAGES = {
  '/': ['index.html', 'text/html'],
  '/app.js': ['app.js', 'text/javascript'],
  '/style.css': ['style.css', 'text/css'],
};

async function readJson(req) {
  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 10_000) throw new orders.OrderError(413, 'Request is too large');
  }
  try {
    const data = JSON.parse(body);
    if (data && typeof data === 'object') return data;
  } catch {
    // falls through to the same error
  }
  throw new orders.OrderError(400, 'Body must be a JSON object');
}

async function handle(req) {
  const route = `${req.method} ${req.url}`;
  if (route === 'GET /api/stocks') return [200, orders.listStocks()];
  if (route === 'GET /api/account') return [200, orders.getAccount()];
  if (route === 'GET /api/orders') return [200, orders.listOrders()];
  if (route === 'POST /api/orders') return [201, orders.placeOrder(await readJson(req))];
  if (route === 'POST /api/test/reset') return [200, orders.reset() ?? {}]; // test helper
  const cancel = route.match(/^POST \/api\/orders\/(\d+)\/cancel$/);
  if (cancel) return [200, orders.cancelOrder(Number(cancel[1]))];
  throw new orders.OrderError(404, 'Not found');
}

const port = Number(process.env.PORT ?? 3000);
createServer(async (req, res) => {
  try {
    const page = req.method === 'GET' && PAGES[req.url];
    if (page) {
      const file = await readFile(new URL(`./public/${page[0]}`, import.meta.url));
      res.writeHead(200, { 'Content-Type': `${page[1]}; charset=utf-8` }).end(file);
      return;
    }
    const [status, data] = await handle(req);
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(data));
  } catch (err) {
    if (!(err instanceof orders.OrderError)) console.error(err);
    const status = err.status ?? 500;
    const error = err.status ? err.message : 'Internal error';
    res.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify({ error }));
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
