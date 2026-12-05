var test = require('node:test');
var assert = require('node:assert/strict');
var orders = require('../lib/orders');
var dates = require('../lib/dates');
var ledger = require('../lib/ledger');
const history = { orders: ['30/01/2022', '28/12/2021', '15/03/2022'].map((date, id) => ({ date, id })) };
const ids = filters => orders.list(history, filters).map(o => o.id);

test('CURRENT BEHAVIOUR: date keys', () => {
  for (const date of ['2022-03-15', '15/03/2022']) {
    assert.equal(dates.normalizeDateKey(date), '15/03/2022');
  }
});
test('CURRENT BEHAVIOUR: newest first', () => assert.deepEqual(ids(), [2, 0, 1]));
test('Orders on the same day sort by descending order id without mutating source', () => {
  const db = { orders: [
    { id: 4, date: '15/03/2022' }, { id: 9, date: '15/03/2022' }, { id: 5, date: '14/03/2022' }
  ] };
  assert.deepEqual(orders.list(db).map(o => o.id), [9, 4, 5]);
  assert.deepEqual(db.orders.map(o => o.id), [4, 9, 5]);
});
test('CURRENT BEHAVIOUR: inclusive filters', () => {
  assert.deepEqual(ids({ from: '2022-01-30' }), [2, 0]);
  assert.deepEqual(ids({ to: '2022-01-30' }), [0, 1]);
  assert.deepEqual(ids({ from: '2021-12-28', to: '2022-01-30' }), [0, 1]);
});

function account() {
  return { customers: [{ id: 1, name: 'Meera Joshi', openingBalance: 450,
    totalBilled: 1982.01, totalSettled: 1200, balance: 1232.01 }],
    settlements: [], nextSettlementId: 1 };
}
for (const amount of [500, '500']) {
  test('CURRENT BEHAVIOUR: settlement ' + typeof amount, () => {
    const db = account();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, true);
    assert.equal(db.customers[0].totalSettled, 1700);
    assert.equal(db.customers[0].balance, 732.01);
    assert.equal(db.settlements[0].amount, 500);
  });
}
test('CURRENT BEHAVIOUR: invalid payments', () => {
  for (const amount of [0, -1, 'oops', '', '   ', 'Infinity', NaN, Infinity, null]) {
    const db = account();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, account());
  }
});

test('Cross-year range and successive repayments', () => {
  assert.deepEqual(ids({ from: '2022-01-01', to: '2022-03-15' }), [2, 0]);
  const db = account();
  ledger.recordSettlement(db, 1, '500');
  ledger.recordSettlement(db, 1, '0.01');
  assert.equal(db.customers[0].balance, 732);
  assert.equal(db.customers[0].totalSettled, 1700.01);
});
