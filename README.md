# Cloudflare Pricing Quote Generator

A React/Vite web app for building Cloudflare enterprise pricing quotes with channel pricing support.

## Features

- **SKU catalog** — 35+ Cloudflare products across all categories
- **Template management** — Save and load quote templates
- **Channel pricing** — Direct / Via Reseller / Via Distributor + Reseller (default)
- **CIO discount** — Cloudflare Incentive Offering (deal-level discount)
- **PIO tiers** — Standard / Registered / Premier / Elite partner discounts
- **Excess pricing** — Per-SKU committed + overage pricing
- **Reseller uplift** — Configurable uplift % on top of contracted price
- **Multi-currency** — USD, SGD, THB, IDR, MYR, PHP, VND, AUD, JPY, EUR
- **Export** — Excel (.xlsx, 3 sheets) and CSV for Google Sheets

## Pricing model

```
List Price × Qty = Total List
Total List × (1 - CIO%) = End Customer Price
End Customer Price × (1 - PIO Reseller%) = Reseller Buy Price
Reseller Buy Price × (1 - Distributor%) = Distributor Buy Price
End Customer Price × (1 + Uplift%) = Final Invoice
```

## Setup

```bash
npm install
npm run dev        # dev server at http://localhost:5173
npm run build      # production build → dist/
```

## Project structure

```
src/
  data/
    skuCatalog.js       # Cloudflare SKU catalog (add/edit products here)
    channelConfig.js    # CIO tiers, PIO tiers, currencies
  utils/
    pricing.js          # Core pricing calculations
    exportUtils.js      # Excel + CSV export (SheetJS)
    storage.js          # localStorage helpers
  components/
    QuoteConfig.jsx     # Sidebar: channel / CIO / PIO / uplift settings
    LineItemsTable.jsx  # Main pricing table with inline editing
    SKUPickerModal.jsx  # SKU browser modal
    TemplatesModal.jsx  # Template save/load
    SummaryPanel.jsx    # Quote totals sidebar
    ExportModal.jsx     # Export to Excel / CSV
  App.jsx               # Main state orchestrator
  main.jsx              # Entry point
  index.css             # Cloudflare-branded styles
```

## Customising SKUs

Edit `src/data/skuCatalog.js` to add or modify products:

```js
{ id: 'CF-MY-SKU', name: 'My Product', category: 'Zero Trust',
  description: 'Description', unit: 'seat/yr', listPrice: 100 }
```

## Customising channel discounts

Edit `src/data/channelConfig.js` to adjust PIO tiers:

```js
{ id: 'premier', name: 'Premier Partner', resellerPct: 25, distributorPct: 10, ... }
```
