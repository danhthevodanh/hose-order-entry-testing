// Order rules for the demo broker. Requirement numbers refer to docs/requirements.md.

export class OrderError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const REFERENCE_PRICES = { QCA: 9_500, QCB: 27_350, QCC: 49_500, QCD: 120_000 }; // fictional stocks

export const tickSize = (price) => (price < 10_000 ? 10 : price < 50_000 ? 50 : 100);

export function priceBand(reference) {
  const highest = (reference * 107) / 100;
  const lowest = (reference * 93) / 100;
  const up = tickSize(highest);
  const down = tickSize(lowest);
  return { ceiling: Math.floor(highest / up) * up, floor: Math.ceil(lowest / down) * down };
}

let state;

export function reset() {
  state = { cash: 5_000_000_000, holdings: { QCA: 50, QCB: 1_000 }, orders: [] };
}
reset();

export const listStocks = () =>
  Object.entries(REFERENCE_PRICES).map(([symbol, reference]) => ({
    symbol,
    reference,
    ...priceBand(reference),
  }));

export const getAccount = () => ({ cash: state.cash, holdings: state.holdings });
export const listOrders = () => state.orders;

export function placeOrder({ symbol, side, quantity, price } = {}) {
  if (!Object.hasOwn(REFERENCE_PRICES, symbol ?? '')) throw new OrderError(400, 'Unknown stock symbol');
  if (side !== 'BUY' && side !== 'SELL') throw new OrderError(400, 'Side must be BUY or SELL');

  if (!Number.isInteger(quantity) || quantity <= 0)
    throw new OrderError(400, 'Quantity must be a whole number above 0');
  if (quantity >= 100 && quantity % 100 !== 0)
    throw new OrderError(400, 'Quantity must be 1-99 (odd lot) or a multiple of 100');
  if (quantity > 500_000) throw new OrderError(400, 'Maximum quantity is 500,000 per order');

  if (!Number.isInteger(price) || price <= 0) throw new OrderError(400, 'Price must be a whole number above 0');
  const { ceiling, floor } = priceBand(REFERENCE_PRICES[symbol]);
  if (price < floor || price > ceiling)
    throw new OrderError(400, `Price must be between ${floor} and ${ceiling}`);
  const tick = tickSize(price);
  if (price % tick !== 0) throw new OrderError(400, `Price must be a multiple of ${tick}`);

  if (side === 'BUY') {
    if (quantity * price > state.cash) throw new OrderError(400, 'Not enough buying power');
    state.cash -= quantity * price;
  } else {
    if (quantity > (state.holdings[symbol] ?? 0)) throw new OrderError(400, 'Not enough shares to sell');
    state.holdings[symbol] -= quantity;
  }

  const order = { id: state.orders.length + 1, symbol, side, quantity, price, status: 'PENDING' };
  state.orders.push(order);
  return order;
}

export function cancelOrder(id) {
  const order = state.orders.find((o) => o.id === id);
  if (!order) throw new OrderError(404, 'Order not found');
  if (order.status !== 'PENDING') throw new OrderError(409, 'Order is already cancelled');
  if (order.side === 'BUY') state.cash += order.quantity * order.price;
  else state.holdings[order.symbol] += order.quantity;
  order.status = 'CANCELLED';
  return order;
}
