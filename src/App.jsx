import React, { useState, useMemo, useEffect, useCallback } from 'react';
import './index.css';
import QuoteConfig from './components/QuoteConfig.jsx';
import SummaryPanel from './components/SummaryPanel.jsx';
import LineItemsTable from './components/LineItemsTable.jsx';
import SKUPickerModal from './components/SKUPickerModal.jsx';
import TemplatesModal from './components/TemplatesModal.jsx';
import ExportModal from './components/ExportModal.jsx';
import { calcLineItem, calcTotals } from './utils/pricing.js';
import { saveLastQuote, loadLastQuote, generateId } from './utils/storage.js';
import { getSkuById, getChildSkus, checkDependencies, DEFAULT_GEO_SPLIT } from './data/skuCatalog.js';
import { CURRENCIES } from './data/channelConfig.js';

const DEFAULT_CONFIG = {
  channelMode: 'distributor-reseller',
  cioDiscount: 0,
  pioTierId: 'premier',
  resellerUpliftPct: 0,
  customResellerPct: null,
  customDistributorPct: null,
};
const today = () => new Date().toISOString().split('T')[0];
const inDays = n => new Date(Date.now() + n * 86400000).toISOString().split('T')[0];

const CDN_REQUESTS_SKU = 'CDNTXN-REQS-MMX-GLBL-MC00';
const CDN_DATATRANSFER_SKU = 'CDNTXN-DTRF-TBX-GLBL-MC00';

