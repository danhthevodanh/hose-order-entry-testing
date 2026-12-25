const $ = (id) => document.getElementById(id);
const form = $('order-form');
const button = form.querySelector('button');
const vnd = (n) => n.toLocaleString('en-US');

async function api(path, options) {
  const res = await fetch(`/api/${path}`, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error);
  return data;
}

function row(cells) {
  const tr = document.createElement('tr');
  for (const cell of cells) tr.insertCell().append(cell);
  return tr;
}

function cancelButton(order) {
  if (order.status !== 'PENDING') return '';
  const b = document.createElement('button');
  b.textContent = 'Cancel';
  b.setAttribute('aria-label', `Cancel order ${order.id}`);
  b.onclick = () => run(() => api(`orders/${order.id}/cancel`, { method: 'POST' }), `Order ${order.id} cancelled`);
  return b;
}

async function refresh() {
  const [stocks, account, orders] = await Promise.all([api('stocks'), api('account'), api('orders')]);
  $('cash').textContent = `${vnd(account.cash)} VND`;
  $('market').replaceChildren(
    ...stocks.map((s) =>
      row([s.symbol, vnd(s.floor), vnd(s.reference), vnd(s.ceiling), vnd(account.holdings[s.symbol] ?? 0)]),
    ),
  );
  $('orders').replaceChildren(
    ...orders.map((o) =>
      row([String(o.id), o.symbol, o.side, vnd(o.quantity), vnd(o.price), o.status, cancelButton(o)]),
    ),
  );
  if (!form.symbol.options.length) form.symbol.append(...stocks.map((s) => new Option(s.symbol)));
}

async function run(action, message) {
  button.disabled = true;
  $('success').textContent = '';
  $('error').textContent = '';
  try {
    await action();
    await refresh();
    $('success').textContent = message;
  } catch (err) {
    $('error').textContent = err.message;
  } finally {
    button.disabled = false;
  }
}

form.oninput = () => {
  $('value').textContent = `${vnd(form.quantity.valueAsNumber * form.price.valueAsNumber || 0)} VND`;
};

form.onsubmit = (event) => {
  event.preventDefault();
  const order = {
    symbol: form.symbol.value,
    side: form.side.value,
    quantity: form.quantity.valueAsNumber,
    price: form.price.valueAsNumber,
  };
  run(
    () => api('orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(order) }),
    'Order placed',
  );
};

refresh().catch((err) => ($('error').textContent = err.message));
