import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

export interface ZipEntry {
  name: string;
  content: string | Buffer;
}

export interface CleanExportBranding {
  siteName?: string;
  accentColor?: string;
  footerCopyright?: string;
  websiteUrl?: string;
}

export function buildZipBuffer(entries: ZipEntry[]): Buffer {
  const localChunks: Buffer[] = [];
  const centralChunks: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, 'utf8');
    const rawBuf = Buffer.isBuffer(entry.content)
      ? entry.content
      : Buffer.from(entry.content, 'utf8');
    const compressedBuf = zlib.deflateRawSync(rawBuf);
    const crc = zlib.crc32(rawBuf) >>> 0;

    // Local file header (30 bytes + filename)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0x0800, 6);
    localHeader.writeUInt16LE(8, 8);
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0x5421, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressedBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localChunks.push(localHeader, nameBuf, compressedBuf);

    // Central directory header (46 bytes + filename)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0x0800, 8);
    centralHeader.writeUInt16LE(8, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0x5421, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressedBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralChunks.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + compressedBuf.length;
  }

  const centralDir = Buffer.concat(centralChunks);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralDir.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localChunks, centralDir, eocd]);
}

function escapeHtmlAttr(val: string): string {
  return val
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildCleanIndexHtml(siteName: string): string {
  const safeName = escapeHtmlAttr(siteName || 'LITEWALLS');
  return `<!doctype html>
<html lang="en" class="dark">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>${safeName}</title>
  <meta name="description" content="${safeName} — 4K Wallpapers" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Outfit:wght@600;700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="style.css" />
</head>
<body>
  <div id="bg-layer" aria-hidden="true">
    <div id="bg-image"></div>
    <div id="bg-pattern"></div>
    <div id="bg-scrim"></div>
  </div>
  <div id="app"></div>
  <script src="app.js" defer></script>
</body>
</html>
`;
}

const CLEAN_STYLE_CSS = `:root {
  --bg: #080a0a;
  --surface: rgba(15, 19, 21, 0.92);
  --surface-solid: #0f1315;
  --border: rgba(255, 255, 255, 0.12);
  --text: #f8fafc;
  --muted: #94a3b8;
  --accent: #10b5a5;
  --danger: #ef4444;
  --radius: 14px;
}

html.light {
  --bg: #f8fafc;
  --surface: rgba(255, 255, 255, 0.96);
  --surface-solid: #ffffff;
  --border: rgba(15, 23, 42, 0.12);
  --text: #0f172a;
  --muted: #64748b;
}

* { box-sizing: border-box; margin: 0; padding: 0; -webkit-tap-highlight-color: transparent; }

body {
  font-family: "DM Sans", system-ui, -apple-system, sans-serif;
  background: var(--bg);
  color: var(--text);
  min-height: 100vh;
  overflow-x: hidden;
  -webkit-font-smoothing: antialiased;
}

button, a, input, select, textarea { touch-action: manipulation; }

h1, h2, h3, .font-display { font-family: "Outfit", system-ui, sans-serif; }
.font-mono { font-family: "JetBrains Mono", monospace; font-variant-numeric: tabular-nums; }

#bg-layer {
  position: fixed;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  overflow: hidden;
}
#bg-image {
  position: absolute;
  inset: -20px;
  background-size: cover;
  background-position: center;
  transform: translate3d(0, 0, 0);
}
#bg-pattern { position: absolute; inset: 0; opacity: 0.12; }
#bg-pattern.grid {
  background-image: linear-gradient(to right, rgba(255,255,255,0.12) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255,255,255,0.12) 1px, transparent 1px);
  background-size: 36px 36px;
}
#bg-pattern.dots {
  background-image: radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px);
  background-size: 20px 20px;
}
#bg-pattern.grain {
  background-image: radial-gradient(rgba(255,255,255,0.15) 0.7px, transparent 0.7px);
  background-size: 6px 6px;
}
#bg-scrim { position: absolute; inset: 0; background: rgba(0, 0, 0, 0.35); }

.app-shell { display: flex; min-height: 100vh; }
.sidebar {
  width: 248px;
  flex-shrink: 0;
  border-right: 1px solid var(--border);
  background: var(--surface);
  padding: 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  position: sticky;
  top: 0;
  height: 100vh;
}
.brand-box {
  display: flex;
  align-items: center;
  gap: 10px;
  padding-bottom: 14px;
  border-bottom: 1px solid var(--border);
}
.brand-mark {
  width: 28px;
  height: 28px;
  border-radius: 8px;
  background: var(--accent);
  color: #080a0a;
  display: grid;
  place-items: center;
  font-weight: 800;
  flex-shrink: 0;
}
.nav-list { margin-top: 14px; display: flex; flex-direction: column; gap: 4px; }
.nav-btn {
  width: 100%;
  border: none;
  background: transparent;
  color: var(--muted);
  padding: 9px 12px;
  border-radius: 10px;
  text-align: left;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}
.nav-btn:hover { background: rgba(255,255,255,0.06); color: var(--text); }
.nav-btn.active { background: var(--accent); color: #080a0a; font-weight: 700; }

.main-area { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.topbar {
  position: sticky;
  top: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 18px;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}
.topbar-left, .topbar-actions { display: flex; align-items: center; gap: 8px; min-width: 0; }
.content {
  max-width: 1120px;
  width: 100%;
  margin: 0 auto;
  padding: 20px 18px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.card {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: var(--radius);
  padding: 16px;
}
.grid-4 { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px; }
.grid-3 { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: 14px; }
.grid-2 { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 12px; }

.kpi-label { font-size: 11px; color: var(--muted); }
.kpi-value { font-size: 24px; font-weight: 700; margin-top: 6px; font-variant-numeric: tabular-nums; }

.btn {
  border: 1px solid var(--border);
  background: transparent;
  color: var(--text);
  padding: 7px 12px;
  border-radius: 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  text-decoration: none;
  white-space: nowrap;
}
.btn:hover { background: rgba(255,255,255,0.06); }
.btn-primary { background: var(--accent); color: #080a0a; border-color: transparent; }
.btn-primary:hover { opacity: 0.92; background: var(--accent); }
.btn-danger { color: var(--danger); border-color: rgba(239,68,68,0.35); }
.btn-danger:hover { background: rgba(239,68,68,0.12); }

.input, .select, .textarea {
  width: 100%;
  border: 1px solid var(--border);
  background: rgba(0, 0, 0, 0.28);
  color: var(--text);
  padding: 8px 11px;
  border-radius: 10px;
  font-size: 13px;
  outline: none;
}
html.light .input, html.light .select, html.light .textarea { background: rgba(255,255,255,0.92); }
.input:focus, .select:focus, .textarea:focus { border-color: var(--accent); }

.wheel-wrap {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  padding: 6px 10px;
  border-radius: 14px;
  border: 1px solid var(--border);
  background: rgba(0,0,0,0.28);
}
.color-wheel {
  position: relative;
  width: 38px;
  height: 38px;
  border-radius: 999px;
  padding: 3px;
  background: conic-gradient(from 0deg, #ff3b30, #ff9500, #ffcc00, #34c759, #00c7be, #32ade6, #007aff, #af52de, #ff2d55, #ff3b30);
  cursor: pointer;
  flex-shrink: 0;
}
.color-wheel-inner {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: var(--surface-solid);
  padding: 2px;
  display: block;
}
.color-wheel-dot {
  width: 100%;
  height: 100%;
  border-radius: 999px;
  display: block;
}
.color-wheel input[type="color"] {
  position: absolute;
  inset: 0;
  opacity: 0;
  cursor: pointer;
  width: 100%;
  height: 100%;
}

.wall-card {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: var(--radius);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  content-visibility: auto;
  contain-intrinsic-size: auto 240px;
  contain: layout style paint;
}
.wall-thumb { aspect-ratio: 16 / 9; width: 100%; background: #0d1114; overflow: hidden; cursor: pointer; }
.wall-thumb img { width: 100%; height: 100%; object-fit: cover; display: block; }
.wall-body { padding: 12px; display: flex; flex-direction: column; gap: 8px; }
.wall-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 8px; }
.view-pill {
  font-size: 11px;
  padding: 2px 7px;
  border-radius: 7px;
  border: 1px solid var(--border);
  color: var(--muted);
  white-space: nowrap;
}

.trending-bar { display: flex; align-items: center; gap: 10px; overflow-x: auto; padding: 4px 2px; scrollbar-width: none; }
.trending-bar::-webkit-scrollbar { display: none; }
.trend-tag {
  border: 1px solid transparent;
  background: transparent;
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  padding: 5px 11px;
  border-radius: 10px;
  cursor: pointer;
  white-space: nowrap;
  flex-shrink: 0;
}
.trend-tag.active { border-color: var(--border); color: var(--text); }

@keyframes trendPulse { 0%,100% { transform: translate3d(0,0,0) scale(1); opacity: 1; } 50% { transform: translate3d(0,0,0) scale(1.03); opacity: 0.88; } }
@keyframes trendFloat { 0%,100% { transform: translate3d(0,0,0); } 50% { transform: translate3d(0,-2.5px,0); } }
@keyframes trendShimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
@keyframes trendNeon { 0%,19%,21%,25%,54%,100% { opacity: 1; } 20%,24%,55% { opacity: 0.72; } }

.anim-pulse { animation: trendPulse 2.2s ease-in-out infinite; will-change: transform, opacity; }
.anim-float { animation: trendFloat 2.6s ease-in-out infinite; will-change: transform; }
.anim-shimmer { background-size: 200% auto; animation: trendShimmer 2.8s linear infinite; }
.anim-neon { animation: trendNeon 3.2s infinite; will-change: opacity; }

.daily-row { display: flex; align-items: center; gap: 10px; font-size: 11px; margin-top: 6px; }
.daily-track { flex: 1; height: 7px; border-radius: 999px; background: rgba(255,255,255,0.08); overflow: hidden; }
.daily-fill { height: 100%; border-radius: 999px; background: var(--accent); }
table { width: 100%; border-collapse: collapse; font-size: 12px; }
th, td { padding: 10px 12px; border-bottom: 1px solid var(--border); text-align: left; }
th { font-size: 11px; color: var(--muted); font-weight: 500; }

.ad-slot {
  border: 1px solid var(--border);
  background: var(--surface);
  border-radius: var(--radius);
  padding: 10px;
  text-align: center;
}
.ad-label { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 6px; display: flex; justify-content: space-between; align-items: center; }

.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 50;
  background: rgba(0,0,0,0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 14px;
  overscroll-behavior: contain;
}
.modal-box {
  width: 100%;
  max-width: 780px;
  max-height: 90dvh;
  overflow-y: auto;
  overscroll-behavior: contain;
  background: var(--surface-solid);
  border: 1px solid var(--border);
  border-radius: 16px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.mobile-nav { display: none; }

@media (max-width: 900px) {
  .sidebar { display: none; }
  .topbar { padding: 8px 12px; }
  .content { padding: 12px 10px 68px; gap: 12px; }
  .card { padding: 12px; }
  .grid-4 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .grid-3 { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 8px; }
  .kpi-value { font-size: 18px; margin-top: 2px; }
  .wall-body { padding: 8px; gap: 6px; }
  .mobile-nav {
    display: grid;
    grid-template-columns: repeat(7, minmax(0, 1fr));
    position: fixed;
    bottom: 0;
    inset-x: 0;
    z-index: 30;
    height: 46px;
    border-top: 1px solid var(--border);
    background: var(--surface-solid);
  }
  .mobile-nav-btn {
    border: none;
    background: transparent;
    color: var(--muted);
    font-size: 9px;
    font-weight: 600;
    padding: 0 2px;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    white-space: nowrap;
  }
  .mobile-nav-btn.active { color: var(--accent); }
}
`;

function buildCleanAppJs(branding: CleanExportBranding): string {
  const safeSiteName = JSON.stringify(branding.siteName || 'LITEWALLS');
  const safeCopyright = JSON.stringify(
    branding.footerCopyright || '© 2026 LITEWALLS Studio. All rights reserved.'
  );
  const safeAccent = JSON.stringify(branding.accentColor || '#10B5A5');
  const safeWebsiteUrl = JSON.stringify(branding.websiteUrl || '');

  return `const STORAGE_KEY = 'litewalls_publish_store_v1';

// Completely clean empty default store — zero sample wallpapers, categories, trending tags, or ads
function createEmptyStore() {
  return {
    wallpapers: [],
    categories: [],
    trendingTags: [],
    ads: [],
    background: {
      imageUrl: '',
      imageBlur: 12,
      color: '#080A0A',
      texture: 'none'
    },
    branding: {
      siteName: ${safeSiteName},
      websiteUrl: ${safeWebsiteUrl},
      accentColor: ${safeAccent},
      footerCopyright: ${safeCopyright}
    },
    analytics: {
      totalSiteViews: 0,
      dailyViews: {}
    }
  };
}

let store = (() => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? { ...createEmptyStore(), ...JSON.parse(saved) } : createEmptyStore();
  } catch {
    return createEmptyStore();
  }
})();

let viewMode = new URLSearchParams(window.location.search).get('view') === 'admin' ? 'admin' : 'website';
let activeTab = 'overview';
let tabHistory = ['overview'];
let selectedTrendId = '';
let websiteTrendFilter = '';
let websiteCatFilter = 'All';
let websiteSearch = '';
let modalWallpaperId = null;
let siteVisitRecorded = false;
let adGateTimer = null;
let adGateLeft = 0;

function saveStore() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(store)); } catch {}
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeUrl(url) {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (trimmed.startsWith('data:image/') || trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  return '';
}

function applyBackground() {
  const bg = store.background;
  document.documentElement.style.setProperty('--bg', bg.color || '#080A0A');
  document.documentElement.style.setProperty('--accent', store.branding.accentColor || '#10B5A5');
  const imgEl = document.getElementById('bg-image');
  const patEl = document.getElementById('bg-pattern');
  const scrimEl = document.getElementById('bg-scrim');

  const safeBg = safeUrl(bg.imageUrl);
  if (safeBg) {
    imgEl.style.backgroundImage = \`url("\${safeBg.replace(/"/g, '')}")\`;
    imgEl.style.filter = \`blur(\${Number(bg.imageBlur) || 0}px)\`;
    imgEl.style.opacity = '0.5';
    scrimEl.style.display = 'block';
  } else {
    imgEl.style.backgroundImage = 'none';
    imgEl.style.opacity = '0';
    scrimEl.style.display = 'none';
  }
  patEl.className = bg.texture && bg.texture !== 'none' ? bg.texture : '';
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function recordWebsiteVisit() {
  if (siteVisitRecorded) return;
  siteVisitRecorded = true;
  const day = todayKey();
  store.analytics.totalSiteViews = (store.analytics.totalSiteViews || 0) + 1;
  store.analytics.dailyViews[day] = (store.analytics.dailyViews[day] || 0) + 1;
  saveStore();
}

function getTrendInlineStyle(tag) {
  if (!tag.highlighted) return '';
  const c = tag.color || '#EC4899';
  const glow = tag.glow === 'intense' ? \`0 0 18px \${c}77\` : tag.glow === 'soft' ? \`0 0 10px \${c}44\` : 'none';
  if (tag.style === 'solid') return \`background:\${c};border-color:\${c};color:#080A0A;box-shadow:\${glow};\`;
  if (tag.style === 'outline') return \`border-color:\${c};color:\${c};box-shadow:\${glow};\`;
  if (tag.style === 'minimal') return \`border-color:transparent;color:\${c};text-shadow:\${glow};\`;
  return \`background:\${c}24;border-color:\${c}B8;color:\${c};box-shadow:\${glow};\`;
}

function renderAdSlots(placement) {
  const activeAds = (store.ads || []).filter((a) => a.enabled && a.placement === placement);
  if (activeAds.length === 0) return '';
  return activeAds.map((a) => {
    const link = safeUrl(a.smartLinkUrl);
    if (a.adCode) {
      return \`<div class="ad-slot"><div class="ad-label"><span>Sponsored · \${escapeHtml(a.network)}</span></div><iframe sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox allow-forms" srcdoc="\${escapeHtml(a.adCode)}" style="width:100%;height:\${Number(a.height)||90}px;border:none" scrolling="no"></iframe></div>\`;
    }
    if (link) {
      return \`<div class="ad-slot"><div class="ad-label"><span>Sponsored · \${escapeHtml(a.network)}</span></div><a class="btn btn-primary" href="\${escapeHtml(link)}" target="_blank" rel="noopener noreferrer">\${escapeHtml(a.name)}</a></div>\`;
    }
    return '';
  }).join('');
}

function renderAdmin() {
  const day = todayKey();
  const todayViews = store.analytics.dailyViews[day] || 0;
  const totalViews = store.analytics.totalSiteViews || 0;
  const dailyMap = { ...store.analytics.dailyViews, [day]: todayViews };
  const dailyEntries = Object.entries(dailyMap).sort(([a], [b]) => b.localeCompare(a)).slice(0, 7);
  const maxDay = Math.max(1, ...dailyEntries.map(([, v]) => v));
  const selectedTag = store.trendingTags.find((t) => t.id === selectedTrendId) || store.trendingTags[0];

  let bodyHtml = '';

  if (activeTab === 'overview') {
    bodyHtml = \`
      <div class="grid-4">
        <div class="card"><div class="kpi-label">Published Wallpapers</div><div class="kpi-value">\${store.wallpapers.length}</div></div>
        <div class="card"><div class="kpi-label">Today's Views</div><div class="kpi-value" style="color:var(--accent)">\${todayViews}</div></div>
        <div class="card"><div class="kpi-label">Active Categories</div><div class="kpi-value">\${store.categories.length}</div></div>
        <div class="card"><div class="kpi-label">Total Site Views</div><div class="kpi-value">\${totalViews}</div></div>
      </div>

      <div class="grid-2">
        <button class="card" style="text-align:left;cursor:pointer" onclick="switchTab('wallpapers')">
          <h3>Upload New Wallpaper</h3>
          <span class="kpi-label" style="display:block;margin-top:8px;color:var(--accent)">Open Uploader →</span>
        </button>
        <div class="card">
          <h3>Daily Website Views</h3>
          \${dailyEntries.map(([d, v]) => \`
            <div class="daily-row">
              <span class="font-mono" style="width:82px">\${d === day ? 'Today' : escapeHtml(d)}</span>
              <div class="daily-track"><div class="daily-fill" style="width:\${v ? Math.max(5, Math.round((v / maxDay) * 100)) : 0}%"></div></div>
              <span class="font-mono" style="width:55px;text-align:right">\${v}</span>
            </div>
          \`).join('')}
        </div>
      </div>

      <div class="card">
        <h3 style="margin-bottom:10px">Recent Wallpapers</h3>
        \${store.wallpapers.length === 0 ? \`<p class="kpi-label">Empty</p>\` : \`
          <div style="overflow-x:auto">
          <table>
            <thead><tr><th>Title</th><th>Category</th><th>Views</th><th>Action</th></tr></thead>
            <tbody>
              \${store.wallpapers.slice(0, 6).map((w) => \`
                <tr>
                  <td>\${escapeHtml(w.title)}</td>
                  <td>\${escapeHtml(w.category)}</td>
                  <td class="font-mono">\${w.views || 0}</td>
                  <td><button class="btn btn-danger" onclick="deleteWallpaper('\${escapeHtml(w.id)}')">Delete</button></td>
                </tr>
              \`).join('')}
            </tbody>
          </table>
          </div>
        \`}
      </div>
    \`;
  } else if (activeTab === 'wallpapers') {
    bodyHtml = \`
      <form class="card" onsubmit="addWallpaper(event)" style="display:flex;flex-direction:column;gap:10px">
        <h3>Upload Wallpaper</h3>
        <div class="grid-2">
          <div><label class="kpi-label">Title</label><input class="input" id="w-title" required /></div>
          <div><label class="kpi-label">Category</label><input class="input" id="w-category" value="\${escapeHtml(store.categories[0]?.name || '')}" /></div>
        </div>
        <div class="grid-2">
          <div><label class="kpi-label">Download Ad Link</label><input class="input" id="w-ad-link" type="url" /></div>
          <div><label class="kpi-label">Ad Time (s)</label><input class="input" id="w-ad-sec" type="number" min="1" max="60" value="3" /></div>
        </div>
        <input class="input" id="w-file" type="file" accept="image/*" required />
        <div><button class="btn btn-primary" type="submit">Publish to Website</button></div>
      </form>

      <div class="grid-3">
        \${store.wallpapers.length === 0 ? \`<div class="card"><p class="kpi-label">Library is empty</p></div>\` :
          store.wallpapers.map((w) => \`
            <div class="wall-card">
              <div class="wall-thumb"><img src="\${safeUrl(w.imageUrl)}" alt="\${escapeHtml(w.title)}" loading="lazy" decoding="async" /></div>
              <div class="wall-body">
                <div class="wall-head">
                  <strong style="font-size:13px">\${escapeHtml(w.title)}</strong>
                  <span class="view-pill font-mono">\${w.views || 0}</span>
                </div>
                <span class="kpi-label">\${escapeHtml(w.category || 'General')}</span>
                <button class="btn btn-danger" onclick="deleteWallpaper('\${escapeHtml(w.id)}')">Delete</button>
              </div>
            </div>
          \`).join('')}
      </div>
    \`;
  } else if (activeTab === 'trending') {
    bodyHtml = \`
      <div class="card">
        <div class="trending-bar">
          \${store.trendingTags.length === 0 ? \`<span class="kpi-label">Empty</span>\` : store.trendingTags.map((t) => \`
            <button class="trend-tag \${t.highlighted ? 'anim-' + (t.animation || 'pulse') : ''}" style="\${getTrendInlineStyle(t)}" onclick="selectTrend('\${escapeHtml(t.id)}')">
              \${escapeHtml(t.label)} \${t.highlighted && t.showBolt ? '⚡' : ''}
            </button>
          \`).join('')}
        </div>
      </div>

      <div class="grid-2">
        <div class="card" style="display:flex;flex-direction:column;gap:10px">
          <h3>Trending</h3>
          <form onsubmit="addTrendTag(event)" style="display:flex;gap:8px">
            <input class="input" id="new-trend" required />
            <button class="btn btn-primary" type="submit">Add</button>
          </form>
          \${store.trendingTags.map((t) => \`
            <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)">
              <span style="cursor:pointer;font-size:13px;font-weight:\${selectedTag?.id === t.id ? '700' : '500'}" onclick="selectTrend('\${escapeHtml(t.id)}')">\${escapeHtml(t.label)}</span>
              <button class="btn btn-danger" onclick="deleteTrendTag('\${escapeHtml(t.id)}')">Delete</button>
            </div>
          \`).join('')}
        </div>

        \${selectedTag ? \`
          <div class="card" style="display:flex;flex-direction:column;gap:12px">
            <h3>\${escapeHtml(selectedTag.label)}</h3>
            <label style="display:flex;align-items:center;gap:8px;font-size:12px">
              <input type="checkbox" \${selectedTag.highlighted ? 'checked' : ''} onchange="updateTrend('\${escapeHtml(selectedTag.id)}', 'highlighted', this.checked)" />
              Enable Highlight
            </label>
            <div class="wheel-wrap">
              <label class="color-wheel">
                <span class="color-wheel-inner"><span class="color-wheel-dot" style="background:\${escapeHtml(selectedTag.color)}"></span></span>
                <input type="color" value="\${escapeHtml(selectedTag.color)}" oninput="updateTrend('\${escapeHtml(selectedTag.id)}', 'color', this.value.toUpperCase())" />
              </label>
              <span class="font-mono" style="font-size:12px;font-weight:700">\${escapeHtml(selectedTag.color)}</span>
            </div>
            <div class="grid-3">
              <select class="select" onchange="updateTrend('\${escapeHtml(selectedTag.id)}', 'animation', this.value)">
                \${['pulse', 'shimmer', 'float', 'neon', 'none'].map((a) => \`<option value="\${a}" \${selectedTag.animation === a ? 'selected' : ''}>\${a}</option>\`).join('')}
              </select>
              <select class="select" onchange="updateTrend('\${escapeHtml(selectedTag.id)}', 'glow', this.value)">
                \${['intense', 'soft', 'none'].map((g) => \`<option value="\${g}" \${selectedTag.glow === g ? 'selected' : ''}>\${g}</option>\`).join('')}
              </select>
              <select class="select" onchange="updateTrend('\${escapeHtml(selectedTag.id)}', 'style', this.value)">
                \${['pill', 'outline', 'solid', 'minimal'].map((s) => \`<option value="\${s}" \${selectedTag.style === s ? 'selected' : ''}>\${s}</option>\`).join('')}
              </select>
            </div>
          </div>
        \` : ''}
      </div>
    \`;
  } else if (activeTab === 'categories') {
    bodyHtml = \`
      <form class="card" onsubmit="addCategory(event)" style="display:flex;gap:8px">
        <input class="input" id="cat-name" required />
        <button class="btn btn-primary" type="submit">Add</button>
      </form>
      <div class="card">
        \${store.categories.length === 0 ? \`<p class="kpi-label">Empty</p>\` : store.categories.map((c) => \`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 0;border-bottom:1px solid var(--border)">
            <strong style="font-size:13px">\${escapeHtml(c.name)}</strong>
            <button class="btn btn-danger" onclick="deleteCategory('\${escapeHtml(c.id)}')">Delete</button>
          </div>
        \`).join('')}
      </div>
    \`;
  } else if (activeTab === 'background') {
    bodyHtml = \`
      <div class="card" style="display:flex;flex-direction:column;gap:14px">
        <h3>Website Background</h3>
        <div>
          <input class="input" type="file" accept="image/*" onchange="uploadBgImage(this.files[0])" />
          \${store.background.imageUrl ? \`<button class="btn btn-danger" style="margin-top:8px" onclick="removeBgImage()">Remove Image</button>\` : ''}
        </div>
        <div>
          <label class="kpi-label">Image Blur: <span class="font-mono">\${store.background.imageBlur}px</span></label>
          <input type="range" min="0" max="36" value="\${store.background.imageBlur}" style="width:100%" oninput="updateBg('imageBlur', Number(this.value))" />
        </div>
        <div class="grid-2">
          <div class="wheel-wrap">
            <label class="color-wheel">
              <span class="color-wheel-inner"><span class="color-wheel-dot" style="background:\${escapeHtml(store.background.color)}"></span></span>
              <input type="color" value="\${escapeHtml(store.background.color)}" oninput="updateBg('color', this.value.toUpperCase())" />
            </label>
            <span class="font-mono" style="font-size:12px">\${escapeHtml(store.background.color)}</span>
          </div>
          <select class="select" onchange="updateBg('texture', this.value)">
            \${['none', 'grid', 'dots', 'grain'].map((t) => \`<option value="\${t}" \${store.background.texture === t ? 'selected' : ''}>\${t}</option>\`).join('')}
          </select>
        </div>
      </div>
    \`;
  } else if (activeTab === 'branding') {
    bodyHtml = \`
      <form class="card" onsubmit="saveBranding(event)" style="display:flex;flex-direction:column;gap:12px">
        <h3>Website Branding</h3>
        <div class="grid-2">
          <div><label class="kpi-label">Website Brand Name</label><input class="input" id="b-name" value="\${escapeHtml(store.branding.siteName)}" required /></div>
          <div><label class="kpi-label">Website URL</label><input class="input" id="b-url" value="\${escapeHtml(store.branding.websiteUrl || '')}" /></div>
          <div><label class="kpi-label">Footer Copyright</label><input class="input" id="b-copy" value="\${escapeHtml(store.branding.footerCopyright)}" required /></div>
        </div>
        <div><button class="btn btn-primary" type="submit">Save &amp; Sync Branding</button></div>
      </form>
    \`;
  } else if (activeTab === 'ads') {
    bodyHtml = \`
      <form class="card" onsubmit="addAdUnit(event)" style="display:flex;flex-direction:column;gap:10px">
        <h3>Add Ad Unit</h3>
        <div class="grid-2">
          <div><label class="kpi-label">Name</label><input class="input" id="ad-name" required /></div>
          <div>
            <label class="kpi-label">Network</label>
            <select class="select" id="ad-net">
              <option value="Adsterra">Adsterra</option>
              <option value="Monetag">Monetag</option>
              <option value="AdSense">Google AdSense</option>
              <option value="Custom">Custom</option>
            </select>
          </div>
          <div>
            <label class="kpi-label">Placement</label>
            <select class="select" id="ad-place">
              <option value="header_top">Header Top</option>
              <option value="above_gallery">Above Gallery</option>
              <option value="in_feed">In-Feed</option>
              <option value="below_gallery">Below Gallery</option>
              <option value="footer_bottom">Footer Bottom</option>
            </select>
          </div>
          <div><label class="kpi-label">Height (px)</label><input class="input" id="ad-h" type="number" value="90" /></div>
        </div>
        <div><label class="kpi-label">Link</label><input class="input" id="ad-url" type="url" /></div>
        <div><label class="kpi-label">HTML / Script Code</label><textarea class="textarea" id="ad-code" rows="3"></textarea></div>
        <div><button class="btn btn-primary" type="submit">Add Ad</button></div>
      </form>

      <div class="card" style="display:flex;flex-direction:column;gap:8px">
        \${(store.ads || []).length === 0 ? \`<p class="kpi-label">Empty</p>\` : store.ads.map((a) => \`
          <div style="display:flex;justify-content:space-between;align-items:center;padding:6px 0;border-bottom:1px solid var(--border)">
            <span style="font-size:12px"><strong>\${escapeHtml(a.name)}</strong> · \${escapeHtml(a.network)} · \${escapeHtml(a.placement)}</span>
            <button class="btn btn-danger" onclick="deleteAdUnit('\${escapeHtml(a.id)}')">Delete</button>
          </div>
        \`).join('')}
      </div>
    \`;
  }

  const websiteHref = safeUrl(store.branding.websiteUrl);
  const showBack = activeTab !== 'overview' || tabHistory.length > 1;

  return \`
    <div class="app-shell">
      <aside class="sidebar">
        <div>
          <div class="brand-box">
            <div class="brand-mark">L</div>
            <div>
              <strong style="font-size:14px">\${escapeHtml(store.branding.siteName)}</strong>
              <div class="kpi-label">Admin Studio</div>
            </div>
          </div>
          <nav class="nav-list">
            \${[
              ['overview', 'Overview'],
              ['wallpapers', 'Wallpapers'],
              ['trending', 'Trending'],
              ['categories', 'Categories'],
              ['background', 'Background Studio'],
              ['branding', 'Branding & Theme'],
              ['ads', 'Ads Manager']
            ].map(([id, label]) => \`
              <button class="nav-btn \${activeTab === id ? 'active' : ''}" onclick="switchTab('\${id}')">\${label}</button>
            \`).join('')}
          </nav>
        </div>
      </aside>
      <div class="main-area">
        <header class="topbar">
          <div class="topbar-left">
            \${showBack ? \`<button class="btn" onclick="goBackTab()">← Back</button>\` : ''}
            <span class="kpi-label" style="font-size:13px;font-weight:600">\${escapeHtml(store.branding.siteName)}</span>
          </div>
          <div class="topbar-actions">
            \${websiteHref ? \`<a class="btn" href="\${escapeHtml(websiteHref)}" target="_blank" rel="noopener noreferrer">Site</a>\` : \`<button class="btn" onclick="switchView('website')">Site</button>\`}
            <button class="btn" onclick="toggleTheme()">Theme</button>
          </div>
        </header>
        <main class="content">\${bodyHtml}</main>
        <nav class="mobile-nav">
          \${[
            ['overview', 'Home'],
            ['wallpapers', 'Upload'],
            ['categories', 'Category'],
            ['trending', 'Trend'],
            ['background', 'Bg'],
            ['ads', 'Ads'],
            ['branding', 'Theme']
          ].map(([id, label]) => \`
            <button class="mobile-nav-btn \${activeTab === id ? 'active' : ''}" onclick="switchTab('\${id}')">\${label}</button>
          \`).join('')}
        </nav>
      </div>
    </div>
  \`;
}

function renderWebsiteGalleryHtml() {
  const q = websiteSearch.trim().toLowerCase();
  const filtered = store.wallpapers.filter((w) => {
    if (websiteCatFilter !== 'All' && w.category !== websiteCatFilter) return false;
    if (websiteTrendFilter && !(w.trendingTags || []).includes(websiteTrendFilter)) return false;
    if (q && !\`\${w.title} \${w.category}\`.toLowerCase().includes(q)) return false;
    return true;
  });

  return \`
      <div class="grid-3">
        \${filtered.length === 0 ? \`<div class="card"><p class="kpi-label">No wallpapers uploaded yet.</p></div>\` :
          filtered.slice(0, 6).map((w) => \`
            <article class="wall-card" onclick="openWallpaper('\${escapeHtml(w.id)}')">
              <div class="wall-thumb"><img src="\${safeUrl(w.imageUrl)}" alt="\${escapeHtml(w.title)}" loading="lazy" decoding="async" /></div>
              <div class="wall-body">
                <strong style="font-size:13px">\${escapeHtml(w.title)}</strong>
                <span class="kpi-label">\${escapeHtml(w.category || 'General')} · \${w.views || 0} views</span>
              </div>
            </article>
          \`).join('')}
      </div>

      \${renderAdSlots('in_feed')}

      \${filtered.length > 6 ? \`
        <div class="grid-3">
          \${filtered.slice(6).map((w) => \`
            <article class="wall-card" onclick="openWallpaper('\${escapeHtml(w.id)}')">
              <div class="wall-thumb"><img src="\${safeUrl(w.imageUrl)}" alt="\${escapeHtml(w.title)}" loading="lazy" decoding="async" /></div>
              <div class="wall-body">
                <strong style="font-size:13px">\${escapeHtml(w.title)}</strong>
                <span class="kpi-label">\${escapeHtml(w.category || 'General')} · \${w.views || 0} views</span>
              </div>
            </article>
          \`).join('')}
        </div>
      \` : ''}
  \`;
}

function renderWebsite() {
  recordWebsiteVisit();
  const modalItem = store.wallpapers.find((w) => w.id === modalWallpaperId);

  return \`
    <header class="topbar">
      <strong class="font-display">\${escapeHtml(store.branding.siteName)}</strong>
      <div class="topbar-actions">
        <button class="btn" onclick="toggleTheme()">Theme</button>
        <button class="btn btn-primary" onclick="switchView('admin')">Admin</button>
      </div>
    </header>
    <main class="content">
      \${renderAdSlots('header_top')}
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <input id="website-search-input" class="input" style="max-width:300px" value="\${escapeHtml(websiteSearch)}" oninput="setWebsiteSearch(this.value)" aria-label="Search" />
      </div>

      \${store.trendingTags.length > 0 ? \`
        <div class="trending-bar">
          \${store.trendingTags.map((t) => \`
            <button class="trend-tag \${t.highlighted ? 'anim-' + (t.animation || 'pulse') : ''} \${websiteTrendFilter === t.id ? 'active' : ''}"
              style="\${getTrendInlineStyle(t)}"
              onclick="toggleWebsiteTrend('\${escapeHtml(t.id)}')">
              \${escapeHtml(t.label)} \${t.highlighted && t.showBolt ? '⚡' : ''}
            </button>
          \`).join('')}
        </div>
      \` : ''}

      \${store.categories.length > 0 ? \`
        <div style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="btn \${websiteCatFilter === 'All' ? 'btn-primary' : ''}" onclick="setWebsiteCat('All')">All</button>
          \${store.categories.map((c) => \`
            <button class="btn \${websiteCatFilter === c.name ? 'btn-primary' : ''}" onclick="setWebsiteCat('\${escapeHtml(c.name)}')">\${escapeHtml(c.name)}</button>
          \`).join('')}
        </div>
      \` : ''}

      \${renderAdSlots('above_gallery')}

      <div id="website-gallery-wrap" style="display:flex;flex-direction:column;gap:14px">
        \${renderWebsiteGalleryHtml()}
      </div>

      \${renderAdSlots('below_gallery')}
    </main>
    \${renderAdSlots('footer_bottom')}
    <footer style="padding:18px 20px;border-top:1px solid var(--border);text-align:center" class="kpi-label">
      \${escapeHtml(store.branding.footerCopyright)}
    </footer>

    \${modalItem ? \`
      <div class="modal-backdrop" onclick="closeModal()">
        <div class="modal-box" onclick="event.stopPropagation()">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
            <button class="btn" onclick="closeModal()">← Back</button>
            <strong style="font-size:14px;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">\${escapeHtml(modalItem.title)}</strong>
            <button class="btn" onclick="closeModal()">✕</button>
          </div>
          <div class="wall-thumb"><img src="\${safeUrl(modalItem.imageUrl)}" alt="\${escapeHtml(modalItem.title)}" /></div>
          <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px">
            <span class="kpi-label">\${escapeHtml(modalItem.category || 'General')} · \${modalItem.views || 0} views</span>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button class="btn" onclick="triggerDownload('\${escapeHtml(modalItem.id)}', 1080, 1920)">Mobile HD</button>
              <button class="btn btn-primary" onclick="triggerDownload('\${escapeHtml(modalItem.id)}', 3840, 2160)">\${adGateLeft > 0 ? 'Wait ' + adGateLeft + 's...' : 'Download 4K'}</button>
            </div>
          </div>
        </div>
      </div>
    \` : ''}
  \`;
}

function render() {
  applyBackground();
  document.getElementById('app').innerHTML = viewMode === 'website' ? renderWebsite() : renderAdmin();
}

window.switchTab = (tab) => {
  if (tab !== activeTab) tabHistory.push(tab);
  activeTab = tab;
  render();
};
window.goBackTab = () => {
  if (tabHistory.length > 1) {
    tabHistory.pop();
    activeTab = tabHistory[tabHistory.length - 1] || 'overview';
  } else {
    activeTab = 'overview';
  }
  render();
};
window.switchView = (mode) => { viewMode = mode; render(); };
window.toggleTheme = () => { document.documentElement.classList.toggle('light'); };

window.addWallpaper = (e) => {
  e.preventDefault();
  const file = document.getElementById('w-file').files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    store.wallpapers.unshift({
      id: 'wall-' + Date.now(),
      title: document.getElementById('w-title').value.trim() || 'Untitled',
      category: document.getElementById('w-category').value.trim() || '',
      adSmartLink: document.getElementById('w-ad-link').value.trim(),
      adDelaySeconds: Math.min(60, Math.max(1, Number(document.getElementById('w-ad-sec').value) || 3)),
      imageUrl: String(reader.result || ''),
      views: 0
    });
    saveStore();
    render();
  };
  reader.readAsDataURL(file);
};

window.deleteWallpaper = (id) => {
  store.wallpapers = store.wallpapers.filter((w) => w.id !== id);
  saveStore();
  render();
};

window.openWallpaper = (id) => {
  const item = store.wallpapers.find((w) => w.id === id);
  if (item) {
    item.views = (item.views || 0) + 1;
    saveStore();
  }
  modalWallpaperId = id;
  render();
};

window.closeModal = () => {
  if (adGateTimer) { clearInterval(adGateTimer); adGateTimer = null; }
  adGateLeft = 0;
  modalWallpaperId = null;
  render();
};

function executeResizeDownload(item, width, height) {
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const scale = Math.max(width / img.width, height / img.height);
    const dw = img.width * scale;
    const dh = img.height * scale;
    ctx.drawImage(img, (width - dw) / 2, (height - dh) / 2, dw, dh);
    const link = document.createElement('a');
    link.download = \`\${item.title.replace(/\\s+/g, '-').toLowerCase()}-\${width}x\${height}.jpg\`;
    link.href = canvas.toDataURL('image/jpeg', 0.92);
    link.click();
  };
  img.src = item.imageUrl;
}

window.triggerDownload = (id, width, height) => {
  const item = store.wallpapers.find((w) => w.id === id);
  if (!item || adGateLeft > 0) return;
  const adUrl = safeUrl(item.adSmartLink);
  if (adUrl) {
    const a = document.createElement('a');
    a.href = adUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    a.remove();
    adGateLeft = item.adDelaySeconds || 3;
    render();
    adGateTimer = setInterval(() => {
      adGateLeft -= 1;
      if (adGateLeft <= 0) {
        clearInterval(adGateTimer);
        adGateTimer = null;
        adGateLeft = 0;
        executeResizeDownload(item, width, height);
      }
      render();
    }, 1000);
    return;
  }
  executeResizeDownload(item, width, height);
};

window.selectTrend = (id) => { selectedTrendId = id; render(); };
window.addTrendTag = (e) => {
  e.preventDefault();
  const label = document.getElementById('new-trend').value.trim();
  if (!label) return;
  const item = { id: 'trend-' + Date.now(), label, highlighted: false, color: '#EC4899', glow: 'soft', animation: 'pulse', style: 'pill', showBolt: true };
  store.trendingTags.push(item);
  selectedTrendId = item.id;
  saveStore();
  render();
};
window.deleteTrendTag = (id) => {
  store.trendingTags = store.trendingTags.filter((t) => t.id !== id);
  saveStore();
  render();
};
window.updateTrend = (id, key, val) => {
  const t = store.trendingTags.find((x) => x.id === id);
  if (t) t[key] = val;
  saveStore();
  render();
};

window.addCategory = (e) => {
  e.preventDefault();
  const name = document.getElementById('cat-name').value.trim();
  if (!name) return;
  store.categories.push({ id: 'cat-' + Date.now(), name });
  saveStore();
  render();
};
window.deleteCategory = (id) => {
  store.categories = store.categories.filter((c) => c.id !== id);
  saveStore();
  render();
};

window.uploadBgImage = (file) => {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    store.background.imageUrl = String(reader.result || '');
    saveStore();
    render();
  };
  reader.readAsDataURL(file);
};
window.removeBgImage = () => { store.background.imageUrl = ''; saveStore(); render(); };
window.updateBg = (key, val) => { store.background[key] = val; saveStore(); render(); };

window.saveBranding = (e) => {
  e.preventDefault();
  store.branding.siteName = document.getElementById('b-name').value.trim() || 'LITEWALLS';
  store.branding.websiteUrl = document.getElementById('b-url').value.trim();
  store.branding.footerCopyright = document.getElementById('b-copy').value.trim();
  saveStore();
  render();
};

window.addAdUnit = (e) => {
  e.preventDefault();
  store.ads.push({
    id: 'ad-' + Date.now(),
    name: document.getElementById('ad-name').value.trim() || 'Ad',
    network: document.getElementById('ad-net').value,
    placement: document.getElementById('ad-place').value,
    height: Number(document.getElementById('ad-h').value) || 90,
    smartLinkUrl: document.getElementById('ad-url').value.trim(),
    adCode: document.getElementById('ad-code').value.trim(),
    enabled: true
  });
  saveStore();
  render();
};
window.deleteAdUnit = (id) => {
  store.ads = store.ads.filter((a) => a.id !== id);
  saveStore();
  render();
};

window.toggleWebsiteTrend = (id) => { websiteTrendFilter = websiteTrendFilter === id ? '' : id; render(); };
window.setWebsiteCat = (name) => { websiteCatFilter = name; render(); };
window.setWebsiteSearch = (val) => {
  websiteSearch = val;
  const wrap = document.getElementById('website-gallery-wrap');
  if (wrap) {
    wrap.innerHTML = renderWebsiteGalleryHtml();
  } else {
    render();
  }
};

render();
`;
}

export function buildCleanStaticZipBuffer(branding: CleanExportBranding = {}): Buffer {
  return buildZipBuffer([
    { name: 'index.html', content: buildCleanIndexHtml(branding.siteName || 'LITEWALLS') },
    { name: 'style.css', content: CLEAN_STYLE_CSS },
    { name: 'app.js', content: buildCleanAppJs(branding) },
  ]);
}

const SKIP_DIR_NAMES = new Set([
  'node_modules',
  '.git',
  'data',
  'public',
  '.aistudio',
  'aistudio',
  '.vscode',
]);

function collectDirZipEntries(
  baseDir: string,
  relPrefix: string,
  out: ZipEntry[]
): void {
  if (!fs.existsSync(baseDir)) return;
  const items = fs.readdirSync(baseDir, { withFileTypes: true });
  items.sort((a, b) => a.name.localeCompare(b.name));

  for (const item of items) {
    if (SKIP_DIR_NAMES.has(item.name)) continue;
    if (item.name.startsWith('.env') && item.name !== '.env.example') continue;
    const fullPath = path.join(baseDir, item.name);
    const zipPath = relPrefix ? `${relPrefix}/${item.name}` : item.name;
    if (item.isDirectory()) {
      collectDirZipEntries(fullPath, zipPath, out);
    } else if (item.isFile()) {
      if (item.name.endsWith('.zip') || item.name.endsWith('.log')) continue;
      out.push({
        name: zipPath,
        content: fs.readFileSync(fullPath),
      });
    }
  }
}

export function buildCleanFullAppZipBuffer(rootDir: string): Buffer {
  const entries: ZipEntry[] = [];
  const rootFiles = [
    '.env.example',
    '.gitignore',
    'index.html',
    'metadata.json',
    'package.json',
    'server.ts',
    'serverExportZip.ts',
    'tsconfig.json',
    'vite.config.ts',
  ];

  for (const fileName of rootFiles) {
    const fullPath = path.join(rootDir, fileName);
    if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      entries.push({
        name: fileName,
        content: fs.readFileSync(fullPath),
      });
    }
  }

  collectDirZipEntries(path.join(rootDir, 'src'), 'src', entries);
  collectDirZipEntries(path.join(rootDir, 'dist'), 'dist', entries);

  entries.push({
    name: 'README.md',
    content: `# LITEWALLS — Clean Publishable Full App

This archive contains the complete LITEWALLS Admin Panel + Live Wallpaper Website with zero preloaded wallpapers, categories, trending tags, ads, or analytics data.

## Quick Start / Deploy
1. Install dependencies:
   npm install
2. Build production frontend (if modifying files):
   npm run build
3. Start server:
   NODE_ENV=production npx tsx server.ts
   (or for local development: npm run dev)

On first launch, open the Admin Panel to set your admin password and upload your own wallpapers, categories, trending tags, backgrounds, branding, and ads.
`,
  });

  return buildZipBuffer(entries);
}