export default function App() {
  const saved = loadLastQuote();
  const [quote, setQuote] = useState(saved?.quote || {
    name: 'New Quote', customer: '', preparedBy: '', currency: 'USD',
    date: today(), validUntil: inDays(90), notes: '',
  });
  const [config, setConfig] = useState(saved?.config || DEFAULT_CONFIG);
  const [items, setItems] = useState(() => {
    if (!saved?.items) return [];
    return saved.items.map(it => ({ ...it, sku: getSkuById(it.skuId) }));
  });
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      saveLastQuote({ quote, config, items: items.map(it => ({ ...it, sku: undefined, skuId: it.sku?.id })) });
    }, 500);
    return () => clearTimeout(t);
  }, [quote, config, items]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  const calcItems = useMemo(() => items.map(it => calcLineItem(it, config)), [items, config]);
  const totals = useMemo(() => calcTotals(calcItems), [calcItems]);

  // Add a single SKU — uses defaultQty if available
  const addSku = useCallback((sku) => {
    const defaultQty = sku.defaultQty ?? 1;
    setItems(prev => [...prev, { id: generateId(), sku, skuId: sku.id, qty: defaultQty, customListPrice: null, hasExcess: false, excessQty: 0, excessListPrice: null }]);
  }, []);

  // Add a parent SKU + all its children automatically — uses defaultQty per SKU
  const addSkuFamily = useCallback((parentSku) => {
    const children = getChildSkus(parentSku.id);
    const newItems = [
      { id: generateId(), sku: parentSku, skuId: parentSku.id, qty: parentSku.defaultQty ?? 1, customListPrice: null, hasExcess: false, excessQty: 0, excessListPrice: null },
      ...children.map(child => ({
        id: generateId(), sku: child, skuId: child.id,
        qty: child.defaultQty ?? 1,
        customListPrice: null, hasExcess: false, excessQty: 0, excessListPrice: null,
      })),
    ];

    // For CDN: set default geo split (100% Asia)
    // The CDN Asia geo SKU already has defaultQty: 10 from catalog
    // Other geo SKUs have defaultQty: 0, so they stay at 0
    // For DDoS: same — Asia geo SKU has defaultQty: 10

    setItems(prev => [...prev, ...newItems]);
    showToast(parentSku.name + ' added' + (children.length > 0 ? ' with ' + children.length + ' child SKUs' : ''));
  }, [showToast]);

  // Update item — handles CDN metric alignment + geo alignment
  const updateItem = useCallback((id, patch) => {
    setItems(prev => {
      let updated = prev.map(it => it.id === id ? { ...it, ...patch } : it);
      const updatedItem = updated.find(it => it.id === id);
      if (updatedItem && patch.qty !== undefined) {
        const skuId = updatedItem.sku?.id;

        // 1. CDN Requests → propagate to WAF + Argo (alignsTo: cdnRequests)
        if (skuId === CDN_REQUESTS_SKU) {
          updated = updated.map(it => {
            if (it.sku?.alignsTo?.metric === 'cdnRequests' && it.id !== id) {
              return { ...it, qty: patch.qty };
            }
            return it;
          });
        }

        // 2. CDN Data Transfer (Global) → propagate to DDoS Data Transfer (Global)
        if (skuId === CDN_DATATRANSFER_SKU) {
          updated = updated.map(it => {
            if (it.sku?.alignsTo?.metric === 'cdnDataTransfer' && it.id !== id) {
              return { ...it, qty: patch.qty };
            }
            return it;
          });
        }

        // 3. CDN geo SKU → propagate to matching DDoS geo SKU (same geoCode)
        if (updatedItem.sku?.geoGroup === 'cdn' && updatedItem.sku?.geoCode) {
          const geoCode = updatedItem.sku.geoCode;
          updated = updated.map(it => {
            if (it.sku?.geoGroup === 'ddos' && it.sku?.geoCode === geoCode && it.id !== id) {
              return { ...it, qty: patch.qty };
            }
            return it;
          });
        }
      }
      return updated;
    });
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => {
      const item = prev.find(it => it.id === id);
      if (!item) return prev;
      if (item.sku && !item.sku.parentId) {
        const childIds = getChildSkus(item.sku.id).map(c => c.id);
        return prev.filter(it => it.id !== id && !childIds.includes(it.sku?.id));
      }
      return prev.filter(it => it.id !== id);
    });
  }, [showToast]);

  const loadTemplate = (tpl) => {
    setQuote(tpl.quote || quote);
    setConfig({ ...DEFAULT_CONFIG, ...tpl.config });
    setItems((tpl.items || []).map(it => ({ ...it, sku: getSkuById(it.skuId), id: generateId() })));
    showToast('Template loaded: ' + tpl.name);
  };

  const newQuote = () => {
    if (items.length > 0 && !confirm('Start a new quote? Current data will be lost.')) return;
    setQuote({ name: 'New Quote', customer: '', preparedBy: '', currency: 'USD', date: today(), validUntil: inDays(90), notes: '' });
    setConfig(DEFAULT_CONFIG);
    setItems([]);
  };

  const addedIds = items.map(it => it.sku?.id).filter(Boolean);

  return (
    <div className="app-shell">
      <header className="app-header">
        <h1>
          <svg viewBox="0 0 48 48" style={{ width: 22, height: 22 }} fill="none">
            <path d="M32.5 33.5c2.2 0 3.8-1.5 3.8-3.8 0-2-1.4-3.7-3.4-3.8l-.6-.0c.2-.7.3-1.5.3-2.4 0-5.3-4.2-9.5-9.5-9.5-4.3 0-8 2.8-9.1 6.7-.4-.1-.9-.2-1.4-.2-2.8 0-5 2.2-5 5s2.2 5 5 5h19.9z" fill="#f6821f"/>
          </svg>
          Cloudflare Pricing Quote
        </h1>
        <div className="header-actions">
          <button className="btn btn-ghost btn-sm" style={{ color: '#ccc' }} onClick={newQuote}>New quote</button>
          <button className="btn btn-ghost btn-sm" style={{ color: '#ccc' }} onClick={() => setModal('templates')}>Templates</button>
          {items.length > 0 && <button className="btn btn-primary btn-sm" onClick={() => setModal('export')}>Export ↓</button>}
        </div>
      </header>

      <div className="main">
        <aside className="sidebar">
          <QuoteConfig config={config} onChange={setConfig} />
          {calcItems.length > 0 && <SummaryPanel totals={totals} config={config} currency={quote.currency} />}
        </aside>

        <main className="content">
          <div className="card">
            <div className="card-header">
              <h2>Quote details</h2>
              <select value={quote.currency} onChange={e => setQuote(q => ({ ...q, currency: e.target.value }))}
                style={{ fontSize: 12, padding: '3px 8px', border: '1px solid var(--border)', borderRadius: 5 }}>
                {CURRENCIES.map(c => <option key={c.code} value={c.code}>{c.code} ({c.symbol})</option>)}
              </select>
            </div>
            <div className="quote-form">
              <div className="field">
                <label>Quote name</label>
                <input value={quote.name} onChange={e => setQuote(q => ({ ...q, name: e.target.value }))} placeholder="e.g. Acme Corp – FY26" />
              </div>
              <div className="field">
                <label>Customer name</label>
                <input value={quote.customer} onChange={e => setQuote(q => ({ ...q, customer: e.target.value }))} placeholder="Customer…" />
              </div>
              <div className="field">
                <label>Prepared by</label>
                <input value={quote.preparedBy} onChange={e => setQuote(q => ({ ...q, preparedBy: e.target.value }))} placeholder="AE name…" />
              </div>
              <div className="field">
                <label>Quote date</label>
                <input type="date" value={quote.date} onChange={e => setQuote(q => ({ ...q, date: e.target.value }))} />
              </div>
              <div className="field">
                <label>Valid until</label>
                <input type="date" value={quote.validUntil} onChange={e => setQuote(q => ({ ...q, validUntil: e.target.value }))} />
              </div>
              <div className="field" style={{ gridColumn: 'span 3' }}>
                <label>Notes</label>
                <input value={quote.notes} onChange={e => setQuote(q => ({ ...q, notes: e.target.value }))} placeholder="Special terms, notes…" />
              </div>
            </div>
          </div>

          <LineItemsTable
            calcItems={calcItems}
            config={config}
            currency={quote.currency}
            onUpdate={updateItem}
            onRemove={removeItem}
            onAddSKU={() => setModal('sku')}
          />
        </main>
      </div>

      {modal === 'sku' && (
        <SKUPickerModal
          addedIds={addedIds}
          onAdd={sku => { addSku(sku); showToast(sku.name + ' added'); }}
          onAddFamily={addSkuFamily}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'templates' && (
        <TemplatesModal
          quote={quote} config={config} items={items}
          onLoad={loadTemplate}
          onClose={() => setModal(null)}
        />
      )}
      {modal === 'export' && (
        <ExportModal
          quote={quote} config={config}
          calcItems={calcItems} totals={totals}
          onClose={() => setModal(null)}
        />
      )}

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}