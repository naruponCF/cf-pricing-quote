import * as XLSX from 'xlsx';
import { getPioTier, getCurrency, CHANNEL_MODES } from '../data/channelConfig.js';

function fmt(n, decimals = 2) {
  if (n == null || isNaN(n)) return '';
  return parseFloat(n.toFixed(decimals));
}

function pct(n) {
  if (n == null || isNaN(n)) return '';
  return n.toFixed(1) + '%';
}

export function exportToExcel(quote, config, calcItems, totals) {
  const wb = XLSX.utils.book_new();
  const pio = getPioTier(config.pioTierId);
  const currency = getCurrency(quote.currency);
  const channelLabel = CHANNEL_MODES.find(c => c.id === config.channelMode)?.name || config.channelMode;
  const sym = currency.symbol;

  // ── Sheet 1: Summary ──────────────────────────────────────────────────────
  const summaryRows = [
    ['CLOUDFLARE PRICING QUOTE'],
    [],
    ['Quote Name',     quote.name],
    ['Customer',       quote.customer],
    ['Prepared By',    quote.preparedBy || ''],
    ['Date',           quote.date],
    ['Valid Until',    quote.validUntil],
    ['Currency',       `${currency.code} (${currency.symbol})`],
    ['Notes',          quote.notes || ''],
    [],
    ['CHANNEL CONFIGURATION'],
    ['Channel Mode',          channelLabel],
    ['CIO Discount',          pct(config.cioDiscount)],
    ['PIO Tier',              pio.name],
    ['Reseller PIO %',        pct(pio.resellerPct)],
    ['Distributor Extra %',   config.channelMode === 'distributor-reseller' ? pct(pio.distributorPct) : 'N/A'],
    ['Reseller Uplift',       pct(config.resellerUpliftPct)],
    [],
    ['QUOTE TOTALS'],
    ['Total List Price',              fmt(totals.totalList * currency.rate)],
    ['Total End Customer Price',      fmt(totals.totalEndCustomer * currency.rate)],
    ['Total Final Invoice (w/ uplift)',fmt(totals.totalFinalInvoice * currency.rate)],
    ['Total CF Revenue',              fmt(totals.totalCfRevenue * currency.rate)],
    config.channelMode !== 'direct' ? ['Total Reseller Buy',  fmt(totals.totalResellerBuy * currency.rate)] : null,
    config.channelMode === 'distributor-reseller' ? ['Total Distributor Buy', fmt(totals.totalDistributorBuy * currency.rate)] : null,
    ['Overall Discount %',            pct(totals.overallDiscountPct)],
    ['CF Revenue % of Invoice',       pct(totals.cfMarginPct)],
  ].filter(Boolean);

  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  wsSummary['!cols'] = [{ wch: 32 }, { wch: 24 }];
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Summary');

  // ── Sheet 2: Pricing Detail ───────────────────────────────────────────────
  const headers = [
    'SKU ID', 'Product Name', 'Description', 'Unit', 'Commit Qty',
    `List Price/Unit (${sym})`, `Total List (${sym})`,
    'CIO %', `End Customer Price (${sym})`, `Final Invoice (${sym})`,
  ];
  if (config.channelMode !== 'direct') {
    headers.push(`Reseller Buy (${sym})`, 'Reseller Margin %');
  }
  if (config.channelMode === 'distributor-reseller') {
    headers.push(`Distributor Buy (${sym})`, 'Distributor Margin %');
  }
  headers.push(`CF Revenue (${sym})`);
  headers.push('Excess Qty', `Excess List/Unit (${sym})`, `Excess Invoice (${sym})`, `Excess CF Rev (${sym})`);

  const rows = calcItems.map(it => {
    const r = it.currency ? it : { ...it };
    const row = [
      it.sku?.id || '',
      it.sku?.name || it.customName || '',
      it.sku?.description || '',
      it.sku?.unit || '',
      fmt(it.qty, 0),
      fmt(it.listPrice * currency.rate),
      fmt(it.totalList * currency.rate),
      pct(config.cioDiscount),
      fmt(it.endCustomerPrice * currency.rate),
      fmt(it.finalInvoicePrice * currency.rate),
    ];
    if (config.channelMode !== 'direct') {
      row.push(fmt(it.resellerBuyPrice * currency.rate), pct(it.resellerMarginPct));
    }
    if (config.channelMode === 'distributor-reseller') {
      row.push(fmt(it.distributorBuyPrice * currency.rate), pct(it.distributorMarginPct));
    }
    row.push(fmt(it.cfRevenue * currency.rate));
    if (it.excess) {
      row.push(fmt(it.excess.qty, 0), fmt(it.excess.listPrice * currency.rate),
        fmt(it.excess.finalInvoicePrice * currency.rate), fmt(it.excess.cfRevenue * currency.rate));
    } else {
      row.push('', '', '', '');
    }
    return row;
  });

  // Totals row
  const totalRow = ['', 'TOTAL', '', '', '',
    '', fmt(totals.totalList * currency.rate),
    '', fmt(totals.totalEndCustomer * currency.rate), fmt(totals.totalFinalInvoice * currency.rate),
  ];
  if (config.channelMode !== 'direct') totalRow.push(fmt(totals.totalResellerBuy * currency.rate), '');
  if (config.channelMode === 'distributor-reseller') totalRow.push(fmt(totals.totalDistributorBuy * currency.rate), '');
  totalRow.push(fmt(totals.totalCfRevenue * currency.rate), '', '', '', '');

  const wsDetail = XLSX.utils.aoa_to_sheet([headers, ...rows, [], totalRow]);
  wsDetail['!cols'] = headers.map(() => ({ wch: 22 }));
  XLSX.utils.book_append_sheet(wb, wsDetail, 'Pricing Detail');

  // ── Sheet 3: Customer-Facing (clean) ──────────────────────────────────────
  const cfHeaders = ['#', 'Product', 'Description', 'Unit', 'Qty', `Unit Price (${sym})`, `Total (${sym})`];
  const cfRows = calcItems.map((it, i) => [
    i + 1,
    it.sku?.name || it.customName || '',
    it.sku?.description || '',
    it.sku?.unit || '',
    fmt(it.qty, 0),
    fmt(it.finalInvoicePrice / it.qty * currency.rate),
    fmt(it.finalInvoicePrice * currency.rate),
  ]);
  const cfTotal = ['', '', '', '', '', 'Grand Total', fmt(totals.totalFinalInvoice * currency.rate)];
  const wsCustomer = XLSX.utils.aoa_to_sheet([cfHeaders, ...cfRows, [], cfTotal]);
  wsCustomer['!cols'] = [{ wch: 4 }, { wch: 30 }, { wch: 40 }, { wch: 14 }, { wch: 8 }, { wch: 18 }, { wch: 18 }];
  XLSX.utils.book_append_sheet(wb, wsCustomer, 'Customer Quote');

  const fileName = `CF_Quote_${(quote.name || 'Quote').replace(/\s+/g, '_')}_${quote.date}.xlsx`;
  XLSX.writeFile(wb, fileName);
}

