'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

function item(id, name, hsn, price, qty, gstRate) {
  return { id, name, sku: `SKU-${id}`, hsn, price, qty, gstRate };
}

const cases = [
  {
    name: 'CHECKOUT MATCH: #1001-style 5% and 12% items without a coupon',
    coupon: '',
    items: [item(2, 'Toor Dal', '0713', 165, 2, undefined), item(6, 'Ghee', '0405', 260, 1, undefined)],
    invoiceExpected: { subtotal: 590, discount: 0, tax: 47.7, cgst: 23.85, sgst: 23.85, total: 637.7, rates: [5, 12], lineTaxes: [16.5, 31.2] },
    pricingExpected: { subtotal: 590, discount: 0, tax: 47.7, total: 637.7 }
  },
  {
    name: 'CHECKOUT MATCH: #1002-style SAVE10 checkout',
    coupon: 'SAVE10',
    items: [item(1, 'Rice', '1006', 640, 1, undefined), item(4, 'Sunflower Oil', '1512', 190, 2, undefined)],
    invoiceExpected: { subtotal: 1020, discount: 102, tax: 45.9, cgst: 22.95, sgst: 22.95, total: 963.9, rates: [5, 5], lineTaxes: [28.8, 17.1] },
    pricingExpected: { subtotal: 1020, discount: 102, tax: 45.9, total: 963.9 }
  },
  {
    name: 'CHECKOUT MATCH: #1004-style SAVE10 on ₹2,240 with the ₹150 cap',
    coupon: 'SAVE10',
    items: [item(5, 'Groundnut Oil', '1508', 1120, 2, undefined)],
    invoiceExpected: { subtotal: 2240, discount: 150, tax: 104.5, cgst: 52.25, sgst: 52.25, total: 2194.5, rates: [5], lineTaxes: [104.5] },
    pricingExpected: { subtotal: 2240, discount: 150, tax: 104.5, total: 2194.5 }
  },
  {
    name: 'CURRENT BEHAVIOUR: #1008-style all-18% items without a coupon',
    coupon: '',
    items: [item(8, 'Tea', '0902', 140, 1, undefined), item(12, 'Kokum Sherbet', '2106', 180, 2, undefined)],
    invoiceExpected: { subtotal: 500, discount: 0, tax: 90, cgst: 45, sgst: 45, total: 590, rates: [18, 18], lineTaxes: [25.2, 64.8] },
    pricingExpected: { subtotal: 500, discount: 0, tax: 90, total: 590 }
  }
];

for (const scenario of cases) {
  test(scenario.name, () => {
    const invoiceFigures = invoice.computeInvoiceFigures({ items: scenario.items, coupon: scenario.coupon });
    const checkoutFigures = pricing.computeTotals(scenario.items, scenario.coupon);

    assert.deepEqual(
      {
        subtotal: invoiceFigures.subtotal,
        discount: invoiceFigures.discount,
        tax: invoiceFigures.tax,
        cgst: invoiceFigures.cgst,
        sgst: invoiceFigures.sgst,
        total: invoiceFigures.total,
        rates: invoiceFigures.rows.map((row) => row.gstPercent),
        lineTaxes: invoiceFigures.rows.map((row) => row.lineTax)
      },
      scenario.invoiceExpected
    );
    assert.deepEqual(
      {
        subtotal: checkoutFigures.subtotal,
        discount: checkoutFigures.discount,
        tax: checkoutFigures.tax,
        total: checkoutFigures.total
      },
      scenario.pricingExpected
    );
  });
}

test('INVOICE MATCHES CHECKOUT: HSN GST and SAVE10 cap are applied before tax', () => {
  const items = [item(5, 'Groundnut Oil', '1508', 1120, 2, undefined)];
  const invoiceFigures = invoice.computeInvoiceFigures({ items, coupon: 'SAVE10' });
  const checkoutFigures = pricing.computeTotals(items, 'SAVE10');

  assert.deepEqual(
    {
      subtotal: invoiceFigures.subtotal,
      discount: invoiceFigures.discount,
      tax: invoiceFigures.tax,
      cgst: invoiceFigures.cgst,
      sgst: invoiceFigures.sgst,
      total: invoiceFigures.total,
      lines: invoiceFigures.rows.map((row) => ({ gstPercent: row.gstPercent, line: row.line, lineTax: row.lineTax }))
    },
    {
      subtotal: checkoutFigures.subtotal,
      discount: checkoutFigures.discount,
      tax: checkoutFigures.tax,
      cgst: checkoutFigures.cgst,
      sgst: checkoutFigures.sgst,
      total: checkoutFigures.total,
      lines: checkoutFigures.lines.map((line) => ({ gstPercent: line.gstPercent, line: line.gross, lineTax: line.tax }))
    }
  );
});
