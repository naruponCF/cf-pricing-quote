import React, { useState, useMemo } from 'react';
import { SKU_CATALOG, CATEGORIES, getSkuById, getChildSkus, getFamilySkus, checkDependencies } from '../data/skuCatalog.js';

export default function SKUPickerModal({ addedIds, onAdd, onAddFamily, onClose }) {
  const [cat, setCat] = useState('All');
  const [q, setQ] = useState('');
  const cats = ['All', ...CATEGORIES];

  // Build display list: show parent SKUs only (children are auto-included)
  const displaySkus = useMemo(() => {
    return SKU_CATALOG.filter(s => !s.parentId); // top-level only
  }, []);

  const filtered = useMemo(() => {
    return displaySkus.filter(s => {
      const inCat = cat === 'All' || s.category === cat;
      const ql = q.toLowerCase();
      const inQ = !q || s.name.toLowerCase().includes(ql) || s.id.toLowerCase().includes(ql) || s.description.toLowerCase().includes(ql);
      return inCat && inQ;
    });
  }, [displaySkus, cat, q]);

  const handleAdd = (sku) => {
    const children = getChildSkus(sku.id);
    if (children.length > 0) {
      // Parent with children — add entire family
      onAddFamily(sku);
    } else {
      // Standalone SKU
      onAdd(sku);
    }
  };

  const checkDeps = (sku) => {
    return checkDependencies(sku.id, addedIds);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal modal-lg" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add SKUs to quote</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body" style={{ padding: '12px 16px' }}>
          <input style={{ width: '100%', marginBottom: 12, padding: '8px 12px', border: '1px solid var(--border)', borderRadius: 6, fontSize: 13, outline: 'none' }}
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
                const children = getChildSkus(s.id);
                const deps = checkDeps(s);
                return (
                  <div key={s.id} className={"sku-item" + (isAdded ? ' added' : '')} onClick={() => !isAdded && handleAdd(s)}>
                    <div className="sku-item-info">
                      <strong>
                        {s.name}
                        {children.length > 0 && (
                          <span style={{ fontSize: 10, fontWeight: 500, color: 'var(--cf-orange)', marginLeft: 6, background: 'var(--cf-orange-light)', padding: '1px 6px', borderRadius: 3 }}>
                            {children.length} child SKU{children.length > 1 ? 's' : ''}
                          </span>
                        )}
                      </strong>
                      <span>{s.id} · {s.unit}</span>
                      <span>{s.description}</span>
                      {children.length > 0 && (
                        <span style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 2 }}>
                          ↳ Includes: {children.map(c => c.name).join(', ')}
                        </span>
                      )}
                      {!deps.ok && (
                        <span style={{ fontSize: 11, color: 'var(--danger)', marginTop: 2 }}>
                          ⚠ Requires: {deps.missing.map(m => m.name).join(', ')}
                        </span>
                      )}
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 4 }}>
                      <span className="sku-item-price">{s.listPrice > 0 ? '$' + s.listPrice.toLocaleString() : 'Included'}</span>
                      {isAdded ? (
                        <span style={{ fontSize: 11, color: 'var(--text-3)' }}>Added ✓</span>
                      ) : (
                        <button className="btn btn-sm btn-primary" onClick={e => { e.stopPropagation(); handleAdd(s); }}>
                          {children.length > 0 ? '+ Add family' : '+ Add'}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <span style={{ fontSize: 11, color: 'var(--text-3)', marginRight: 'auto' }}>
            Parent SKUs auto-add their child components · Dependencies are shown inline
          </span>
          <button className="btn btn-primary" onClick={onClose}>Done</button>
        </div>
      </div>
    </div>
  );
}