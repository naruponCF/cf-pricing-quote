export const CATEGORIES = [
  'Application Security & Performance',
  'Zero Trust',
  'Email Security',
  'Network Services',
  'Developer Platform',
  'Professional Services',
  'Support',
];

export const SKU_CATALOG = [
  // ── Application Security & Performance ──
  { id: 'CF-ENT-CORE', name: 'Enterprise Core', category: 'Application Security & Performance', description: 'WAF, CDN, DDoS Protection, SSL/TLS, Smart Routing', unit: 'domain/yr', listPrice: 5000 },
  { id: 'CF-ENT-CORE-ADV', name: 'Enterprise Core Advanced', category: 'Application Security & Performance', description: 'Enterprise Core + Advanced WAF Rulesets + Rate Limiting', unit: 'domain/yr', listPrice: 10000 },
  { id: 'CF-BOT-MGMT', name: 'Bot Management', category: 'Application Security & Performance', description: 'Advanced Bot Detection & Mitigation', unit: 'domain/yr', listPrice: 10000 },
  { id: 'CF-API-SHIELD', name: 'API Shield', category: 'Application Security & Performance', description: 'API Security, Schema Validation, mTLS', unit: 'domain/yr', listPrice: 8000 },
  { id: 'CF-PAGE-SHIELD', name: 'Page Shield', category: 'Application Security & Performance', description: 'Client-Side JavaScript Security', unit: 'domain/yr', listPrice: 5000 },
  { id: 'CF-LOAD-BAL', name: 'Load Balancing Enterprise', category: 'Application Security & Performance', description: 'Global, Regional & Local Load Balancing', unit: 'domain/yr', listPrice: 5000 },
  { id: 'CF-RATE-LIMIT', name: 'Advanced Rate Limiting', category: 'Application Security & Performance', description: 'Rule-based Rate Limiting & Abuse Prevention', unit: 'domain/yr', listPrice: 3000 },
  { id: 'CF-CACHE-ENT', name: 'Cache Reserve Enterprise', category: 'Application Security & Performance', description: 'Persistent Cache with R2-backed Storage', unit: 'domain/yr', listPrice: 5000 },

  // ── Zero Trust ──
  { id: 'CF-ZT-ACCESS', name: 'Zero Trust Access', category: 'Zero Trust', description: 'ZTNA – Identity-based Application Access', unit: 'seat/yr', listPrice: 120 },
  { id: 'CF-ZT-GATEWAY', name: 'Zero Trust Gateway', category: 'Zero Trust', description: 'SWG – DNS/HTTP Secure Web Gateway', unit: 'seat/yr', listPrice: 120 },
  { id: 'CF-ZT-CASB', name: 'CASB', category: 'Zero Trust', description: 'Cloud Access Security Broker – SaaS visibility', unit: 'seat/yr', listPrice: 60 },
  { id: 'CF-ZT-DLP', name: 'DLP', category: 'Zero Trust', description: 'Data Loss Prevention – inline & at-rest', unit: 'seat/yr', listPrice: 60 },
  { id: 'CF-ZT-RBI', name: 'Remote Browser Isolation', category: 'Zero Trust', description: 'Isolated Browser for Risky Browsing', unit: 'seat/yr', listPrice: 120 },
  { id: 'CF-ZT-SUITE', name: 'Zero Trust Suite', category: 'Zero Trust', description: 'Access + Gateway + CASB + DLP (bundled)', unit: 'seat/yr', listPrice: 300 },
  { id: 'CF-ZT-SUITE-ENT', name: 'Zero Trust Suite Enterprise', category: 'Zero Trust', description: 'Suite + RBI + Advanced DLP + AI Access', unit: 'seat/yr', listPrice: 420 },

  // ── Email Security ──
  { id: 'CF-CES', name: 'Email Security (CES)', category: 'Email Security', description: 'Cloud Email Security – Anti-Phishing, BEC Detection', unit: 'mailbox/yr', listPrice: 60 },
  { id: 'CF-CES-ENT', name: 'Email Security Enterprise', category: 'Email Security', description: 'CES + API Access + Retro-scan + SIEM integration', unit: 'mailbox/yr', listPrice: 90 },
  { id: 'CF-CES-RETRO', name: 'Email Security Retro Scan', category: 'Email Security', description: 'Retroactive Inbox Threat Scanning', unit: 'mailbox/yr', listPrice: 30 },

  // ── Network Services ──
  { id: 'CF-MAGIC-TRANSIT', name: 'Magic Transit', category: 'Network Services', description: 'Network-layer DDoS Protection & BGP Anycast Routing', unit: 'Gbps commit/yr', listPrice: 15000 },
  { id: 'CF-MAGIC-WAN', name: 'Magic WAN', category: 'Network Services', description: 'Cloud-native SD-WAN & MPLS Replacement', unit: 'site/yr', listPrice: 5000 },
  { id: 'CF-MAGIC-FW', name: 'Magic Firewall', category: 'Network Services', description: 'Cloud Firewall-as-a-Service (L3/L4)', unit: 'yr', listPrice: 50000 },
  { id: 'CF-MAGIC-FW-IDS', name: 'Magic Firewall IDS', category: 'Network Services', description: 'Intrusion Detection System add-on', unit: 'yr', listPrice: 25000 },
  { id: 'CF-CLOUDFLARE-ONE', name: 'Cloudflare One Enterprise', category: 'Network Services', description: 'SASE – ZT + Magic WAN + SD-WAN bundled', unit: 'seat/yr', listPrice: 480 },

  // ── Developer Platform ──
  { id: 'CF-WORKERS-ENT', name: 'Workers Enterprise', category: 'Developer Platform', description: 'Serverless Compute – 10M req/day base included', unit: 'yr', listPrice: 25000 },
  { id: 'CF-WORKERS-REQ', name: 'Workers Additional Requests', category: 'Developer Platform', description: 'Beyond base Workers allocation (per 10M req)', unit: '10M req/yr', listPrice: 300 },
  { id: 'CF-R2', name: 'R2 Storage Enterprise', category: 'Developer Platform', description: 'S3-compatible Object Storage – Zero Egress', unit: 'TB/yr', listPrice: 1500 },
  { id: 'CF-KV', name: 'KV Storage Enterprise', category: 'Developer Platform', description: 'Global Key-Value Store at Edge', unit: 'yr', listPrice: 5000 },
  { id: 'CF-D1', name: 'D1 Database Enterprise', category: 'Developer Platform', description: 'Serverless SQL Database at Edge', unit: 'yr', listPrice: 10000 },
  { id: 'CF-STREAM', name: 'Cloudflare Stream', category: 'Developer Platform', description: 'Video Encoding & Adaptive Delivery', unit: 'min/yr', listPrice: 0.05 },
  { id: 'CF-IMAGES', name: 'Cloudflare Images', category: 'Developer Platform', description: 'Image Optimization, Resizing & Delivery', unit: '100K images/yr', listPrice: 500 },

  // ── Professional Services ──
  { id: 'CF-PS-IMPL', name: 'Professional Services – Implementation', category: 'Professional Services', description: 'Onboarding, Migration & Configuration', unit: 'engagement', listPrice: 15000 },
  { id: 'CF-PS-TRAIN', name: 'Professional Services – Training', category: 'Professional Services', description: 'Technical Admin Training (per day)', unit: 'day', listPrice: 3000 },
  { id: 'CF-PS-ARCH', name: 'Professional Services – Architecture Review', category: 'Professional Services', description: 'Security Architecture & Design Review', unit: 'engagement', listPrice: 8000 },
  { id: 'CF-PS-MGMT', name: 'Professional Services – Project Management', category: 'Professional Services', description: 'Dedicated project management for deployment', unit: 'month', listPrice: 5000 },

  // ── Support ──
  { id: 'CF-CSM', name: 'Customer Success Manager', category: 'Support', description: 'Dedicated named CSM', unit: 'yr', listPrice: 20000 },
  { id: 'CF-TAM', name: 'Technical Account Manager', category: 'Support', description: 'Dedicated TAM – 40hr/month SLA', unit: 'yr', listPrice: 40000 },
  { id: 'CF-ENT-SUPPORT', name: 'Enterprise Support', category: 'Support', description: 'Priority 24/7 Support + Emergency Response', unit: 'yr', listPrice: 10000 },
];

export function getSkuById(id) {
  return SKU_CATALOG.find(s => s.id === id);
}
