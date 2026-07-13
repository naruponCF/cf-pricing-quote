// CIO = Cloudflare Incentive Offering
// Additional deal-level discount approved by CF deal desk
export const CIO_TIERS = [
  { value: 0,  label: 'None (0%)' },
  { value: 5,  label: '5%' },
  { value: 10, label: '10%' },
  { value: 15, label: '15%' },
  { value: 20, label: '20%' },
  { value: 25, label: '25%' },
  { value: 30, label: '30%' },
  { value: 35, label: '35%' },
  { value: 40, label: '40%' },
  { value: 45, label: '45%' },
  { value: 50, label: '50%' },
];

// PIO = Partner Incentive Offering
// Standard discount the reseller/distributor receives off the contracted customer price
// resellerPct  → reseller's margin % off customer price
// distributorPct → distributor's additional margin % off reseller price
export const PIO_TIERS = [
  { id: 'standard',    name: 'Standard',          resellerPct: 15, distributorPct: 5,  description: 'Standard – 15% reseller / +5% distributor' },
  { id: 'registered',  name: 'Registered',         resellerPct: 20, distributorPct: 8,  description: 'Registered Partner – 20% / +8%' },
  { id: 'premier',     name: 'Premier Partner',    resellerPct: 25, distributorPct: 10, description: 'Premier Partner – 25% / +10%' },
  { id: 'elite',       name: 'Elite Partner',      resellerPct: 30, distributorPct: 12, description: 'Elite Partner – 30% / +12%' },
];

export const CHANNEL_MODES = [
  { id: 'direct',              name: 'Direct',                       description: 'Cloudflare → End Customer' },
  { id: 'reseller',            name: 'Via Reseller',                 description: 'Cloudflare → Reseller → End Customer' },
  { id: 'distributor-reseller', name: 'Via Distributor + Reseller',  description: 'Cloudflare → Distributor → Reseller → End Customer (Default)' },
];

export const CURRENCIES = [
  { code: 'USD', symbol: '$',   name: 'US Dollar',           rate: 1 },
  { code: 'SGD', symbol: 'S$',  name: 'Singapore Dollar',    rate: 1.35 },
  { code: 'THB', symbol: '฿',   name: 'Thai Baht',           rate: 36 },
  { code: 'IDR', symbol: 'Rp',  name: 'Indonesian Rupiah',   rate: 16000 },
  { code: 'MYR', symbol: 'RM',  name: 'Malaysian Ringgit',   rate: 4.7 },
  { code: 'PHP', symbol: '₱',   name: 'Philippine Peso',     rate: 58 },
  { code: 'VND', symbol: '₫',   name: 'Vietnamese Dong',     rate: 25000 },
  { code: 'AUD', symbol: 'A$',  name: 'Australian Dollar',   rate: 1.55 },
  { code: 'JPY', symbol: '¥',   name: 'Japanese Yen',        rate: 155 },
  { code: 'EUR', symbol: '€',   name: 'Euro',                rate: 0.92 },
];

export function getPioTier(id) {
  return PIO_TIERS.find(t => t.id === id) || PIO_TIERS[0];
}

export function getCurrency(code) {
  return CURRENCIES.find(c => c.code === code) || CURRENCIES[0];
}
