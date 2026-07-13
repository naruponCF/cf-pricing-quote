import React, { useState } from 'react';
import { loadTemplates, saveTemplates, createTemplate } from '../utils/storage.js';

export default function TemplatesModal({ quote, config, items, onLoad, onClose }) {
  const [templates, setTemplates] = useState(loadTemplates());
  const [newName, setNewName] = useState('');
  const [saving, setSaving] = useState(false);

  const save = () => {
    if (!newName.trim()) return;
    const t = createTemplate(newName.trim(), quote, config, items);
    const updated = [t, ...templates];
    setTemplates(updated);
    saveTemplates(updated);
    setNewName('');
    setSaving(false);
  };

  const del = (id, e) => {
    e.stopPropagation();
    if (!confirm('Delete this template?')) return;
    const updated = templates.filter(t => t.id !== id);
    setTemplates(updated);
    saveTemplates(updated);
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Quote Templates</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ marginBottom: 20 }}>
            <div className="section-label">Save current quote as template</div>
            <div style={{ display: 'flex', gap: 8 }}>
              {saving ? (
                <>
                  <input className="field" style={{ flex: 1 }} placeholder="Template name…"
                    value={newName} onChange={e => setNewName(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && save()} autoFocus />
                  <button className="btn btn-primary btn-sm" onClick={save}>Save</button>
                  <button className="btn btn-secondary btn-sm" onClick={() => setSaving(false)}>Cancel</button>
                </>
              ) : (
                <button className="btn btn-secondary" onClick={() => setSaving(true)}>＋ Save current as template</button>
              )}
            </div>
          </div>
          <div className="section-label">Saved templates ({templates.length})</div>
          {templates.length === 0 ? (
            <div className="empty-state"><p>No saved templates yet.</p></div>
          ) : (
            <div className="template-list">
              {templates.map(t => (
                <div key={t.id} className="template-card" onClick={() => { onLoad(t); onClose(); }}>
                  <div className="template-card-info">
                    <strong>{t.name}</strong>
                    <span>{t.items?.length || 0} SKUs · {t.config?.channelMode} · CIO {t.config?.cioDiscount}%</span>
                    <span>{new Date(t.createdAt).toLocaleDateString()}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn btn-sm btn-secondary" onClick={e => { e.stopPropagation(); onLoad(t); onClose(); }}>Load</button>
                    <button className="btn btn-sm btn-danger" onClick={e => del(t.id, e)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}