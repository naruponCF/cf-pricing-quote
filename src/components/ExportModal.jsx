import React from 'react';
import { exportToExcel, exportToCSV } from '../utils/exportUtils.js';
import { getPioTier, getCurrency, CHANNEL_MODES } from '../data/channelConfig.js';

export default function ExportModal({ quote, config, calcItems, totals, onClose }) {
  const pio = getPioTier(config.pioTierId);
  const cur = getCurrency(quote.currency);
  const channelLabel = CHANNEL_MODES.find(c => c.id === config.channelMode)?.name || config.channelMode;

  const doExcel = () => { exportToExcel(quote, config, calcItems, totals); };
  const doCSV = () => { exportToCSV(quote, config, calcItems, totals); };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" style={{ maxWidth: 480 }} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Export quote</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{ background: 'var(--bg)', borderRadius: 8, padding: 14, marginBottom: 20, fontSize: 13 }}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>{quote.name || 'Untitled'} — {quote.customer}</div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="badge badge-neutral">{channelLabel}</span>
              <span className="badge badge-cio">CIO {config.cioDiscount}%</span>
              {config.channelMode !== 'direct' && <span className="badge badge-pio">PIO {pio.name}</span>}
              <span className="badge badge-neutral">{cur.code}</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>📊 Excel (.xlsx)</div>
              <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 12 }}>
                3 sheets: Summary, Pricing Detail (internal — all channel margins), Customer Quote (clean view).
                Opens directly in Google Sheets via Drive upload.
              </div>
              <button className="btn btn-primary" onClick={doExcel}>Download Excel</button>
            </div>
            <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: 16 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>📄 CSV</div>
              <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 12 }}>
                Single flat file — all pricing columns. Import into Google Sheets via <em>File → Import</em> for instant access.
              </div>
              <button className="btn btn-secondary" onClick={doCSV}>Download CSV</button>
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  );
}