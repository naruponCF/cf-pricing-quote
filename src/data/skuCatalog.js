// ───────────────────────────────────────────────────────────────────────────
// Cloudflare CPQv2 SKU Catalog
// Product names, SKU codes, and categories match the internal PRICE wiki.
// List prices are ESTIMATES — verify against the current price list before quoting.
// Source: wiki.cfdata.org/spaces/PRICE
//
// Data model:
//   parentId  → links a child SKU to its parent product (e.g. DNS Queries → Foundation DNS)
//   requires  → array of SKU IDs that must be on the quote for this SKU to be valid
//   alignsTo  → { metric: 'cdnRequests' | 'cdnDataTransfer', label: 'CDN Requests' }
//              When set, this SKU's qty auto-syncs to the matching CDN metric's qty.
//              Mirrors CPQ behaviour where WAF / DDoS / Argo volume align to CDN volume.
//   geoCode  → region code for geo-based SKUs (e.g. 'ASIA', 'NAMR'). Geo SKUs with
//              the same geoCode are aligned across products (CDN ↔ DDoS).
//   geoGroup → 'cdn' | 'ddos' — identifies which geo distribution group this belongs to.
//   defaultQty → default quantity when SKU is added to a quote (mirrors CPQ defaults).
//   skuType   → Container | Usage | Excess | Add-on | Bundle | Base | Metric | Geo
// ───────────────────────────────────────────────────────────────────────────

export const CATEGORIES = [
  'Core',
  'Application Security & Performance',
  'Cloudflare One (Zero Trust)',
  'Network Services',
  'Developer Platform',
  'Email Security',
  'Externa Bundles',
  'Support & Services',
];

