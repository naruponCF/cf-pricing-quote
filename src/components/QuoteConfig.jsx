import React from 'react';
import { CIO_TIERS, PIO_TIERS, CHANNEL_MODES, CURRENCIES } from '../data/channelConfig.js';

export default function QuoteConfig({ config, onChange }) {
  const set = (key, val) => onChange({ ...config, [key]: val });
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div>
        <div className="section-label">Channel</div>
        <div className="field">
          <label>Channel mode</label>
          <select value={config.channelMode} onChange={e => set('channelMode', e.target.value)}>
            {CHANNEL_MODES.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>
      </div>
      <div>
        <div className="section-label">Discounts</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div className="field">
            <label>CIO discount <span className="badge badge-cio">CIO</span></label>
            <div className="input-with-unit">
              <select value={config.cioDiscount} onChange={e => set('cioDiscount', parseFloat(e.target.value))}>
                {CIO_TIERS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
              </select>
            </div>
          </div>
          {config.channelMode !== 'direct' && (
            <div className="field">
              <label>PIO tier <span className="badge badge-pio">PIO</span></label>
              <select value={config.pioTierId} onChange={e => set('pioTierId', e.target.value)}>
                {PIO_TIERS.map(t => <option key={t.id} value={t.id}>{t.description}</option>)}
              </select>
            </div>
          )}
          {config.channelMode !== 'direct' && (
            <div className="field">
              <label>Reseller uplift %</label>
              <div className="input-with-unit">
                <input type="number" min="0" max="100" step="0.5"
                  value={config.resellerUpliftPct}
                  onChange={e => set('resellerUpliftPct', parseFloat(e.target.value) || 0)} />
                <span className="unit">%</span>
              </div>
            </div>
          )}
        </div>
      </div>
      <div>
        <div className="section-label">Custom overrides</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {config.channelMode === 'distributor-reseller' && (
            <div className="field">
              <label>Distributor extra margin %</label>
              <div className="input-with-unit">
                <input type="number" min="0" max="50" step="0.5"
                  value={config.customDistributorPct ?? ''}
                  placeholder="Use PIO default"
                  onChange={e => set('customDistributorPct', e.target.value === '' ? null : parseFloat(e.target.value))} />
                <span className="unit">%</span>
              </div>
            </div>
          )}
          {config.channelMode !== 'direct' && (
            <div className="field">
              <label>Reseller PIO override %</label>
              <div className="input-with-unit">
                <input type="number" min="0" max="80" step="0.5"
                  value={config.customResellerPct ?? ''}
                  placeholder="Use PIO default"
                  onChange={e => set('customResellerPct', e.target.value === '' ? null : parseFloat(e.target.value))} />
                <span className="unit">%</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}