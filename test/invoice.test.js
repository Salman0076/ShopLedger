var test = require('node:test');
var assert = require('node:assert/strict');
var invoice = require('../lib/invoice');
var pricing = require('../lib/pricing');

function item(price, hsn) {
  // Checkout stores HSN without an explicit gstRate override.
  return { price, qty: 1, hsn };
}

// Order line fixtures mirror the stored line fields and current order values.
for (var fixture of [
  ['1001', [{ ...item(140, '0902'), qty: 2 }, { ...item(165, '0713'), qty: 2 }], '', 610, 0, 66.9, 676.9, [18, 5]],
  ['1002', [{ ...item(640, '1006') }, { ...item(190, '1512'), qty: 2 }], 'SAVE10', 1020, 102, 45.9, 963.9, [5, 5]],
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
    assert.deepEqual(print.rows.map(r => r.lineTax), bill.lines.map(r => r.tax));
    assert.equal(print.cgst + print.sgst, print.tax);
  });
}

test('Invoice render prints the same payable total as checkout', () => {
  const items = [{ ...item(1120, '1508'), qty: 2 }];
  const totals = pricing.computeTotals(items, 'SAVE10');
  const html = invoice.render({ id: 1004, items, coupon: 'SAVE10', total: totals.total });
  assert.match(html, /-₹150\.00/);
  assert.match(html, /₹2194\.50/);
  assert.doesNotMatch(html, /Accountant Reconciliation Notice/);
});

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
