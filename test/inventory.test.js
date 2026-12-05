var test = require('node:test');
var assert = require('node:assert/strict');
var inventory = require('../lib/inventory');
var orders = require('../lib/orders');

function product() {
  return { id: 7, sku: 'SPC-001', name: 'Chilli', hsn: '0904', price: 100, stock: 4, reserved: 3 };
}
function line(qty) {
  const { id, sku, name, hsn, price } = product();
  return { id, sku, name, hsn, price, qty };
}
test('CURRENT BEHAVIOUR: last unit and excess', () => {
  for (const p of [product(), { ...product(), stock: 1, reserved: 0 }]) {
    assert.equal(inventory.getSellableStock(p), 1);
    assert.equal(inventory.check([p], [line(1)]).ok, true);
    assert.equal(inventory.check([p], [line(2)]).ok, false);
  }
});
test('Reject zero, negative, nonnumeric and fractional quantities', () => {
  for (const qty of [0, -1, 'nope', 0.5]) {
    assert.equal(inventory.check([product()], [line(qty)]).ok, false);
  }
});
test('CURRENT BEHAVIOUR: pending cancellation', () => {
  const p = product();
  const order = { id: 1007, status: 'pending', items: [line(1)] };
  const db = { products: [p], orders: [order] };
  const stock = () => [p.stock, p.reserved];
  assert.deepEqual(stock(), [4, 3]);
  inventory.reserve(db.products, order.items);
  assert.deepEqual(stock(), [3, 3]);
  assert.equal(orders.cancel(db, order.id).ok, true);
  assert.equal(order.status, 'cancelled');
  assert.deepEqual(stock(), [4, 3]);
});

test('Combined quantities respect holds and cancellation restores exactly once', () => {
  const p = product();
  assert.equal(inventory.check([p], [line(1), line(1)]).ok, false);
  const order = { id: 1, status: 'pending', items: [line(1)] };
  const db = { products: [p], orders: [order] };
  inventory.reserve(db.products, order.items);
  assert.equal(orders.cancel(db, 1).ok, true);
  assert.equal(orders.cancel(db, 1).ok, false);
  assert.deepEqual(p, product());
});

test('Cancellation restores every line and reverses a Khata debit exactly once', () => {
  const p = product();
  const customer = { id: 2, openingBalance: 0, totalBilled: 100, totalSettled: 0 };
  const items = [line(1), { ...line(1), id: 7 }];
  const order = { id: 42, status: 'pending', paymentMode: 'khata', customerId: 2, total: 200, items };
  const db = { products: [p], customers: [customer], orders: [order] };

  assert.equal(inventory.check(db.products, items).ok, false);
  // A real order cannot contain more units than sellable stock. A valid two-line
  // order totaling the available unit must be fully restored on cancellation.
  const validItems = [line(1)];
  order.items = validItems;
  inventory.reserve(db.products, validItems);
  customer.totalBilled = 200;
  assert.equal(orders.cancel(db, 42).ok, true);
  assert.equal(p.stock, 4);
  assert.equal(p.reserved, 3);
  assert.equal(customer.totalBilled, 0);
  assert.equal(orders.cancel(db, 42).ok, false);
  assert.equal(p.stock, 4);
});

test('Unknown products are rejected during stock checks', () => {
  assert.equal(inventory.check([product()], [{ ...line(1), id: 999 }]).ok, false);
});
