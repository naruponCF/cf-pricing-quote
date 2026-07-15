import React, { useState } from 'react';
import { getCurrency } from '../data/channelConfig.js';
import { getChildSkus, checkDependencies, getSkuById, hasAlignment, GEO_REGIONS } from '../data/skuCatalog.js';

function C(n, sym, rate) {
  if (n == null || isNaN(n)) return '—';
  const v = n * rate;
  return sym + v.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
}
function Pct(n) { return n != null ? n.toFixed(1) + '%' : '—'; }

export default function LineItemsTable({ calcItems, config, currency, onUpdate, onRemove, onAddSKU }) {
  const cur = getCurrency(currency);
  const sym = cur.symbol; const rate = cur.rate;
  const isDist = config.channelMode === 'distributor-reseller';
  const isReseller = config.channelMode !== 'direct';
  const [geoExpanded, setGeoExpanded] = useState({});

  const upd = (id, key, val) => onUpdate(id, { [key]: val });

  const allAddedIds = calcItems.map(it => it.sku?.id).filter(Boolean);
  const parentItems = calcItems.filter(it => !it.sku?.parentId);
  const childItemsByParent = {};
  calcItems.forEach(it => {
    const pid = it.sku?.parentId;
    if (pid) {
      if (!childItemsByParent[pid]) childItemsByParent[pid] = [];
      childItemsByParent[pid].push(it);
    }
  });

  const depWarnings = [];
  calcItems.forEach(it => {
    if (it.sku?.requires) {
      const deps = checkDependencies(it.sku.id, allAddedIds);
      if (!deps.ok) depWarnings.push({ sku: it.sku, missing: deps.missing });
    }
    if (it.sku?.requiresAnyOf) {
      const hasAny = it.sku.requiresAnyOf.some(reqId => allAddedIds.includes(reqId));
      if (!hasAny) {
        depWarnings.push({ sku: it.sku, missing: it.sku.requiresAnyOf.map(id => getSkuById(id)).filter(Boolean), anyOf: true });
      }
    }
  });

  const totals = calcItems.reduce((acc, it) => {
    acc.list += it.totalList || 0;
    acc.endCust += it.endCustomerPrice || 0;
    acc.invoice += it.finalInvoicePrice || 0;
    acc.resBuy += it.resellerBuyPrice || 0;
    acc.distBuy += it.distributorBuyPrice || 0;
    acc.cfRev += it.cfRevenue || 0;
    if (it.excess) {
      acc.list += it.excess.totalList || 0;
      acc.endCust += it.excess.endCustomerPrice || 0;
      acc.invoice += it.excess.finalInvoicePrice || 0;
      acc.resBuy += it.excess.resellerBuyPrice || 0;
      acc.distBuy += it.excess.distributorBuyPrice || 0;
      acc.cfRev += it.excess.cfRevenue || 0;
    }
    return acc;
  }, { list: 0, endCust: 0, invoice: 0, resBuy: 0, distBuy: 0, cfRev: 0 });

  // Split children into geo and non-geo
  const splitChildren = (children) => {
    const geo = children.filter(c => c.sku?.geoCode);
    const nonGeo = children.filter(c => !c.sku?.geoCode);
    return { geo, nonGeo };
  };

  const toggleGeo = (parentId) => setGeoExpanded(prev => ({ ...prev, [parentId]: !prev[parentId] }));

  const renderRow = (it, isChild = false) => {
    const aligned = it.sku?.alignsTo;
    const isCDNMetric = it.sku?.alignmentMetric;
    return (
      <tr className={isChild ? 'child-row' : ''} style={isChild ? { background: '#fafafa' } : {}}>
        <td style={{ paddingLeft: isChild ? 28 : 10 }}>
          {isChild && <span style={{ color: 'var(--text-3)', marginRight: 4 }}>↳</span>}
          <div style={{ fontWeight: isChild ? 400 : 600, fontSize: 13 }}>
            {it.sku?.name || it.customName || '—'}
            {isCDNMetric && (
              <span style={{ fontSize: 10, fontWeight: 500, color: '#1d4ed8', marginLeft: 6, background: '#dbeafe', padding: '1px 6px', borderRadius: 3 }} title="CDN alignment source metric">
                📏 alignment source
              </span>
            )}
            {aligned && (
              <span style={{ fontSize: 10, fontWeight: 500, color: '#15803d', marginLeft: 6, background: '#dcfce7', padding: '1px 6px', borderRadius: 3 }} title={"Auto-aligned to " + aligned.label}>
                ↔ {aligned.label}
              </span>
            )}
          </div>
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>{it.sku?.id}</div>
          {it.sku?.skuType && <span style={{ fontSize: 10, color: 'var(--text-3)', background: 'var(--bg)', padding: '1px 5px', borderRadius: 3, display: 'inline-block', marginTop: 2 }}>{it.sku.skuType}</span>}
        </td>
        <td className="muted">{it.sku?.unit}</td>
        <td>
          <input className="tbl-input" type="number" min="0" step="1" value={it.qty}
            onChange={e => upd(it.id, 'qty', parseFloat(e.target.value) || 0)}
            style={{
              width: 60, textAlign: 'right',
              background: aligned ? '#dcfce7' : 'transparent',
              borderColor: aligned ? '#86efac' : undefined,
            }}
            title={aligned ? "Auto-aligned to " + aligned.label : ""}
          />
        </td>
        <td className="num">
          <input className="tbl-input" type="number" min="0" step="1"
            value={it.customListPrice ?? it.sku?.listPrice ?? ''}
            onChange={e => upd(it.id, 'customListPrice', e.target.value === '' ? null : parseFloat(e.target.value))}
            style={{ width: 90, textAlign: 'right' }} />
        </td>
        <td className="num">{C(it.totalList, sym, rate)}</td>
        <td className="num">{C(it.endCustomerPrice, sym, rate)}</td>
        {config.resellerUpliftPct > 0 && <td className="num cf-orange">{C(it.finalInvoicePrice, sym, rate)}</td>}
        {isReseller && <td className="num">{C(it.resellerBuyPrice, sym, rate)}</td>}
        {isReseller && <td className="num green">{Pct(it.resellerMarginPct)}</td>}
        {isDist && <td className="num">{C(it.distributorBuyPrice, sym, rate)}</td>}
        {isDist && <td className="num green">{Pct(it.distributorMarginPct)}</td>}
        <td className="num" style={{ color: 'var(--cf-blue)', fontWeight: 600 }}>{C(it.cfRevenue, sym, rate)}</td>
        <td>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <button className="btn-icon" title="Toggle excess pricing"
              onClick={() => upd(it.id, 'hasExcess', !it.hasExcess)}
              style={{ fontSize: 11, padding: '2px 5px', background: it.hasExcess ? 'var(--cf-orange-light)' : '' }}>
              {it.hasExcess ? '📉' : '📈'}
            </button>
            {!isChild && <button className="btn-icon danger" title="Remove" onClick={() => onRemove(it.id)}>✕</button>}
          </div>
        </td>
      </tr>
    );
  };

  const renderExcessRow = (it, isChild = false) => {
    if (!it.hasExcess) return null;
    return (
      <tr className="excess-row" key={it.id + '-excess'}>
        <td colSpan={2} style={{ paddingLeft: isChild ? 40 : 24 }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--cf-orange-dark)' }}>↳ EXCESS</span>
        </td>
        <td>
          <input className="tbl-input" type="number" min="0" step="1" placeholder="Excess qty"
            value={it.excessQty ?? ''} onChange={e => upd(it.id, 'excessQty', e.target.value === '' ? 0 : parseFloat(e.target.value))}
            style={{ width: 60, textAlign: 'right' }} />
        </td>
        <td className="num">
          <input className="tbl-input" type="number" min="0" step="1" placeholder="Override price"
            value={it.excessListPrice ?? ''} onChange={e => upd(it.id, 'excessListPrice', e.target.value === '' ? null : parseFloat(e.target.value))}
            style={{ width: 90, textAlign: 'right' }} />
        </td>
        <td className="num muted">{it.excess ? C(it.excess.totalList, sym, rate) : '—'}</td>
        <td className="num muted">{it.excess ? C(it.excess.endCustomerPrice, sym, rate) : '—'}</td>
        {config.resellerUpliftPct > 0 && <td className="num muted">{it.excess ? C(it.excess.finalInvoicePrice, sym, rate) : '—'}</td>}
        {isReseller && <td className="num muted">{it.excess ? C(it.excess.resellerBuyPrice, sym, rate) : '—'}</td>}
        {isReseller && <td></td>}
        {isDist && <td className="num muted">{it.excess ? C(it.excess.distributorBuyPrice, sym, rate) : '—'}</td>}
        {isDist && <td></td>}
        <td className="num muted">{it.excess ? C(it.excess.cfRevenue, sym, rate) : '—'}</td>
        <td></td>
      </tr>
    );
  };

  // Render geo dropdown row (collapses all geo SKUs into one expandable row)
  const renderGeoRow = (parentId, geoChildren, isDDoS) => {
    const expanded = geoExpanded[parentId + '-geo'];
    const activeGeos = geoChildren.filter(g => g.qty > 0);
    const geoLabel = isDDoS ? '🌐 DDoS Geo Distribution' : '🌐 CDN Geo Distribution';
    const totalGeoQty = geoChildren.reduce((s, g) => s + (g.qty || 0), 0);
    const alignedBadge = isDDoS ? (
      <span style={{ fontSize: 10, fontWeight: 500, color: '#15803d', marginLeft: 6, background: '#dcfce7', padding: '1px 6px', borderRadius: 3 }}>
        ↔ aligned to CDN Geo
      </span>
    ) : null;

    return (
      <React.Fragment key={parentId + '-geo'}>
        <tr className="child-row" style={{ background: '#f0f7ff', cursor: 'pointer' }} onClick={() => toggleGeo(parentId)}>
          <td style={{ paddingLeft: 28 }}>
            <span style={{ color: 'var(--cf-blue)', marginRight: 4 }}>{expanded ? '▼' : '▶'}</span>
            <span style={{ fontWeight: 500, fontSize: 13 }}>{geoLabel}{alignedBadge}</span>
          </td>
          <td className="muted" style={{ fontSize: 11 }}>{activeGeos.length} region(s) active</td>
          <td className="num muted">{totalGeoQty > 0 ? totalGeoQty + ' TB' : '—'}</td>
          <td colSpan={7}></td>
        </tr>
        {expanded && geoChildren.map(geoItem => (
          <tr key={geoItem.id} className="child-row" style={{ background: '#f8fbff' }}>
            <td style={{ paddingLeft: 48, fontSize: 12 }}>
              🌍 {geoItem.sku.name}
              {geoItem.sku.geoGroup === 'cdn' && (
                <span style={{ fontSize: 10, color: '#1d4ed8', marginLeft: 6, background: '#dbeafe', padding: '1px 5px', borderRadius: 3 }}>
                  alignment source
                </span>
              )}
              {geoItem.sku.geoGroup === 'ddos' && (
                <span style={{ fontSize: 10, color: '#15803d', marginLeft: 6, background: '#dcfce7', padding: '1px 5px', borderRadius: 3 }}>
                  ↔ {geoItem.sku.geoCode}
                </span>
              )}
            </td>
            <td className="muted">{geoItem.sku.unit}</td>
            <td>
              <input className="tbl-input" type="number" min="0" step="1" value={geoItem.qty}
                onChange={e => upd(geoItem.id, 'qty', parseFloat(e.target.value) || 0)}
                style={{
                  width: 60, textAlign: 'right',
                  background: geoItem.sku.geoGroup === 'ddos' ? '#dcfce7' : 'transparent',
                  borderColor: geoItem.sku.geoGroup === 'ddos' ? '#86efac' : undefined,
                }}
                title={geoItem.sku.geoGroup === 'ddos' ? "Auto-aligned to CDN " + geoItem.sku.geoCode : "Changing this propagates to DDoS " + geoItem.sku.geoCode}
              />
            </td>
            <td className="num">
              <input className="tbl-input" type="number" min="0" step="0.01"
                value={geoItem.customListPrice ?? geoItem.sku?.listPrice ?? ''}
                onChange={e => upd(geoItem.id, 'customListPrice', e.target.value === '' ? null : parseFloat(e.target.value))}
                style={{ width: 90, textAlign: 'right' }} />
            </td>
            <td className="num">{C(geoItem.totalList, sym, rate)}</td>
            <td className="num">{C(geoItem.endCustomerPrice, sym, rate)}</td>
            {config.resellerUpliftPct > 0 && <td className="num cf-orange">{C(geoItem.finalInvoicePrice, sym, rate)}</td>}
            {isReseller && <td className="num">{C(geoItem.resellerBuyPrice, sym, rate)}</td>}
            {isReseller && <td className="num green">{Pct(geoItem.resellerMarginPct)}</td>}
            {isDist && <td className="num">{C(geoItem.distributorBuyPrice, sym, rate)}</td>}
            {isDist && <td className="num green">{Pct(geoItem.distributorMarginPct)}</td>}
            <td className="num" style={{ color: 'var(--cf-blue)' }}>{C(geoItem.cfRevenue, sym, rate)}</td>
            <td></td>
          </tr>
        ))}
      </React.Fragment>
    );
  };

  if (calcItems.length === 0) {
    return (
      <div className="card">
        <div className="card-header"><h2>Line items</h2>
          <button className="btn btn-primary btn-sm" onClick={onAddSKU}>+ Add SKU</button>
        </div>
        <div className="empty-state" style={{ padding: 48 }}>
          <div style={{ fontSize: 32 }}>📋</div>
          <p>No SKUs added yet. Click <strong>Add SKU</strong> to start building your quote.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="card-header">
        <h2>Line items ({calcItems.length})</h2>
        <button className="btn btn-primary btn-sm" onClick={onAddSKU}>+ Add SKU</button>
      </div>

      {depWarnings.length > 0 && (
        <div style={{ padding: '10px 16px', background: '#fef2f2', borderBottom: '1px solid #fca5a5' }}>
          {depWarnings.map((w, i) => (
            <div key={i} style={{ fontSize: 12, color: 'var(--danger)', marginBottom: 2 }}>
              ⚠ <strong>{w.sku.name}</strong> requires{w.anyOf ? ' at least one of:' : ':'} {w.missing.map(m => m.name).join(', ')}
            </div>
          ))}
        </div>
      )}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th style={{ minWidth: 200 }}>Product</th>
              <th>Unit</th>
              <th style={{ width: 70 }}>Qty</th>
              <th className="num">List/Unit</th>
              <th className="num">Total List</th>
              <th className="num">End Customer</th>
              {config.resellerUpliftPct > 0 && <th className="num">Final Invoice</th>}
              {isReseller && <th className="num">Reseller Buy</th>}
              {isReseller && <th className="num">Res. Margin</th>}
              {isDist && <th className="num">Dist. Buy</th>}
              {isDist && <th className="num">Dist. Margin</th>}
              <th className="num" style={{ color: 'var(--cf-blue)' }}>CF Revenue</th>
              <th style={{ width: 40 }}></th>
            </tr>
          </thead>
          <tbody>
            {parentItems.map(it => {
              const children = childItemsByParent[it.sku?.id] || [];
              const { geo, nonGeo } = splitChildren(children);
              const isDDoSParent = it.sku?.id?.startsWith('ADDSXN');
              return (
                <React.Fragment key={it.id}>
                  {renderRow(it, false)}
                  {renderExcessRow(it, false)}
                  {nonGeo.map(child => (
                    <React.Fragment key={child.id}>
                      {renderRow(child, true)}
                      {renderExcessRow(child, true)}
                    </React.Fragment>
                  ))}
                  {geo.length > 0 && renderGeoRow(it.sku.id, geo, isDDoSParent)}
                </React.Fragment>
              );
            })}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={4}><strong>TOTAL</strong></td>
              <td className="num">{C(totals.list, sym, rate)}</td>
              <td className="num">{C(totals.endCust, sym, rate)}</td>
              {config.resellerUpliftPct > 0 && <td className="num">{C(totals.invoice, sym, rate)}</td>}
              {isReseller && <td className="num">{C(totals.resBuy, sym, rate)}</td>}
              {isReseller && <td></td>}
              {isDist && <td className="num">{C(totals.distBuy, sym, rate)}</td>}
              {isDist && <td></td>}
              <td className="num" style={{ color: 'var(--cf-blue)' }}>{C(totals.cfRev, sym, rate)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}