export const SKU_CATALOG = [
  // ═══════════════════════════════════════════════════════════════════════════
  //  CORE
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'DOMPXN-DOMP-NOS-GLBL-MC00', name: 'Domains Primary', category: 'Core',
    description: 'Primary domain (zone) on the Cloudflare network — the foundation SKU for every enterprise contract. Includes CDN, DNS, SSL/TLS, and DDoS protection.',
    unit: 'domain/mo', listPrice: 250, skuType: 'Usage' },
  { id: 'DOMPXN-CONT-XXX-XXXX-MC00', name: 'Domains Primary Container', category: 'Core',
    description: 'Monthly Cap container for Domains Primary.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container', parentId: 'DOMPXN-DOMP-NOS-GLBL-MC00' },
  { id: 'DOMSXN-DOMS-NOS-GLBL-MC00', name: 'Domains Secondary', category: 'Core',
    description: 'Secondary domain (zone) — additional zones beyond the primary. Same features as Primary.',
    unit: 'domain/mo', listPrice: 100, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'DOMSXN-CONT-XXX-XXXX-MC00', name: 'Domains Secondary Container', category: 'Core',
    description: 'Monthly Cap container for Domains Secondary.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container', parentId: 'DOMSXN-DOMS-NOS-GLBL-MC00' },

  // CDN — parent product with child SKUs: Base Fee + Requests + Data Transfer (geo-based)
  // WAF, DDoS, Argo align their volume to CDN metrics (see alignsTo field on those SKUs)
  { id: 'CDNTXN-CONT-XXX-XXXX-AC00', name: 'CDN', category: 'Core',
    description: 'Cloudflare CDN — global content delivery network. Parent product — child SKUs (Base Fee, Requests, Data Transfer) included automatically. WAF, DDoS, and Argo volumes auto-align to CDN metrics.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'CDNTXN-BASE-XXX-GLBL-MC00', name: 'CDN — Base Fee', category: 'Core',
    description: 'CDN base fee (monthly cap). Flat monthly charge for CDN entitlement.',
    unit: 'base/mo', listPrice: 560, skuType: 'Base', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-REQS-MMX-GLBL-MC00', name: 'CDN — Requests', category: 'Core',
    description: 'CDN per MM Requests (monthly cap). This is the alignment metric for WAF and Argo.',
    unit: 'MM req/mo', listPrice: 0.10, skuType: 'Metric', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00',
    alignmentMetric: 'cdnRequests' },
  { id: 'CDNTXN-DTRF-TBX-GLBL-MC00', name: 'CDN — Data Transfer (Global)', category: 'Core',
    description: 'CDN per TB Data Transfer, Global (monthly cap). This is the alignment metric for DDoS Data Transfer. Geo-dependent pricing — see regional children for exact per-TB rates.',
    unit: 'TB/mo', listPrice: 15.73, skuType: 'Geo Container', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00',
    alignmentMetric: 'cdnDataTransfer' },
  // CDN Data Transfer — regional SKUs (geo-based pricing per PRICE wiki)
  { id: 'CDNTXN-DTRF-TBX-NAMR-MC00', name: 'CDN — Data Transfer (North America)', category: 'Core',
    description: 'CDN per TB Data Transfer, North America.', unit: 'TB/mo', listPrice: 15.73, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-EURP-MC00', name: 'CDN — Data Transfer (Europe)', category: 'Core',
    description: 'CDN per TB Data Transfer, Europe.', unit: 'TB/mo', listPrice: 15.73, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-ASIA-MC00', name: 'CDN — Data Transfer (Asia)', category: 'Core',
    description: 'CDN per TB Data Transfer, Asia.', unit: 'TB/mo', listPrice: 19.50, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-ANZL-MC00', name: 'CDN — Data Transfer (AUS/NZ)', category: 'Core',
    description: 'CDN per TB Data Transfer, Australia/New Zealand.', unit: 'TB/mo', listPrice: 26.17, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-INDA-MC00', name: 'CDN — Data Transfer (India)', category: 'Core',
    description: 'CDN per TB Data Transfer, India.', unit: 'TB/mo', listPrice: 19.50, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-LAMR-MC00', name: 'CDN — Data Transfer (South America)', category: 'Core',
    description: 'CDN per TB Data Transfer, South America.', unit: 'TB/mo', listPrice: 19.50, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-MEAF-MC00', name: 'CDN — Data Transfer (Middle East & Africa)', category: 'Core',
    description: 'CDN per TB Data Transfer, Middle East & Africa.', unit: 'TB/mo', listPrice: 19.50, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-KREA-MC00', name: 'CDN — Data Transfer (Korea)', category: 'Core',
    description: 'CDN per TB Data Transfer, Korea.', unit: 'TB/mo', listPrice: 26.17, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-TAWN-MC00', name: 'CDN — Data Transfer (Taiwan)', category: 'Core',
    description: 'CDN per TB Data Transfer, Taiwan.', unit: 'TB/mo', listPrice: 26.17, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-CHNA-MC00', name: 'CDN — Data Transfer (China)', category: 'Core',
    description: 'CDN per TB Data Transfer, China.', unit: 'TB/mo', listPrice: 19.50, skuType: 'Geo', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  // CDN Excess (overage beyond monthly cap)
  { id: 'CDNTXN-REQS-MMX-GLBL-ME00', name: 'CDN — Requests Excess', category: 'Core',
    description: 'CDN per MM Requests excess price (overage beyond monthly cap).',
    unit: 'MM req/mo', listPrice: 0.10, skuType: 'Excess', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },
  { id: 'CDNTXN-DTRF-TBX-GLBL-ME00', name: 'CDN — Data Transfer Excess', category: 'Core',
    description: 'CDN per TB Data Transfer excess price (overage beyond monthly cap, global).',
    unit: 'TB/mo', listPrice: 15.73, skuType: 'Excess', parentId: 'CDNTXN-CONT-XXX-XXXX-AC00' },

  // Foundation DNS — parent product with child SKUs for Queries + Records
  { id: 'FNDNXN-CONT-XXX-XXXX-AC00', name: 'Foundation DNS', category: 'Core',
    description: 'Authoritative DNS resolution with ultra-low latency. Parent product — child SKUs (DNS Queries, DNS Records) are included automatically. Replaces legacy DNS SKUs.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'FNDNXN-DNSQ-MMX-GLBL-MC00', name: 'Foundation DNS — DNS Queries', category: 'Core',
    description: 'DNS query resolution under Foundation DNS. Per MM DNS Queries.',
    unit: 'MM queries/mo', listPrice: 0.50, skuType: 'Usage', parentId: 'FNDNXN-CONT-XXX-XXXX-AC00' },
  { id: 'FNDNXN-DNSR-NOS-GLBL-MC00', name: 'Foundation DNS — DNS Records', category: 'Core',
    description: 'DNS records managed under Foundation DNS. Per record.',
    unit: 'record/mo', listPrice: 0.10, skuType: 'Usage', parentId: 'FNDNXN-CONT-XXX-XXXX-AC00' },

  { id: 'DNSF-XN-CONT-XXX-XXXX-MC00', name: 'DNS Firewall', category: 'Core',
    description: 'DNS Firewall — protects authoritative DNS servers from DDoS. Per MM queries.',
    unit: 'MM queries/mo', listPrice: 0.30, skuType: 'Usage' },

  { id: 'REGXN-DOMR-NOS-GLBL-MC00', name: 'Registrar (At-Cost)', category: 'Core',
    description: 'Domain registration at cost. Custom pricing — coordinate with Registrar product team.',
    unit: 'domain/yr', listPrice: 0, skuType: 'Add-on' },
  { id: 'REGXN-DOMP-NOS-GLBL-MC00', name: 'Domain Protection', category: 'Core',
    description: 'Advanced domain security features: registry lock, WHOIS privacy, DNSSEC.',
    unit: 'domain/yr', listPrice: 500, skuType: 'Add-on', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'CDPPXN-DOMP-NOS-GLBL-MC00', name: 'Custom Domain Protection', category: 'Core',
    description: 'Highest tier domain protection — custom rules, dedicated security review, 24/7 monitoring.',
    unit: 'domain/yr', listPrice: 1500, skuType: 'Add-on', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },

  { id: 'BYOIPXN-IPPF-NOS-GLBL-AC00', name: 'Bring-Your-Own-IP (BYOIP)', category: 'Core',
    description: 'Advertise your own IP ranges via Cloudflare BGP. Per IPv4 prefix.',
    unit: 'prefix/yr', listPrice: 5000, skuType: 'Add-on' },
  { id: 'CHNAXN-CONT-XXX-XXXX-AC00', name: 'China Network', category: 'Core',
    description: 'Cloudflare China Network — extends CDN and security into mainland China via JD Cloud partnership. Per domain.',
    unit: 'domain/mo', listPrice: 1000, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'GOVTXN-CONT-XXX-XXXX-AC00', name: 'Cloudflare for Government', category: 'Core',
    description: 'FedRAMP/ISMAP/IRAP compliance uplift. Percentage uplift on enterprise products.',
    unit: 'uplift%', listPrice: 0, skuType: 'Add-on' },

  // Advanced Certificates Manager — parent product with child certificate SKUs
  { id: 'ACMSXN-CONT-XXX-XXXX-MC00', name: 'Advanced Certificate Manager', category: 'Core',
    description: 'Advanced SSL/TLS certificate management — custom certs, wildcard, ECC, GeoTrust, DigiCert. Parent product — child SKUs included automatically.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container' },
  { id: 'ACMSXN-CUST-NOS-GLBL-MC00', name: 'ACM — Custom Certificate', category: 'Core',
    description: 'Custom SSL certificate upload and management. Per custom cert.',
    unit: 'cert/mo', listPrice: 10, skuType: 'Usage', parentId: 'ACMSXN-CONT-XXX-XXXX-MC00' },
  { id: 'ACMSXN-WILC-NOS-GLBL-MC00', name: 'ACM — Wildcard Certificate', category: 'Core',
    description: 'Wildcard SSL certificate provisioning. Per wildcard cert.',
    unit: 'cert/mo', listPrice: 10, skuType: 'Usage', parentId: 'ACMSXN-CONT-XXX-XXXX-MC00' },
  { id: 'ACMSXN-DEDC-NOS-GLBL-MC00', name: 'ACM — Dedicated Certificate', category: 'Core',
    description: 'Dedicated SSL certificate (not SNI-shared). Per dedicated cert.',
    unit: 'cert/mo', listPrice: 15, skuType: 'Usage', parentId: 'ACMSXN-CONT-XXX-XXXX-MC00' },

  // Certificates Management (legacy ACM)
  { id: 'CERTXN-CONT-XXX-XXXX-MC00', name: 'Certificates Management (Legacy)', category: 'Core',
    description: 'Legacy certificate management SKU. Renewal Only — migrate to Advanced Certificate Manager.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container' },

  // Keyless
  { id: 'KEYLXN-CONT-XXX-XXXX-AC00', name: 'Keyless SSL', category: 'Core',
    description: 'Private key never leaves customer infrastructure — Cloudflare proxies TLS without holding the key. Per domain.',
    unit: 'domain/mo', listPrice: 100, skuType: 'Add-on', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },

  // ═══════════════════════════════════════════════════════════════════════════
  //  APPLICATION SECURITY & PERFORMANCE
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'WAD-XN-CONT-XXX-XXXX-MC00', name: 'Web Attack Detection (WAF)', category: 'Application Security & Performance',
    description: 'Consolidated WAF SKU — includes OWASP ruleset, custom rules, rate limiting, payload inspection. Volume auto-aligns to CDN Requests.',
    unit: 'domain/mo', listPrice: 200, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'],
    alignsTo: { metric: 'cdnRequests', label: 'CDN Requests' } },
  { id: 'WAD-XN-CONT-XXX-XXXX-AC00', name: 'WAF Container', category: 'Application Security & Performance',
    description: 'Annual Cap container for WAF.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'WAD-XN-CONT-XXX-XXXX-MC00' },

  // Legacy WAF (Renewal Only)
  { id: 'WAF-XN-CONT-XXX-XXXX-MC00', name: 'WAF (Legacy — Renewal Only)', category: 'Application Security & Performance',
    description: 'Legacy WAF SKU. Renewal Only as of Feb 2026 — migrate to Web Attack Detection.',
    unit: 'domain/mo', listPrice: 200, skuType: 'Usage' },
  // Legacy Rate Limiting (Renewal Only)
  { id: 'RLIMXN-CONT-XXX-XXXX-MC00', name: 'Advanced Rate Limiting (Legacy — Renewal Only)', category: 'Application Security & Performance',
    description: 'Legacy rate limiting SKU. Renewal Only as of Feb 2026 — included in Web Attack Detection.',
    unit: 'domain/mo', listPrice: 50, skuType: 'Usage' },

  { id: 'WAFMSXN-SCAN-NOS-GLBL-MC00', name: 'WAF Malware Content Scanning', category: 'Application Security & Performance',
    description: 'Scans uploaded files for malware via WAF. Add-on to WAF/App Sec Core/Adv.',
    unit: 'domain/mo', listPrice: 50, skuType: 'Add-on', requires: ['WAD-XN-CONT-XXX-XXXX-MC00'] },

  { id: 'BOTMXN-CONT-XXX-XXXX-MC00', name: 'Bot Management', category: 'Application Security & Performance',
    description: 'Advanced bot detection & mitigation — ML-powered, configurable heuristics, Turnstile integration.',
    unit: 'domain/mo', listPrice: 800, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'BOTMXN-CONT-XXX-XXXX-AC00', name: 'Bot Management Container', category: 'Application Security & Performance',
    description: 'Annual Cap container for Bot Management.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'BOTMXN-CONT-XXX-XXXX-MC00' },

  // API Shield — parent with child SKUs
  { id: 'APISXN-CONT-XXX-XXXX-AC00', name: 'API Shield', category: 'Application Security & Performance',
    description: 'API security: schema validation, mTLS, JWT validation, API discovery. Parent product — child SKUs included automatically.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'APISXN-REQS-MMX-GLBL-MC00', name: 'API Shield — Requests', category: 'Application Security & Performance',
    description: 'API Shield per MM requests.',
    unit: 'MM req/mo', listPrice: 0.50, skuType: 'Usage', parentId: 'APISXN-CONT-XXX-XXXX-AC00' },
  { id: 'APISXN-SCVL-NOS-GLBL-MC00', name: 'API Shield — Schema Validation', category: 'Application Security & Performance',
    description: 'API schema validation (OpenAPI/Swagger). Per domain.',
    unit: 'domain/mo', listPrice: 50, skuType: 'Usage', parentId: 'APISXN-CONT-XXX-XXXX-AC00' },
  // Legacy API Schema Validation (standalone)
  { id: 'APSVXN-CONT-XXX-XXXX-MC00', name: 'API Schema Validation (Legacy)', category: 'Application Security & Performance',
    description: 'Legacy standalone API Schema Validation. Renewal Only — now included in API Shield.',
    unit: 'domain/mo', listPrice: 50, skuType: 'Usage' },

  // Page Shield — now Client-Side Security Advanced
  { id: 'PGSHXN-CONT-XXX-XXXX-AC00', name: 'Client-Side Security Advanced (Page Shield)', category: 'Application Security & Performance',
    description: 'Client-side JavaScript security — monitors and blocks malicious scripts in the browser. Renamed from Page Shield.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'PGSHXN-REQS-MMX-GLBL-MC00', name: 'Page Shield — Requests', category: 'Application Security & Performance',
    description: 'Page Shield per MM requests.',
    unit: 'MM req/mo', listPrice: 0.30, skuType: 'Usage', parentId: 'PGSHXN-CONT-XXX-XXXX-AC00' },

  { id: 'CSRVXN-CONT-XXX-XXXX-AC00', name: 'Cache Reserve', category: 'Application Security & Performance',
    description: 'Persistent edge cache backed by R2 storage — extends TTL and improves cache hit ratio.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'CSRVXN-STOR-TBM-GLBL-MC00', name: 'Cache Reserve — Storage', category: 'Application Security & Performance',
    description: 'Cache Reserve per TB-month storage.',
    unit: 'TB-month/mo', listPrice: 5000, skuType: 'Usage', parentId: 'CSRVXN-CONT-XXX-XXXX-AC00' },

  { id: 'SSLSXN-CONT-XXX-XXXX-AC00', name: 'SSL for SaaS', category: 'Application Security & Performance',
    description: 'Managed SSL certificates for SaaS providers — custom hostnames, automatic cert provisioning.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'SSLSXN-CERT-NOS-GLBL-MC00', name: 'SSL for SaaS — Custom Hostname', category: 'Application Security & Performance',
    description: 'Per custom hostname cert managed under SSL for SaaS.',
    unit: 'cert/mo', listPrice: 10, skuType: 'Usage', parentId: 'SSLSXN-CONT-XXX-XXXX-AC00' },

  { id: 'LGEXXN-CONT-XXX-XXXX-MC00', name: 'Log Explorer', category: 'Application Security & Performance',
    description: 'Searchable log storage with SQL-like query interface. Add-on to Logpush. Per GB ingested.',
    unit: 'GB/mo', listPrice: 5, skuType: 'Add-on' },

  { id: 'SSARXN-CONT-XXX-XXXX-MC00', name: 'Smart Shield Argo (formerly Argo Smart Routing)', category: 'Application Security & Performance',
    description: 'Tiered smart routing — optimizes routes across Cloudflare backbone for lower latency. Volume auto-aligns to CDN Requests.',
    unit: 'domain/mo', listPrice: 200, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'],
    alignsTo: { metric: 'cdnRequests', label: 'CDN Requests' } },
  { id: 'SSADXN-CONT-XXX-XXXX-MC00', name: 'Smart Shield Advanced', category: 'Application Security & Performance',
    description: 'Intermediate caching layer between edge and origin — reduces origin load. Available in CPQv2 only.',
    unit: 'domain/mo', listPrice: 300, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },

  // Load Balancing [new] — parent with child components
  { id: 'LBALXN-CONT-XXX-XXXX-AC00', name: 'Load Balancing (New)', category: 'Application Security & Performance',
    description: 'Component-based load balancing: DNS queries, origins, pools, and health checks. Parent product — child SKUs included automatically.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'LBALXN-DNSQ-MMX-GLBL-MC00', name: 'Load Balancing — DNS Queries', category: 'Application Security & Performance',
    description: 'Load Balancing per MM DNS queries.',
    unit: 'MM queries/mo', listPrice: 0.50, skuType: 'Usage', parentId: 'LBALXN-CONT-XXX-XXXX-AC00' },
  { id: 'LBALXN-ORGN-NOS-GLBL-MC00', name: 'Load Balancing — Origins', category: 'Application Security & Performance',
    description: 'Load Balancing per origin server.',
    unit: 'origin/mo', listPrice: 5, skuType: 'Usage', parentId: 'LBALXN-CONT-XXX-XXXX-AC00' },
  { id: 'LBALXN-POOL-NOS-GLBL-MC00', name: 'Load Balancing — Pools', category: 'Application Security & Performance',
    description: 'Load Balancing per origin pool.',
    unit: 'pool/mo', listPrice: 10, skuType: 'Usage', parentId: 'LBALXN-CONT-XXX-XXXX-AC00' },

  { id: 'WTRMXN-ROOM-NOS-GLBL-MC00', name: 'Waiting Room', category: 'Application Security & Performance',
    description: 'Virtual queueing to protect origin from traffic spikes. 1 included with Business plan; Enterprise per room.',
    unit: 'room/mo', listPrice: 250, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },

  // Advanced DDoS — parent with child SKUs: Base Fee + Data Transfer (geo-based)
  // DDoS Data Transfer volume auto-aligns to CDN Data Transfer (per PRICE wiki)
  { id: 'DDOSXN-CONT-XXX-XXXX-AC00', name: 'Advanced DDoS', category: 'Application Security & Performance',
    description: 'Advanced DDoS protection — L7 DDoS attack mitigation with custom rules and realtime analytics. Parent product — child SKUs (Base Fee + Data Transfer) included automatically. Data Transfer volume auto-aligns to CDN Data Transfer. Requires CDN, Core, or Data Transfer on the same contract.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container',
    requiresAnyOf: ['CDNTXN-CONT-XXX-XXXX-AC00', 'DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'DDOSXN-BASE-XXX-GLBL-MC00', name: 'Advanced DDoS — Base Fee', category: 'Application Security & Performance',
    description: 'Advanced DDoS base fee (monthly cap). Flat monthly charge.',
    unit: 'base/mo', listPrice: 1400, skuType: 'Base', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-GLBL-MC00', name: 'Advanced DDoS — Data Transfer (Global)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB Data Transfer (monthly cap). Volume auto-aligns to CDN Data Transfer.',
    unit: 'TB/mo', listPrice: 7.00, skuType: 'Geo Container', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00',
    alignsTo: { metric: 'cdnDataTransfer', label: 'CDN Data Transfer' } },
  // DDoS Data Transfer — regional SKUs
  { id: 'DDOSXN-DTRF-TBX-NAMR-MC00', name: 'Advanced DDoS — Data Transfer (North America)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, North America.', unit: 'TB/mo', listPrice: 7.00, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-EURP-MC00', name: 'Advanced DDoS — Data Transfer (Europe)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, Europe.', unit: 'TB/mo', listPrice: 7.00, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-ASIA-MC00', name: 'Advanced DDoS — Data Transfer (Asia)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, Asia.', unit: 'TB/mo', listPrice: 9.80, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-ANZL-MC00', name: 'Advanced DDoS — Data Transfer (AUS/NZ)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, AUS/NZ.', unit: 'TB/mo', listPrice: 9.80, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-INDA-MC00', name: 'Advanced DDoS — Data Transfer (India)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, India.', unit: 'TB/mo', listPrice: 9.80, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-LAMR-MC00', name: 'Advanced DDoS — Data Transfer (South America)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, South America.', unit: 'TB/mo', listPrice: 9.80, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-MEAF-MC00', name: 'Advanced DDoS — Data Transfer (Middle East & Africa)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, Middle East & Africa.', unit: 'TB/mo', listPrice: 9.80, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-KREA-MC00', name: 'Advanced DDoS — Data Transfer (Korea)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, Korea.', unit: 'TB/mo', listPrice: 12.25, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-TAWN-MC00', name: 'Advanced DDoS — Data Transfer (Taiwan)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, Taiwan.', unit: 'TB/mo', listPrice: 12.25, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  { id: 'DDOSXN-DTRF-TBX-CHNA-MC00', name: 'Advanced DDoS — Data Transfer (China)', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB, China.', unit: 'TB/mo', listPrice: 9.80, skuType: 'Geo', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },
  // DDoS Excess
  { id: 'DDOSXN-DTRF-TBX-GLBL-ME00', name: 'Advanced DDoS — Data Transfer Excess', category: 'Application Security & Performance',
    description: 'Advanced DDoS per TB Data Transfer excess (overage beyond monthly cap).',
    unit: 'TB/mo', listPrice: 7.00, skuType: 'Excess', parentId: 'DDOSXN-CONT-XXX-XXXX-AC00' },

  // Legacy Advanced DDoS (standalone, renewal only)
  { id: 'DDOSXN-CONT-XXX-XXXX-MC00-LEGACY', name: 'Advanced DDoS (Legacy — Standalone)', category: 'Application Security & Performance',
    description: 'Legacy standalone Advanced DDoS SKU. Renewal Only — migrate to parented DDoS with Data Transfer.',
    unit: 'domain/mo', listPrice: 100, skuType: 'Usage' },

  { id: 'DLOCXN-CONT-XXX-XXXX-MC00', name: 'Data Localization Suite', category: 'Application Security & Performance',
    description: 'Regional Services — data stays in designated geographies. Replaces Regional Services. Per domain.',
    unit: 'domain/mo', listPrice: 100, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },

  { id: 'AISAXN-CONT-XXX-XXXX-MC00', name: 'AI Security for Apps', category: 'Application Security & Performance',
    description: 'BETA — Security for AI applications: prompt injection detection, model firewall, AI traffic visibility.',
    unit: 'domain/mo', listPrice: 200, skuType: 'Add-on' },

  // ═══════════════════════════════════════════════════════════════════════════
  //  CLOUDFLARE ONE (ZERO TRUST)
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'ZTE-XN-CONT-XXX-XXXX-AC00', name: 'Zero Trust Enterprise (Bundle)', category: 'Cloudflare One (Zero Trust)',
    description: 'Bundle SKU — Access + Gateway + CASB + DLP + RBI. Enterprise bundle. Per seat.',
    unit: 'seat/mo', listPrice: 25, skuType: 'Bundle' },

  { id: 'ACCSXN-SEAT-NOS-GLBL-MC00', name: 'Access (ZTNA)', category: 'Cloudflare One (Zero Trust)',
    description: 'Zero Trust Network Access — identity-based access to internal apps. Per seat.',
    unit: 'seat/mo', listPrice: 7, skuType: 'Usage' },
  { id: 'ACCSXN-CONT-XXX-XXXX-AC00', name: 'Access Container', category: 'Cloudflare One (Zero Trust)',
    description: 'Annual Cap container for Access.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'ACCSXN-SEAT-NOS-GLBL-MC00' },

  { id: 'GTWYXN-SEAT-NOS-GLBL-MC00', name: 'Gateway (SWG)', category: 'Cloudflare One (Zero Trust)',
    description: 'Secure Web Gateway — DNS/HTTP filtering, malware blocking, content policies. Per seat.',
    unit: 'seat/mo', listPrice: 7, skuType: 'Usage' },
  { id: 'GTWYXN-CONT-XXX-XXXX-AC00', name: 'Gateway Container', category: 'Cloudflare One (Zero Trust)',
    description: 'Annual Cap container for Gateway.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'GTWYXN-SEAT-NOS-GLBL-MC00' },
  { id: 'GTDSXN-SEAT-NOS-GLBL-MC00', name: 'Gateway DNS Only (By Seat)', category: 'Cloudflare One (Zero Trust)',
    description: 'Gateway DNS filtering only — per seat billing instead of full SWG.',
    unit: 'seat/mo', listPrice: 3, skuType: 'Usage' },
  { id: 'GTDVXN-REQS-MMX-GLBL-MC00', name: 'Gateway DNS Only (By Query)', category: 'Cloudflare One (Zero Trust)',
    description: 'Gateway DNS filtering billed per query. Per MM DNS queries.',
    unit: 'MM queries/mo', listPrice: 0.20, skuType: 'Usage' },
  { id: 'GTRIXN-IPDV-NOS-GLBL-MC00', name: 'Gateway DNS Resolver IPv4', category: 'Cloudflare One (Zero Trust)',
    description: 'Dedicated IPv4 resolver IP for Gateway DNS. Per IP.',
    unit: 'IP/mo', listPrice: 1500, skuType: 'Usage' },
  { id: 'GTEGXN-IPDV-NOS-GLBL-MC00', name: 'Gateway Dedicated Egress IPs', category: 'Cloudflare One (Zero Trust)',
    description: 'Dedicated egress IPs for Gateway. Per IP.',
    unit: 'IP/mo', listPrice: 1500, skuType: 'Usage' },

  { id: 'CASBXN-SEAT-NOS-GLBL-MC00', name: 'CASB (Multimode)', category: 'Cloudflare One (Zero Trust)',
    description: 'Cloud Access Security Broker — SaaS visibility, shadow IT discovery, DLP integration. Per seat.',
    unit: 'seat/mo', listPrice: 5, skuType: 'Usage' },
  { id: 'CASBXN-CONT-XXX-XXXX-AC00', name: 'CASB Container', category: 'Cloudflare One (Zero Trust)',
    description: 'Annual Cap container for CASB.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'CASBXN-SEAT-NOS-GLBL-MC00' },

  { id: 'DLP-XN-SEAT-NOS-GLBL-MC00', name: 'Data Loss Prevention (DLP)', category: 'Cloudflare One (Zero Trust)',
    description: 'Inline traffic inspection for sensitive data — PII, PCI, custom patterns. Per seat.',
    unit: 'seat/mo', listPrice: 5, skuType: 'Usage' },
  { id: 'DLP-XN-CONT-XXX-XXXX-AC00', name: 'DLP Container', category: 'Cloudflare One (Zero Trust)',
    description: 'Annual Cap container for DLP.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'DLP-XN-SEAT-NOS-GLBL-MC00' },

  { id: 'RBIXN-SEAT-NOS-GLBL-MC00', name: 'Remote Browser Isolation (RBI)', category: 'Cloudflare One (Zero Trust)',
    description: 'Advanced/Remote Browser Isolation — runs browser in cloud, streams pixels to user. Per seat.',
    unit: 'seat/mo', listPrice: 10, skuType: 'Usage' },
  { id: 'RBIXN-CONT-XXX-XXXX-AC00', name: 'RBI Container', category: 'Cloudflare One (Zero Trust)',
    description: 'Annual Cap container for RBI.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'RBIXN-SEAT-NOS-GLBL-MC00' },

  // Cloudflare WAN — parent with child components
  { id: 'CWANXN-CONT-XXX-XXXX-AC00', name: 'Cloudflare WAN (formerly Magic WAN)', category: 'Cloudflare One (Zero Trust)',
    description: 'Cloud-native SD-WAN — Anycast GRE/IPsec tunnels, Cloudflare One Appliance. Parent product — child SKUs included automatically.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'CWANXN-SITE-NOS-GLBL-MC00', name: 'Cloudflare WAN — Site', category: 'Cloudflare One (Zero Trust)',
    description: 'Per site connected to Cloudflare WAN.',
    unit: 'site/mo', listPrice: 500, skuType: 'Usage', parentId: 'CWANXN-CONT-XXX-XXXX-AC00' },
  { id: 'CWANXN-MBP-GLBL-MC00', name: 'Cloudflare WAN — Bandwidth', category: 'Cloudflare One (Zero Trust)',
    description: 'Per Mbps committed bandwidth for Cloudflare WAN.',
    unit: 'Mbps/mo', listPrice: 20, skuType: 'Usage', parentId: 'CWANXN-CONT-XXX-XXXX-AC00' },

  { id: 'MTLSXN-SEAT-NOS-GLBL-MC00', name: 'mTLS Device Authentication', category: 'Cloudflare One (Zero Trust)',
    description: 'Mutual TLS device authentication for Zero Trust Access. Per seat.',
    unit: 'seat/mo', listPrice: 2, skuType: 'Usage', requires: ['ACCSXN-SEAT-NOS-GLBL-MC00'] },
  { id: 'MTLSXN-CERT-NOS-GLBL-MC00', name: 'mTLS Service Authentication', category: 'Cloudflare One (Zero Trust)',
    description: 'mTLS for service-to-service authentication (API Shield add-on). Per certificate.',
    unit: 'cert/mo', listPrice: 5, skuType: 'Add-on' },

  { id: 'CNIXN-CONN-NOS-GLBL-AC00', name: 'Cloudflare Network Interconnect (CNI)', category: 'Cloudflare One (Zero Trust)',
    description: 'Direct network interconnect to Cloudflare via physical or virtual cross-connect. Per connection.',
    unit: 'connection/yr', listPrice: 10000, skuType: 'Add-on' },

  // ═══════════════════════════════════════════════════════════════════════════
  //  NETWORK SERVICES
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'MTRAXN-CONT-XXX-XXXX-AC00', name: 'Magic Transit', category: 'Network Services',
    description: 'Network-layer DDoS protection via BGP Anycast. Parent product — child SKUs for bandwidth + IPs.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'MTRAXN-MBP-GLBL-MC00', name: 'Magic Transit — Bandwidth', category: 'Network Services',
    description: 'Magic Transit per Mbps committed bandwidth (P95). Geo-based pricing.',
    unit: 'Mbps/mo', listPrice: 50, skuType: 'Usage', parentId: 'MTRAXN-CONT-XXX-XXXX-AC00' },
  { id: 'MTIPXN-IPPF-NOS-GLBL-MC00', name: 'IPs for Magic Transit', category: 'Network Services',
    description: 'Cloudflare-owned IPv4 addresses leased for Magic Transit. Per IP.',
    unit: 'IP/mo', listPrice: 100, skuType: 'Usage', parentId: 'MTRAXN-CONT-XXX-XXXX-AC00' },

  // Magic Transit Egress — add-on to Magic Transit
  { id: 'MTEGXN-MBP-GLBL-MC00', name: 'Magic Transit Egress — Bandwidth', category: 'Network Services',
    description: 'Egress bandwidth for Magic Transit — outbound traffic via Cloudflare. Per Mbps. Requires Magic Transit.',
    unit: 'Mbps/mo', listPrice: 30, skuType: 'Usage', requires: ['MTRAXN-CONT-XXX-XXXX-AC00'] },
  { id: 'MTEGXN-RTRS-NOS-GLBL-MC00', name: 'Magic Transit Egress — Routers', category: 'Network Services',
    description: 'Router instances for Magic Transit Egress. Per router.',
    unit: 'router/mo', listPrice: 200, skuType: 'Usage', requires: ['MTRAXN-CONT-XXX-XXXX-AC00'] },

  // Magic Network Monitoring (EOL)
  { id: 'MNM-XN-CONT-XXX-XXXX-AC00', name: 'Magic Network Monitoring (EOL)', category: 'Network Services',
    description: 'Formerly Flow-Based Monitoring. EOL — moved to GSA price list only.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },

  { id: 'MFATXN-CONT-XXX-XXXX-AC00', name: 'Cloudflare Network Firewall Advanced (Magic Firewall)', category: 'Network Services',
    description: 'Cloud firewall-as-a-service (L3/L4). Shares Mbps allocation with Magic Transit/WAN. Parent product.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'MFATXN-MBP-GLBL-MC00', name: 'Magic Firewall — Bandwidth', category: 'Network Services',
    description: 'Magic Firewall per Mbps. Shares allocation with Magic Transit/WAN.',
    unit: 'Mbps/mo', listPrice: 20, skuType: 'Usage', parentId: 'MFATXN-CONT-XXX-XXXX-AC00' },

  // Spectrum — parent with child components
  { id: 'SPECXN-CONT-XXX-XXXX-AC00', name: 'Spectrum', category: 'Network Services',
    description: 'TCP/UDP proxy with DDoS protection. Parent product — child SKUs for data transfer + connections. Requires Domains Primary.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },
  { id: 'SPECXN-DTRF-TBM-GLBL-MC00', name: 'Spectrum — Data Transfer', category: 'Network Services',
    description: 'Spectrum per TB data transfer (geo-dependent).',
    unit: 'TB/mo', listPrice: 1000, skuType: 'Usage', parentId: 'SPECXN-CONT-XXX-XXXX-AC00' },
  { id: 'SPECXN-CONN-NOS-GLBL-AC00', name: 'Spectrum — Concurrent Connections', category: 'Network Services',
    description: 'Concurrent connections for Spectrum. Per connection (first 1,000 included).',
    unit: 'connection/mo', listPrice: 0.30, skuType: 'Usage', parentId: 'SPECXN-CONT-XXX-XXXX-AC00' },
  { id: 'IPSPXN-IPST-NOS-GLBL-AC00', name: 'Static IPs for Spectrum', category: 'Network Services',
    description: 'Dedicated static IPv4 addresses for Spectrum. Per IP. No base fee.',
    unit: 'IP/yr', listPrice: 1500, skuType: 'Add-on', requires: ['SPECXN-CONT-XXX-XXXX-AC00'] },

  // ═══════════════════════════════════════════════════════════════════════════
  //  DEVELOPER PLATFORM
  // ═══════════════════════════════════════════════════════════════════════════
  // Workers — parent with child components (Requests + CPU Time)
  { id: 'WRK-XN-CONT-XXX-XXXX-AC00', name: 'Workers', category: 'Developer Platform',
    description: 'Serverless compute at the edge. Parent product — child SKUs for Requests + CPU Time included automatically.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'WRK-XN-REQS-MMX-GLBL-MC00', name: 'Workers — Requests', category: 'Developer Platform',
    description: 'Workers per MM requests.',
    unit: 'MM req/mo', listPrice: 0.30, skuType: 'Usage', parentId: 'WRK-XN-CONT-XXX-XXXX-AC00' },
  { id: 'WRK-XN-CPUT-MSX-GLBL-MC00', name: 'Workers — CPU Time', category: 'Developer Platform',
    description: 'Workers CPU time per request. Per MM CPU-milliseconds.',
    unit: 'MM CPU-ms/mo', listPrice: 0.02, skuType: 'Usage', parentId: 'WRK-XN-CONT-XXX-XXXX-AC00' },

  // Workers for Platforms
  { id: 'WRKPXN-CONT-XXX-XXXX-AC00', name: 'Workers for Platforms', category: 'Developer Platform',
    description: 'Workers for multi-tenant SaaS — dispatch routing, custom domains per tenant. Parent product.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'WRKPXN-REQS-MMX-GLBL-MC00', name: 'Workers for Platforms — Requests', category: 'Developer Platform',
    description: 'Workers for Platforms per MM requests.',
    unit: 'MM req/mo', listPrice: 0.30, skuType: 'Usage', parentId: 'WRKPXN-CONT-XXX-XXXX-AC00' },
  { id: 'WRKPXN-TRNS-NOS-GLBL-MC00', name: 'Workers for Platforms — Threads', category: 'Developer Platform',
    description: 'Per tenant thread (dispatch worker). Per thread.',
    unit: 'thread/mo', listPrice: 0.10, skuType: 'Usage', parentId: 'WRKPXN-CONT-XXX-XXXX-AC00' },

  // Workers KV
  { id: 'WRKVXN-CONT-XXX-XXXX-AC00', name: 'Workers KV', category: 'Developer Platform',
    description: 'Global key-value store at the edge. Parent product — child SKUs for storage + reads/writes.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'WRKVXN-GBST-TBM-GLBL-MC00', name: 'Workers KV — Storage', category: 'Developer Platform',
    description: 'Workers KV per GB stored.',
    unit: 'GB/mo', listPrice: 50, skuType: 'Usage', parentId: 'WRKVXN-CONT-XXX-XXXX-AC00' },
  { id: 'WRKVXN-RWLD-MMX-GLBL-ME00', name: 'Workers KV — Reads', category: 'Developer Platform',
    description: 'Workers KV per MM reads.',
    unit: 'MM reads/mo', listPrice: 0.50, skuType: 'Usage', parentId: 'WRKVXN-CONT-XXX-XXXX-AC00' },
  { id: 'WRKVXN-WRIT-MMX-GLBL-ME00', name: 'Workers KV — Writes', category: 'Developer Platform',
    description: 'Workers KV per MM writes.',
    unit: 'MM writes/mo', listPrice: 5, skuType: 'Usage', parentId: 'WRKVXN-CONT-XXX-XXXX-AC00' },

  // Workers Logpush
  { id: 'WLPBXN-CONT-XXX-XXXX-AC00', name: 'Workers Logpush', category: 'Developer Platform',
    description: 'Push Workers logs to external destinations. Per MM requests.',
    unit: 'MM req/mo', listPrice: 0.05, skuType: 'Usage' },

  // Workers AI
  { id: 'WRAIXN-CONT-XXX-XXXX-AC00', name: 'Workers AI', category: 'Developer Platform',
    description: 'Run AI models on Cloudflare Workers. Per neuron (compute unit). EA.',
    unit: 'neuron/mo', listPrice: 0.01, skuType: 'Usage' },

  // Workers Observability
  { id: 'WROBXN-CONT-XXX-XXXX-AC00', name: 'Workers Observability', category: 'Developer Platform',
    description: 'Automatic traces, logs, and metrics from Workers. EA. Per GB ingested.',
    unit: 'GB/mo', listPrice: 5, skuType: 'Add-on' },

  // Workers CI/CD (Workers Builds)
  { id: 'WRCIXN-CONT-XXX-XXXX-AC00', name: 'Workers CI/CD (Workers Builds)', category: 'Developer Platform',
    description: 'Build and deploy Workers from git. Per build minute. EA.',
    unit: 'build-min/mo', listPrice: 0.05, skuType: 'Add-on' },

  // Workers Analytics Engine
  { id: 'WAENXN-CONT-XXX-XXXX-AC00', name: 'Workers Analytics Engine', category: 'Developer Platform',
    description: 'Time-series analytics from Workers. Per MM data points written + per MM read queries. EA.',
    unit: 'MM pts/mo', listPrice: 0.10, skuType: 'Usage' },

  // Dynamic Workers
  { id: 'WRKDXN-CONT-XXX-XXXX-AC00', name: 'Dynamic Workers', category: 'Developer Platform',
    description: 'Dynamically dispatch Workers at runtime. Per MM dispatch requests.',
    unit: 'MM dispatch/mo', listPrice: 0.50, skuType: 'Usage' },

  // R2 Storage
  { id: 'R2-XN-CONT-XXX-XXXX-AC00', name: 'R2 Storage', category: 'Developer Platform',
    description: 'S3-compatible object storage with zero egress fees. Parent product — child SKUs for storage + operations.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'R2-XN-STOR-TBM-GLBL-MC00', name: 'R2 Storage — Storage', category: 'Developer Platform',
    description: 'R2 per TB-month storage.',
    unit: 'TB-month/mo', listPrice: 125, skuType: 'Usage', parentId: 'R2-XN-CONT-XXX-XXXX-AC00' },
  { id: 'R2-XN-OPSA-MMX-GLBL-MC00', name: 'R2 Storage — Class A Operations', category: 'Developer Platform',
    description: 'R2 per MM Class A operations (Put, Copy, List).',
    unit: 'MM ops/mo', listPrice: 4.50, skuType: 'Usage', parentId: 'R2-XN-CONT-XXX-XXXX-AC00' },
  { id: 'R2-XN-OPSB-MMX-GLBL-MC00', name: 'R2 Storage — Class B Operations', category: 'Developer Platform',
    description: 'R2 per MM Class B operations (Get, Head).',
    unit: 'MM ops/mo', listPrice: 0.36, skuType: 'Usage', parentId: 'R2-XN-CONT-XXX-XXXX-AC00' },

  // R2 Infrequent Access
  { id: 'R2IAXN-STOR-TBM-GLBL-MC00', name: 'R2 Storage Infrequent Access', category: 'Developer Platform',
    description: 'Lower-cost R2 tier for cold data — backups, archives, multimedia. Per TB-month.',
    unit: 'TB-month/mo', listPrice: 75, skuType: 'Usage' },

  // R2 Data Catalog (add-on to R2)
  { id: 'R2DCXN-CONT-XXX-XXXX-MC00', name: 'R2 Data Catalog', category: 'Developer Platform',
    description: 'Query R2 data with SQL — catalog operations, data processed. Add-on to R2.',
    unit: 'container/mo', listPrice: 0, skuType: 'Add-on', requires: ['R2-XN-CONT-XXX-XXXX-AC00'] },

  // R2 SQL (add-on to R2)
  { id: 'R2SQLXN-CONT-XXX-XXXX-MC00', name: 'R2 SQL', category: 'Developer Platform',
    description: 'SQL querying on R2 data. Add-on to R2. Per TB scanned.',
    unit: 'TB scanned/mo', listPrice: 10, skuType: 'Add-on', requires: ['R2-XN-CONT-XXX-XXXX-AC00'] },

  // D1 Database
  { id: 'DONEXN-CONT-XXX-XXXX-AC00', name: 'D1 Database', category: 'Developer Platform',
    description: 'Serverless SQL database at the edge. Parent product — child SKUs for rows read + storage.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'DONEXN-REQR-10M-GLBL-MC00', name: 'D1 — Rows Read', category: 'Developer Platform',
    description: 'D1 per 10M rows read.',
    unit: '10M rows/mo', listPrice: 0.75, skuType: 'Usage', parentId: 'DONEXN-CONT-XXX-XXXX-AC00' },
  { id: 'DONSXN-GBST-TBM-GLBL-MC00', name: 'D1 — Storage', category: 'Developer Platform',
    description: 'D1 database storage. Per GB.',
    unit: 'GB/mo', listPrice: 0.75, skuType: 'Usage', parentId: 'DONEXN-CONT-XXX-XXXX-AC00' },

  // Queues
  { id: 'QUTSXN-CONT-XXX-XXXX-AC00', name: 'Queues', category: 'Developer Platform',
    description: 'Message queuing for async Workers. Per MM messages.',
    unit: 'MM msgs/mo', listPrice: 0.40, skuType: 'Usage' },

  // Images
  { id: 'IMGXN-CONT-XXX-XXXX-AC00', name: 'Images', category: 'Developer Platform',
    description: 'Image storage, transformation, and delivery. Parent product — child SKUs for stored + transformations.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'IMGXN-IMGK-100K-GLBL-MC00', name: 'Images — Stored', category: 'Developer Platform',
    description: 'Per 100K images stored.',
    unit: '100K images/mo', listPrice: 500, skuType: 'Usage', parentId: 'IMGXN-CONT-XXX-XXXX-AC00' },
  { id: 'IMGXN-TRFM-100K-GLBL-MC00', name: 'Images — Transformations', category: 'Developer Platform',
    description: 'Per 100K image transformations.',
    unit: '100K transforms/mo', listPrice: 500, skuType: 'Usage', parentId: 'IMGXN-CONT-XXX-XXXX-AC00' },

  // Stream
  { id: 'STRMXN-CONT-XXX-XXXX-MC00', name: 'Stream', category: 'Developer Platform',
    description: 'Video encoding, storage, and adaptive delivery. Parent product — child SKUs for minutes + storage.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container' },
  { id: 'STRMXN-MINS-NOS-GLBL-MC00', name: 'Stream — Minutes', category: 'Developer Platform',
    description: 'Stream video minutes — encoding + delivery. Per minute.',
    unit: 'minute/mo', listPrice: 0.05, skuType: 'Usage', parentId: 'STRMXN-CONT-XXX-XXXX-MC00' },
  { id: 'STRMXN-STOR-TBM-GLBL-MC00', name: 'Stream — Storage', category: 'Developer Platform',
    description: 'Stream video storage. Per TB-month.',
    unit: 'TB-month/mo', listPrice: 50, skuType: 'Usage', parentId: 'STRMXN-CONT-XXX-XXXX-MC00' },

  // Durable Objects
  { id: 'DUROXN-CONT-XXX-XXXX-AC00', name: 'Durable Objects Compute', category: 'Developer Platform',
    description: 'Stateful compute with low-latency coordination. Parent product — child SKUs for requests + duration.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container' },
  { id: 'DUROXN-REQS-MMX-GLBL-MC00', name: 'Durable Objects — Requests', category: 'Developer Platform',
    description: 'Durable Objects per MM requests.',
    unit: 'MM req/mo', listPrice: 0.15, skuType: 'Usage', parentId: 'DUROXN-CONT-XXX-XXXX-AC00' },
  { id: 'DURSXN-GBST-TBM-GLBL-MC00', name: 'Durable Objects — Storage', category: 'Developer Platform',
    description: 'Durable Objects storage. Per GB stored.',
    unit: 'GB/mo', listPrice: 0.20, skuType: 'Usage', parentId: 'DUROXN-CONT-XXX-XXXX-AC00' },
  { id: 'DURSQLXN-CONT-XXX-XXXX-AC00', name: 'Durable Objects SQL', category: 'Developer Platform',
    description: 'SQL storage for Durable Objects. Per GB stored.',
    unit: 'GB/mo', listPrice: 0.75, skuType: 'Usage' },

  // Pages
  { id: 'PAGSXN-CONT-XXX-XXXX-MC00', name: 'Pages', category: 'Developer Platform',
    description: 'Static site hosting with git integration. Per concurrent build + bandwidth.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container' },

  // Vectorize
  { id: 'VCTZXN-CONT-XXX-XXXX-MC00', name: 'Vectorize', category: 'Developer Platform',
    description: 'Vector database for AI/ML. Parent product — child SKUs for queried + stored dimensions.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container' },
  { id: 'VCTZXN-DIMQ-BNX-GLBL-MC00', name: 'Vectorize — Queried Dimensions', category: 'Developer Platform',
    description: 'Vectorize per BN queried dimensions.',
    unit: 'BN dims/mo', listPrice: 50, skuType: 'Usage', parentId: 'VCTZXN-CONT-XXX-XXXX-MC00' },
  { id: 'VCTZXN-DIMS-BNX-GLBL-MC00', name: 'Vectorize — Stored Dimensions', category: 'Developer Platform',
    description: 'Vectorize per BN stored dimensions.',
    unit: 'BN dims/mo', listPrice: 10, skuType: 'Usage', parentId: 'VCTZXN-CONT-XXX-XXXX-MC00' },

  // Turnstile
  { id: 'TURNXN-CONT-XXX-XXXX-MC00', name: 'Turnstile', category: 'Developer Platform',
    description: 'Bot detection CAPTCHA alternative. Free for all; Enterprise tier with SLA.',
    unit: 'container/mo', listPrice: 0, skuType: 'Container' },

  // AI Gateway
  { id: 'AIGWXN-CONT-XXX-XXXX-MC00', name: 'AI Gateway', category: 'Developer Platform',
    description: 'Monitor, control, and optimize AI applications. Per MM requests.',
    unit: 'MM req/mo', listPrice: 0.10, skuType: 'Usage' },

  // Browser Run (fka Browser Rendering)
  { id: 'BRWNXN-CONT-XXX-XXXX-AC00', name: 'Browser Run (fka Browser Rendering)', category: 'Developer Platform',
    description: 'Headless browser in Workers — scraping, screenshots, PDF generation. Per session.',
    unit: 'session/mo', listPrice: 0.50, skuType: 'Usage' },

  // Zaraz
  { id: 'ZARZXN-CONT-XXX-XXXX-MC00', name: 'Zaraz', category: 'Developer Platform',
    description: 'Third-party tool manager — loads tools in the cloud, reducing client-side bloat. Per domain.',
    unit: 'domain/mo', listPrice: 50, skuType: 'Usage', requires: ['DOMPXN-DOMP-NOS-GLBL-MC00'] },

  // Cloudflare Realtime
  { id: 'CRTMXN-CONT-XXX-XXXX-AC00', name: 'Cloudflare Realtime', category: 'Developer Platform',
    description: 'Realtime messaging via WebSocket connections. Per concurrent connection.',
    unit: 'connection/mo', listPrice: 0.05, skuType: 'Usage' },

  // RealtimeKit
  { id: 'RTK-XN-CONT-XXX-XXXX-AC00', name: 'RealtimeKit', category: 'Developer Platform',
    description: 'Video/audio calls, recording, live streaming. Per participant-minute.',
    unit: 'part-min/mo', listPrice: 0.10, skuType: 'Usage' },

  // Privacy Gateway
  { id: 'PGATXN-REQS-MMX-GLBL-MC00', name: 'Privacy Gateway', category: 'Developer Platform',
    description: 'Privacy-preserving proxy for app telemetry. Per MM requests.',
    unit: 'MM req/mo', listPrice: 0.10, skuType: 'Usage' },

  // Secrets Store
  { id: 'SECRTXN-CONT-XXX-XXXX-AC00', name: 'Secrets Store', category: 'Developer Platform',
    description: 'Store and manage secrets at the edge. Per secret.',
    unit: 'secret/mo', listPrice: 1, skuType: 'Usage' },

  // Containers
  { id: 'CTNRXN-CONT-XXX-XXXX-AC00', name: 'Containers', category: 'Developer Platform',
    description: 'Run containers on Cloudflare global network. Per GB RAM-hour + per MM requests.',
    unit: 'GB-hour/mo', listPrice: 0.05, skuType: 'Usage' },

  // Pipelines
  { id: 'PIPEXN-CONT-XXX-XXXX-AC00', name: 'Pipelines', category: 'Developer Platform',
    description: 'Data pipelines for streaming data to R2. Per GB processed. Coming soon.',
    unit: 'GB/mo', listPrice: 0.10, skuType: 'Usage' },

  // Artifacts
  { id: 'ARTFXN-CONT-XXX-XXXX-AC00', name: 'Artifacts', category: 'Developer Platform',
    description: 'Store and serve build artifacts. Per GB stored. Coming soon.',
    unit: 'GB/mo', listPrice: 0.10, skuType: 'Usage' },

  // Email Service (Developer)
  { id: 'EMAILXN-CONT-XXX-XXXX-AC00', name: 'Email Service (Developer)', category: 'Developer Platform',
    description: 'Send and receive email programmatically. Per MM emails sent.',
    unit: 'MM emails/mo', listPrice: 0.10, skuType: 'Usage' },

  // Single Hop Privacy Proxy
  { id: 'SHPPXN-CONT-XXX-XXXX-AC00', name: 'Single Hop Privacy Proxy', category: 'Developer Platform',
    description: 'Single-hop privacy proxy for edge applications. Per MM requests.',
    unit: 'MM req/mo', listPrice: 0.05, skuType: 'Usage' },

  // ═══════════════════════════════════════════════════════════════════════════
  //  EMAIL SECURITY
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'ARENXN-KNWR-NOS-GLBL-MC00', name: 'Email Security Enterprise (CES)', category: 'Email Security',
    description: 'CES Enterprise — anti-phishing, BEC detection, API integration, retro-scan, SIEM. Per knowledge worker (mailbox).',
    unit: 'mailbox/mo', listPrice: 7, skuType: 'Usage' },
  { id: 'ARENXN-CONT-XXX-XXXX-AC00', name: 'Email Security Enterprise Container', category: 'Email Security',
    description: 'Annual Cap container for Email Security Enterprise.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'ARENXN-KNWR-NOS-GLBL-MC00' },
  { id: 'ARADXN-KNWR-NOS-GLBL-MC00', name: 'Email Security Advantage', category: 'Email Security',
    description: 'CES Advantage — anti-phishing, BEC detection, DMARC, SPF. Per knowledge worker.',
    unit: 'mailbox/mo', listPrice: 5, skuType: 'Usage' },
  { id: 'ARADXN-CONT-XXX-XXXX-AC00', name: 'Email Security Advantage Container', category: 'Email Security',
    description: 'Annual Cap container for Email Security Advantage.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'ARADXN-KNWR-NOS-GLBL-MC00' },
  { id: 'ARPGXN-KNWR-NOS-GLBL-MC00', name: 'Email Security PhishGuard', category: 'Email Security',
    description: 'PhishGuard — phishing simulation and training for end users. Per knowledge worker.',
    unit: 'mailbox/mo', listPrice: 2, skuType: 'Usage' },
  { id: 'ARPGXN-CONT-XXX-XXXX-AC00', name: 'Email Security PhishGuard Container', category: 'Email Security',
    description: 'Annual Cap container for PhishGuard.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'ARPGXN-KNWR-NOS-GLBL-MC00' },

  // ═══════════════════════════════════════════════════════════════════════════
  //  EXTERNA BUNDLES (3-tier packaged offerings)
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'EESNT-DOMP-NOS-GLBL-MC00', name: 'Externa Essentials', category: 'Externa Bundles',
    description: 'Bundle: Domains Primary + WAF + Smart Shield Argo + Bot Management (basic). Entry-tier package. Per domain.',
    unit: 'domain/mo', listPrice: 400, skuType: 'Bundle' },
  { id: 'EESNT-CONT-XXX-XXXX-AC00', name: 'Externa Essentials Container', category: 'Externa Bundles',
    description: 'Annual Cap container for Externa Essentials.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'EESNT-DOMP-NOS-GLBL-MC00' },
  { id: 'EADVAN-DOMP-NOS-GLBL-MC00', name: 'Externa Advantage', category: 'Externa Bundles',
    description: 'Bundle: Essentials + API Shield + Page Shield + Cache Reserve + SSL for SaaS. Mid-tier. Per domain.',
    unit: 'domain/mo', listPrice: 800, skuType: 'Bundle' },
  { id: 'EADVAN-CONT-XXX-XXXX-AC00', name: 'Externa Advantage Container', category: 'Externa Bundles',
    description: 'Annual Cap container for Externa Advantage.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'EADVAN-DOMP-NOS-GLBL-MC00' },
  { id: 'EPRMR-DOMP-NOS-GLBL-MC00', name: 'Externa Premier', category: 'Externa Bundles',
    description: 'Bundle: Advantage + Bot Management + Log Explorer + Waiting Room. Top-tier. Per domain.',
    unit: 'domain/mo', listPrice: 1500, skuType: 'Bundle' },
  { id: 'EPRMR-CONT-XXX-XXXX-AC00', name: 'Externa Premier Container', category: 'Externa Bundles',
    description: 'Annual Cap container for Externa Premier.',
    unit: 'container/yr', listPrice: 0, skuType: 'Container', parentId: 'EPRMR-DOMP-NOS-GLBL-MC00' },

  // ═══════════════════════════════════════════════════════════════════════════
  //  SUPPORT & SERVICES
  // ═══════════════════════════════════════════════════════════════════════════
  { id: 'TAM-XN-CONT-XXX-XXXX-AC00', name: 'Technical Account Manager (TAM)', category: 'Support & Services',
    description: 'Dedicated TAM — 40hr/month SLA. Annual subscription. Non-discountable.',
    unit: 'yr', listPrice: 40000, skuType: 'Add-on' },
  { id: 'CSM-XN-CONT-XXX-XXXX-AC00', name: 'Customer Success Manager (CSM)', category: 'Support & Services',
    description: 'Dedicated named CSM. Chargeable SKU calculated as 20% of account spend. Annual.',
    unit: 'yr', listPrice: 20000, skuType: 'Add-on' },
  { id: 'SUPEXN-CONT-XXX-XXXX-AC00', name: 'Enterprise Support', category: 'Support & Services',
    description: '24/7 priority support with emergency response SLA. Annual subscription.',
    unit: 'yr', listPrice: 10000, skuType: 'Add-on' },
  { id: 'SOCAPXN-CONT-XXX-XXXX-MC00', name: 'SOC for Core Applications', category: 'Support & Services',
    description: 'Security Operations Center monitoring for application security. Per domain monitored.',
    unit: 'domain/mo', listPrice: 500, skuType: 'Usage' },
  { id: 'SOCNTXN-CONT-XXX-XXXX-MC00', name: 'SOC for Networks', category: 'Support & Services',
    description: 'Security Operations Center monitoring for network services. Per site monitored.',
    unit: 'site/mo', listPrice: 1000, skuType: 'Usage' },
  { id: 'MIGRXN-CONT-XXX-XXXX-AC00', name: 'Migration Services (By Partner)', category: 'Support & Services',
    description: 'Partner-delivered migration services. One-time engagement (non-recurring).',
    unit: 'engagement', listPrice: 15000, skuType: 'Add-on' },
  { id: 'FDE-XN-CONT-XXX-XXXX-AC00', name: 'Forward Deployed Engineer', category: 'Support & Services',
    description: 'Dedicated FDE — hands-on configuration support and strategic guidance. Per engagement.',
    unit: 'engagement', listPrice: 25000, skuType: 'Add-on' },
  { id: 'RTRXN-CONT-XXX-XXXX-AC00', name: 'REACT Retainer (DFIR)', category: 'Support & Services',
    description: 'DFIR retainer — incident response on demand. Non-discountable. Minimum 12 months.',
    unit: 'yr', listPrice: 50000, skuType: 'Add-on' },
];

// ── Helper functions ──────────────────────────────────────────────────────
export function getSkuById(id) {
  return SKU_CATALOG.find(s => s.id === id);
}

export function getSkusByCategory(category) {
  return SKU_CATALOG.filter(s => s.category === category);
}

// Get parent SKUs (no parentId) — these are the "top-level" products
export function getParentSkus() {
  return SKU_CATALOG.filter(s => !s.parentId);
}

// Get child SKUs for a given parent
export function getChildSkus(parentId) {
  return SKU_CATALOG.filter(s => s.parentId === parentId);
}

// Get all SKUs that have children
export function getParentIds() {
  return [...new Set(SKU_CATALOG.filter(s => s.parentId).map(s => s.parentId))];
}

// Check if adding a SKU would require other SKUs on the quote
export function checkDependencies(skuId, currentSkuIds) {
  const sku = getSkuById(skuId);
  if (!sku || !sku.requires) return { ok: true, missing: [] };
  const missing = sku.requires.filter(reqId => !currentSkuIds.includes(reqId));
  return { ok: missing.length === 0, missing: missing.map(id => getSkuById(id)) };
}

// Get the full list of SKUs to add when a parent is selected
// (parent + all children automatically)
export function getFamilySkus(parentId) {
  const parent = getSkuById(parentId);
  if (!parent) return [];
  const children = getChildSkus(parentId);
  return [parent, ...children];
}

// ── CDN Volume Alignment ───────────────────────────────────────────────────
// In CPQ, WAF / DDoS / Argo volumes auto-align to CDN metrics.
// This mirrors that behaviour: when CDN Requests or CDN Data Transfer qty
// changes, all SKUs with alignsTo matching that metric are auto-updated.

// Get all SKUs that align to a given CDN metric
export function getAlignedSkus(metric) {
  return SKU_CATALOG.filter(s => s.alignsTo?.metric === metric);
}

// Find the CDN metric SKU IDs that provide the alignment source
export function getAlignmentSource(metric) {
  if (metric === 'cdnRequests') return 'CDNTXN-REQS-MMX-GLBL-MC00';
  if (metric === 'cdnDataTransfer') return 'CDNTXN-DTRF-TBX-GLBL-MC00';
  return null;
}

// Check if a SKU aligns to any CDN metric
export function hasAlignment(skuId) {
  const sku = getSkuById(skuId);
  return !!(sku && sku.alignsTo);
}

// Get alignment info for a SKU
export function getAlignment(skuId) {
  const sku = getSkuById(skuId);
  return sku?.alignsTo || null;
}

// Check requiresAnyOf (at least one of the listed SKUs must be on the quote)
export function checkAnyOfDependencies(skuId, currentSkuIds) {
  const sku = getSkuById(skuId);
  if (!sku || !sku.requiresAnyOf) return { ok: true, missing: [] };
  const hasAny = sku.requiresAnyOf.some(reqId => currentSkuIds.includes(reqId));
  const missing = hasAny ? [] : sku.requiresAnyOf.map(id => getSkuById(id)).filter(Boolean);
  return { ok: hasAny, missing };
}

// Unified dependency check (handles both `requires` and `requiresAnyOf`)
export function checkAllDependencies(skuId, currentSkuIds) {
  const req = checkDependencies(skuId, currentSkuIds);
  if (!req.ok) return req;
  return checkAnyOfDependencies(skuId, currentSkuIds);
}

// ── Geo Distribution Helpers ───────────────────────────────────────────────
// CDN and DDoS geo SKUs are collapsed into a dropdown in the UI.
// The dropdown shows % allocation per region. When CDN geo changes,
// DDoS geo SKUs auto-align to match.

export const GEO_REGIONS = [
  { code: 'NAMR', name: 'North America' },
  { code: 'EURP', name: 'Europe' },
  { code: 'ASIA', name: 'Asia' },
  { code: 'ANZL', name: 'AUS/NZ' },
  { code: 'INDA', name: 'India' },
  { code: 'LAMR', name: 'South America' },
  { code: 'MEAF', name: 'Middle East & Africa' },
  { code: 'KREA', name: 'Korea' },
  { code: 'TAWN', name: 'Taiwan' },
  { code: 'CHNA', name: 'China' },
];

// Default geo distribution: 100% Asia
export const DEFAULT_GEO_SPLIT = { ASIA: 100 };

// Get geo SKUs for a given geoGroup and region
export function getGeoSku(geoGroup, geoCode) {
  return SKU_CATALOG.find(s => s.geoGroup === geoGroup && s.geoCode === geoCode);
}

// Get all geo SKUs for a geoGroup
export function getAllGeoSkus(geoGroup) {
  return SKU_CATALOG.filter(s => s.geoGroup === geoGroup);
}

// Get the geo container SKU for a group (the parent that holds geo children)
export function getGeoContainerSku(geoGroup) {
  if (geoGroup === 'cdn') return getSkuById('CDNTXN-DTRF-TBX-GLBL-MC00');
  if (geoGroup === 'ddos') return getSkuById('ADDSXN-DTRF-TBX-GLBL-MC00');
  return null;
}