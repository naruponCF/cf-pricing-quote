import React, { useState } from 'react';
import { SKU_CATALOG, CATEGORIES } from '../data/skuCatalog.js';

export default function SKUPickerModal({ addedIds, onAdd, onClose }) {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const cats = ['All', ...CATEGORIES];
  const filtered = SKU_CATALOG.filter(s => {
    const inCat = cat === 'All' || s.category === cat;
    const inQ = !q || s.name.toLowerCase().includes(q.toLowerCase()) || s.id.toLowerCase().includes(q.toLowerCase()) || s.description.toLowerCase().includes(q.toLowerCase());
    return inCat && inQ;
  });
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add SKUs to quote</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ padding: '12px 16px' }}>
          <input className="field" style={{ width: '100%', marginBottom: 12, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13 }}
            placeholder="Search SKUs…" value={q} onChange={e => setQ(e.target.value)} autoFocus />
          <div className="sku-picker-layout">
            <div className="sku-cats">
              {cats.map(c => (
                <div key={c} className={"sku-cat-item" + (cat === c ? ' active' : '')} onClick={() => setCat(c)}>
                  {c}
                </div>
              ))}
            </div>
            <div className="sku-list">
              {filtered.length === 0 && <div className="empty-state"><p>No SKUs found.</p></div>}
              {filtered.map(s => {
                const isAdded = addedIds.includes(s.id);
                return (
                  <div key={s.id} className={"sku-item" + (isAdded ? ' added' : '')} onClick={() => !isAdded && onAdd(s)}>
                    <div className="sku-item-info">
                      <strong>{s.name}</strong>
                      <span>{s.id} · {s.unit}</span>
                      <span>{s.description}</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      <span className="sku-item-price">${s.listPrice.toLocaleString()}</span>
                      {isAdded
                        ? <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Added ✓</span>
                        : <button className="btn btn-sm btn-primary" onClick={e => { e.stopPropagation(); onAdd(s); }}>+ Add</button>
                      }
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}