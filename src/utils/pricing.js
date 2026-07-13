import { getPioTier } from '../data/channelConfig.js';

/**
 * Pricing model (Distributor + Reseller default):
 *
 * List Price × Qty = Total List
 * Total List × (1 - CIO%) = End Customer Price  ← what customer contracts
 * End Customer Price × (1 - PIO reseller%) = Reseller Buy Price  ← CF charges reseller
 * Reseller Buy Price × (1 - Distributor%) = Distributor Buy Price  ← CF charges distributor
 * End Customer Price × (1 + Uplift%) = Final Invoice Price  ← actual invoice to customer
 */

export function calcLineItem(item, config) {
  const { channelMode, cioDiscount, pioTierId, resellerUpliftPct } = config;
  const pio = getPioTier(pioTierId);

  const listPrice = item.customListPrice != null ? item.customListPrice : (item.sku?.listPrice ?? 0);
  const qty = parseFloat(item.qty) || 0;
  const totalList = listPrice * qty;

  // End customer contracted price
  const endCustomerPrice = totalList * (1 - cioDiscount / 100);

  // Final invoice = end customer price + reseller uplift
  const finalInvoicePrice = endCustomerPrice * (1 + resellerUpliftPct / 100);

  // Channel buy prices (based on End Customer Price, not list)
  const resellerBuyPrice = channelMode === 'direct' ? null
    : endCustomerPrice * (1 - pio.resellerPct / 100);

  const distributorBuyPrice = channelMode === 'distributor-reseller'
    ? resellerBuyPrice * (1 - pio.distributorPct / 100)
    : null;

  // CF revenue
  const cfRevenue =
    channelMode === 'direct'               ? finalInvoicePrice :
    channelMode === 'reseller'             ? resellerBuyPrice :
    /* distributor-reseller */               distributorBuyPrice;

  // Margins
  const resellerMarginAmt = resellerBuyPrice != null
    ? finalInvoicePrice - resellerBuyPrice : 0;
  const resellerMarginPct = finalInvoicePrice > 0
    ? (resellerMarginAmt / finalInvoicePrice) * 100 : 0;

  const distributorMarginAmt = (distributorBuyPrice != null && resellerBuyPrice != null)
    ? resellerBuyPrice - distributorBuyPrice : 0;
  const distributorMarginPct = resellerBuyPrice > 0
    ? (distributorMarginAmt / resellerBuyPrice) * 100 : 0;

  // Excess pricing
  let excess = null;
  if (item.hasExcess && (parseFloat(item.excessQty) || 0) > 0) {
    const exQty = parseFloat(item.excessQty) || 0;
    const exListPrice = item.excessListPrice != null ? item.excessListPrice : listPrice;
    const exTotalList = exListPrice * exQty;
    const exEndCustomer = exTotalList * (1 - cioDiscount / 100);
    const exFinalInvoice = exEndCustomer * (1 + resellerUpliftPct / 100);
    const exResellerBuy = channelMode === 'direct' ? null
      : exEndCustomer * (1 - pio.resellerPct / 100);
    const exDistributorBuy = channelMode === 'distributor-reseller'
      ? exResellerBuy * (1 - pio.distributorPct / 100) : null;
    const exCfRevenue =
      channelMode === 'direct'               ? exFinalInvoice :
      channelMode === 'reseller'             ? exResellerBuy :
      /* distributor-reseller */               exDistributorBuy;

    excess = {
      qty: exQty, listPrice: exListPrice, totalList: exTotalList,
      endCustomerPrice: exEndCustomer, finalInvoicePrice: exFinalInvoice,
      resellerBuyPrice: exResellerBuy, distributorBuyPrice: exDistributorBuy,
      cfRevenue: exCfRevenue,
    };
  }

  return {
    ...item,
    listPrice, qty, totalList,
    endCustomerPrice, finalInvoicePrice,
    resellerBuyPrice, distributorBuyPrice, cfRevenue,
    resellerMarginAmt, resellerMarginPct,
    distributorMarginAmt, distributorMarginPct,
    excess,
  };
}

export function calcTotals(calcItems) {
  const t = {
    totalList: 0, totalEndCustomer: 0, totalFinalInvoice: 0,
    totalResellerBuy: 0, totalDistributorBuy: 0, totalCfRevenue: 0,
    totalResellerMargin: 0, totalDistributorMargin: 0,
  };
  calcItems.forEach(it => {
    t.totalList          += it.totalList || 0;
    t.totalEndCustomer   += it.endCustomerPrice || 0;
    t.totalFinalInvoice  += it.finalInvoicePrice || 0;
    t.totalResellerBuy   += it.resellerBuyPrice || 0;
    t.totalDistributorBuy+= it.distributorBuyPrice || 0;
    t.totalCfRevenue     += it.cfRevenue || 0;
    t.totalResellerMargin   += it.resellerMarginAmt || 0;
    t.totalDistributorMargin+= it.distributorMarginAmt || 0;
    if (it.excess) {
      t.totalList          += it.excess.totalList || 0;
      t.totalEndCustomer   += it.excess.endCustomerPrice || 0;
      t.totalFinalInvoice  += it.excess.finalInvoicePrice || 0;
      t.totalResellerBuy   += it.excess.resellerBuyPrice || 0;
      t.totalDistributorBuy+= it.excess.distributorBuyPrice || 0;
      t.totalCfRevenue     += it.excess.cfRevenue || 0;
    }
  });
  t.overallDiscountPct = t.totalList > 0
    ? (1 - t.totalFinalInvoice / t.totalList) * 100 : 0;
  t.cfMarginPct = t.totalFinalInvoice > 0
    ? (t.totalCfRevenue / t.totalFinalInvoice) * 100 : 0;
  return t;
}