export function exportToCSV(quote, config, calcItems, totals) {
  const currency = getCurrency(quote.currency);
  const sym = currency.symbol;
  const headers = ['SKU ID','Product Name','Unit','Qty',
    `List/Unit (${sym})`,`Total List (${sym})`,`End Customer (${sym})`,`Final Invoice (${sym})`,
    `Reseller Buy (${sym})`,`Distributor Buy (${sym})`,`CF Revenue (${sym})`,
    'CIO %','Reseller Margin %','Distributor Margin %',
  ];
  const rows = calcItems.map(it => [
    it.sku?.id || '', it.sku?.name || '', it.sku?.unit || '', it.qty,
    (it.listPrice * currency.rate).toFixed(2),
    (it.totalList * currency.rate).toFixed(2),
    (it.endCustomerPrice * currency.rate).toFixed(2),
    (it.finalInvoicePrice * currency.rate).toFixed(2),
    it.resellerBuyPrice != null ? (it.resellerBuyPrice * currency.rate).toFixed(2) : '',
    it.distributorBuyPrice != null ? (it.distributorBuyPrice * currency.rate).toFixed(2) : '',
    it.cfRevenue != null ? (it.cfRevenue * currency.rate).toFixed(2) : '',
    config.cioDiscount + '%',
    it.resellerMarginPct != null ? it.resellerMarginPct.toFixed(1) + '%' : '',
    it.distributorMarginPct != null ? it.distributorMarginPct.toFixed(1) + '%' : '',
  ]);
  const csv = [headers, ...rows]
    .map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','))
    .join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `CF_Quote_${(quote.name || 'Quote').replace(/\s+/g, '_')}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
