import React from 'react';
import { getCurrency } from '../data/channelConfig.js';

function fmt(n, sym, rate = 1) {
  if (!n && n !== 0) return '-';
  const v = n * rate;
  if (v >= 1000000) return sym + (v / 1000000).toFixed(2) + 'M';
  if (v >= 1000) return sym + (v / 1000).toFixed(1) + 'K';
  return sym + v.toFixed(2);
}

export default function SummaryPanel({ totals, config, currency }) {
  const cur = getCurrency(currency);
  const sym = cur.symbol;
  const r = cur.rate;
  const pct = n => (n || 0).toFixed(1) + '%';
  const isReseller = config.channelMode !== 'direct';
  const isDist = config.channelMode === 'distributor-reseller';
  return (
    <div className="card">
      <div className="card-header"><h2>Quote Summary</h2></div>
      <div className="card-body">
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div className="summary-row">
            <span className="label">Total list price</span>
            <span className="value">{fmt(totals.totalList, sym, r)}</span>
          </div>
          <div className="summary-row">
            <span className="label">End customer price (post-CIO)</span>
            <span className="value">{fmt(totals.totalEndCustomer, sym, r)}</span>
          </div>
          {config.resellerUpliftPct > 0 && (
            <div className="summary-row">
              <span className="label">Final invoice (w/ {config.resellerUpliftPct}% uplift)</span>
              <span className="value cf-orange">{fmt(totals.totalFinalInvoice, sym, r)}</span>
            </div>
          )}
          <div className="summary-row total">
            <span className="label">Customer total</span>
            <span className="value">{fmt(totals.totalFinalInvoice, sym, r)}</span>
          </div>
          <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
          {isReseller && (
            <div className="summary-row">
              <span className="label">Reseller buy price</span>
              <span className="value">{fmt(totals.totalResellerBuy, sym, r)}</span>
            </div>
          )}
          {isDist && (
            <div className="summary-row">
              <span className="label">Distributor buy price</span>
              <span className="value">{fmt(totals.totalDistributorBuy, sym, r)}</span>
            </div>
          )}
          <div className="summary-row cf-rev">
            <span className="label">CF revenue</span>
            <span className="value">{fmt(totals.totalCfRevenue, sym, r)}</span>
          </div>
          <div style={{ height: 1, background: 'var(--border)', margin: '8px 0' }} />
          <div className="summary-row">
            <span className="label">Overall discount</span>
            <span className="value red">{pct(totals.overallDiscountPct)}</span>
          </div>
          {isReseller && (
            <div className="summary-row">
              <span className="label">Reseller margin</span>
              <span className="value green">{fmt(totals.totalResellerMargin, sym, r)}</span>
            </div>
          )}
          {isDist && (
            <div className="summary-row">
              <span className="label">Distributor margin</span>
              <span className="value green">{fmt(totals.totalDistributorMargin, sym, r)}</span>
            </div>
          )}
          <div className="summary-row">
            <span className="label">CF rev / invoice</span>
            <span className="value">{pct(totals.cfMarginPct)}</span>
          </div>
          <div className="margin-bar-track">
            <div className="margin-bar-fill" style={{ width: Math.min(totals.cfMarginPct || 0, 100) + '%' }} />
          </div>
        </div>
      </div>
    </div>
  );
}