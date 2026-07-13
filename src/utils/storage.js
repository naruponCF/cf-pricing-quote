const TEMPLATES_KEY = 'cf-quote-templates';
const LAST_QUOTE_KEY = 'cf-quote-last';

export function loadTemplates() {
  try { return JSON.parse(localStorage.getItem(TEMPLATES_KEY) || '[]'); }
  catch { return []; }
}

export function saveTemplates(templates) {
  localStorage.setItem(TEMPLATES_KEY, JSON.stringify(templates));
}

export function saveLastQuote(state) {
  localStorage.setItem(LAST_QUOTE_KEY, JSON.stringify(state));
}

export function loadLastQuote() {
  try { return JSON.parse(localStorage.getItem(LAST_QUOTE_KEY)); }
  catch { return null; }
}

export function createTemplate(name, quote, config, items) {
  return {
    id: Date.now().toString(),
    name,
    createdAt: new Date().toISOString(),
    quote: { ...quote, name },
    config: { ...config },
    items: items.map(it => ({
      id: it.id, skuId: it.sku?.id, customName: it.customName,
      qty: it.qty, customListPrice: it.customListPrice,
      hasExcess: it.hasExcess, excessQty: it.excessQty,
      excessListPrice: it.excessListPrice,
    })),
  };
}

export function generateId() {
  return Math.random().toString(36).slice(2, 10);
}
