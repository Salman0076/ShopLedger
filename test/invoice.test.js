var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(price, hsn) {
  // Checkout stores HSN without an explicit gstRate override.
  return { price, qty: 1, hsn };
}

for (var fixture of [
  ['1001', [item(100, '1006'), item(100, '0405')], '', 200, 0, 17, 217, [5, 12]],
  ['1002', [item(640, '1006'), item(380, '0713')], 'SAVE10', 1020, 102, 45.9, 963.9, [5, 5]],
  ['1004', [{ ...item(1120, '1508'), qty: 2 }], 'SAVE10', 2240, 150, 104.5, 2194.5, [5]],
  ['1008', [item(280, '0902'), item(220, '0901')], '', 500, 0, 90, 590, [18, 18]]
]) {
  const [id, items, coupon, subtotal, discount, tax, total, rates] = fixture;
  test('CURRENT BEHAVIOUR: invoice ' + id, () => {
    const bill = pricing.computeTotals(items, coupon);
    const print = invoice.computeInvoiceFigures({ items, coupon });
    for (const result of [bill, print]) {
      assert.deepEqual([result.subtotal, result.discount, result.tax, result.total],
        [subtotal, discount, tax, total]);
    }
    assert.deepEqual(print.rows.map(r => r.gstPercent), rates);
  });
}

test('Discounted mixed slabs and split match checkout', () => {
  const items = [item(640, '1006'), item(380, '0405'), { ...item(100, '0902'), gstRate: 18 }];
  const coupon = 'SAVE10';
  const bill = pricing.computeTotals(items, coupon);
  const print = invoice.computeInvoiceFigures({ items, coupon });
  assert.deepEqual(print.rows.map(r => r.lineTax), [28.8, 41.04, 16.2]);
  for (const key of ['subtotal', 'discount', 'tax', 'cgst', 'sgst', 'total']) {
    assert.equal(print[key], bill[key]);
  }
});
