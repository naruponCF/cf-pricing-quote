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
import { getSkuById } from './data/skuCatalog.js';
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
  const [modal, setModal] = useState(null); // 'sku' | 'templates' | 'export'
  const [toast, setToast] = useState(null);

  // Auto-save
  useEffect(() => {
    const t = setTimeout(() => {
      saveLastQuote({ quote, config, items: items.map(it => ({ ...it, sku: undefined, skuId: it.sku?.id })) });
    }, 500);
    return () => clearTimeout(t);
  }, [quote, config, items]);

  const showToast = (msg) => { setToast(msg); setTimeout(() => setToast(null), 2500); };

  // Computed line items with pricing
  const calcItems = useMemo(() => items.map(it => calcLineItem(it, config)), [items, config]);
  const totals = useMemo(() => calcTotals(calcItems), [calcItems]);

  const addSku = useCallback((sku) => {
    setItems(prev => [...prev, { id: generateId(), sku, skuId: sku.id, qty: 1, customListPrice: null, hasExcess: false, excessQty: 0, excessListPrice: null }]);
  }, []);

  const updateItem = useCallback((id, patch) => {
    setItems(prev => prev.map(it => it.id === id ? { ...it, ...patch } : it));
  }, []);

  const removeItem = useCallback((id) => {
    setItems(prev => prev.filter(it => it.id !== id));
  }, []);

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
        {/* ── Sidebar ── */}
        <aside className="sidebar">
          <QuoteConfig config={config} onChange={setConfig} />
          {calcItems.length > 0 && <SummaryPanel totals={totals} config={config} currency={quote.currency} />}
        </aside>

        {/* ── Main content ── */}
        <main className="content">
          {/* Quote header form */}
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

          {/* Line items */}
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

      {/* ── Modals ── */}
      {modal === 'sku' && (
        <SKUPickerModal
          addedIds={addedIds}
          onAdd={sku => { addSku(sku); showToast(sku.name + ' added'); }}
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