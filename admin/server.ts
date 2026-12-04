import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import { createClient } from '@supabase/supabase-js';
import type { NextFunction, Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import zlib from 'zlib';
import type {
  AdCategoryType,
  AdNetworkId,
  AdPlacementSlot,
  AdScheduleMode,
  BackgroundSettings,
  BrandAndThemeSettings,
  CategoryItem,
  DownloadSizePreset,
  FocalPoint,
  SectionIconKey,
  SectionOption,
  SiteAdUnit,
  SiteAnalytics,
  SiteStatePayload,
  TrendingTagItem,
  WallpaperItem,
} from './src/types.ts';
import { buildCleanFullAppZipBuffer } from './serverExportZip.ts';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const ROOT_DIR = process.cwd();
const DATA_DIR = path.resolve(ROOT_DIR, 'data');
const UPLOADS_DIR = path.resolve(DATA_DIR, 'uploads');
const STORE_PATH = path.resolve(DATA_DIR, 'store.json');
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const SUPABASE_URL = (process.env.SUPABASE_URL || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const SUPABASE_STORAGE_BUCKET = (process.env.SUPABASE_STORAGE_BUCKET || 'wallpaper-assets').trim();
const supabase = SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } })
  : null;

interface StoredAuth {
  adminSalt: string;
  adminHash: string;
  adminEpoch: number;
  siteLockEnabled: boolean;
  siteSalt: string;
  siteHash: string;
  siteEpoch: number;
}

interface StoreSchema {
  wallpapers: WallpaperItem[];
  categories: CategoryItem[];
  sections: SectionOption[];
  trendingTags: TrendingTagItem[];
  background: BackgroundSettings;
  branding: BrandAndThemeSettings;
  ads: SiteAdUnit[];
  auth: StoredAuth;
  analytics: SiteAnalytics;
  updatedAt: string;
}

interface TokenPayload {
  role: 'admin' | 'visitor';
  epoch: number;
  exp: number;
}

const DEFAULT_CATEGORIES: CategoryItem[] = [];

const DEFAULT_WALLPAPERS: WallpaperItem[] = [];

const DEFAULT_SECTIONS: SectionOption[] = [
  { id: 'recent', label: 'Recent', icon: 'home' },
  { id: 'popular', label: 'Popular', icon: 'flame' },
  { id: 'featured', label: 'Featured', icon: 'star' },
];

const DEFAULT_TRENDING_TAGS: TrendingTagItem[] = [];

const DEFAULT_BACKGROUND: BackgroundSettings = {
  mode: 'solid',
  darkColor: '#080A0A',
  lightColor: '#F8FAFC',
  accentGlowPrimary: '#10B5A5',
  accentGlowSecondary: '#0E7490',
  imageUrl: '',
  imageOpacity: 0.45,
  imageBlur: 12,
  scrimStrength: 0.72,
  patternOverlay: 'none',
  patternOpacity: 0.05,
  animateBackground: false,
};

const DEFAULT_BRANDING: BrandAndThemeSettings = {
  siteName: 'LITEWALLS',
  websiteUrl: '',
  logoStyle: 'prism',
  customLogoUrl: '',
  accentColor: '#10B5A5',
  defaultTheme: 'dark',
  cardRadius: 'balanced',
  hoverEffect: 'zoom',
  glassIntensity: 'medium',
  heroKicker: 'Curated 4K Ultra HD Archive',
  heroTitle: 'Precision-crafted wallpapers for modern displays.',
  heroSubtitle: 'Explore hand-selected AMOLED, automotive, anime, gaming, and architectural 4K artwork—calibrated for crisp OLED contrast and effortless downloading.',
  heroCtaLabel: 'Explore Gallery',
  featuredSectionTitle: 'Editorially Featured',
  gallerySectionTitle: 'Complete Wallpaper Collection',
  footerTagline: 'Crafted for 4K, 5K, and OLED displays.',
  footerCopyright: '© 2026 LITEWALLS Studio. All rights reserved.',
  navLinks: [
    { id: 'nav-gallery', label: 'Gallery', target: '#gallery', visible: true },
    { id: 'nav-featured', label: 'Featured', target: '#featured', visible: true },
    { id: 'nav-categories', label: 'Categories', target: '#categories', visible: true },
    { id: 'nav-saved', label: 'Saved', target: '#saved', visible: true },
  ],
};

function createDefaultStore(): StoreSchema {
  return {
    wallpapers: structuredClone(DEFAULT_WALLPAPERS),
    categories: structuredClone(DEFAULT_CATEGORIES),
    sections: structuredClone(DEFAULT_SECTIONS),
    trendingTags: structuredClone(DEFAULT_TRENDING_TAGS),
    background: structuredClone(DEFAULT_BACKGROUND),
    branding: structuredClone(DEFAULT_BRANDING),
    ads: [],
    auth: {
      adminSalt: '',
      adminHash: '',
      adminEpoch: 1,
      siteLockEnabled: false,
      siteSalt: '',
      siteHash: '',
      siteEpoch: 1,
    },
    analytics: {
      totalSiteViews: 0,
      dailyViews: {},
    },
    updatedAt: new Date().toISOString(),
  };
}

function ensureDirectories(): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

function sanitizeDailyViewsMap(raw: unknown): Record<string, number> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<string, number> = {};
  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    if (/^\d{4}-\d{2}-\d{2}$/.test(key) && typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      result[key] = Math.floor(val);
    }
  }
  return result;
}

function loadStore(): StoreSchema {
  ensureDirectories();
  if (!fs.existsSync(STORE_PATH)) {
    const initial = createDefaultStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(initial, null, 2), 'utf8');
    return initial;
  }
  try {
    const raw = fs.readFileSync(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const defaults = createDefaultStore();
    const wallpapers = Array.isArray(parsed.wallpapers)
      ? parsed.wallpapers.map((w) => ({
          ...w,
          views: typeof w.views === 'number' && Number.isFinite(w.views) ? w.views : 0,
          tags: Array.isArray(w.tags) ? w.tags.filter((t): t is string => typeof t === 'string') : [],
          adSmartLink: typeof w.adSmartLink === 'string' ? w.adSmartLink : '',
          adDelaySeconds:
            typeof w.adDelaySeconds === 'number' && Number.isFinite(w.adDelaySeconds)
              ? Math.min(60, Math.max(1, Math.round(w.adDelaySeconds)))
              : 3,
          photoAdSmartLink: typeof w.photoAdSmartLink === 'string' ? w.photoAdSmartLink : '',
          photoAdDelaySeconds:
            typeof w.photoAdDelaySeconds === 'number' && Number.isFinite(w.photoAdDelaySeconds)
              ? Math.min(60, Math.max(1, Math.round(w.photoAdDelaySeconds)))
              : 3,
        }))
      : defaults.wallpapers;
    return {
      wallpapers,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      sections: Array.isArray(parsed.sections) ? parsed.sections : defaults.sections,
      trendingTags: Array.isArray(parsed.trendingTags) ? parsed.trendingTags : defaults.trendingTags,
      background: { ...defaults.background, ...(parsed.background || {}) },
      branding: { ...defaults.branding, ...(parsed.branding || {}) },
      ads: Array.isArray(parsed.ads)
        ? parsed.ads.map((a) => ({
            ...a,
            adCode: typeof a.adCode === 'string' ? a.adCode : '',
            smartLinkUrl: typeof a.smartLinkUrl === 'string' ? a.smartLinkUrl : '',
            bannerImageUrl: typeof a.bannerImageUrl === 'string' ? a.bannerImageUrl : '',
            bannerWidth:
              typeof a.bannerWidth === 'number' && Number.isFinite(a.bannerWidth) ? a.bannerWidth : 0,
            bannerHeight:
              typeof a.bannerHeight === 'number' && Number.isFinite(a.bannerHeight) ? a.bannerHeight : 0,
            enabled: a.enabled !== false,
            initialDelaySeconds:
              typeof a.initialDelaySeconds === 'number' && Number.isFinite(a.initialDelaySeconds)
                ? Math.min(3600, Math.max(0, Math.round(a.initialDelaySeconds)))
                : 0,
            repeatIntervalSeconds:
              typeof a.repeatIntervalSeconds === 'number' && Number.isFinite(a.repeatIntervalSeconds)
                ? Math.min(86400, Math.max(5, Math.round(a.repeatIntervalSeconds)))
                : 60,
            autoHideSeconds:
              typeof a.autoHideSeconds === 'number' && Number.isFinite(a.autoHideSeconds)
                ? Math.min(600, Math.max(0, Math.round(a.autoHideSeconds)))
                : 0,
            impressions:
              typeof a.impressions === 'number' && Number.isFinite(a.impressions)
                ? Math.max(0, Math.floor(a.impressions))
                : 0,
          }))
        : defaults.ads,
      auth: { ...defaults.auth, ...(parsed.auth || {}) },
      analytics: {
        totalSiteViews:
          typeof parsed.analytics?.totalSiteViews === 'number' && Number.isFinite(parsed.analytics.totalSiteViews)
            ? Math.max(0, Math.floor(parsed.analytics.totalSiteViews))
            : 0,
        dailyViews: sanitizeDailyViewsMap(parsed.analytics?.dailyViews),
      },
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : defaults.updatedAt,
    };
  } catch {
    const fallback = createDefaultStore();
    fs.writeFileSync(STORE_PATH, JSON.stringify(fallback, null, 2), 'utf8');
    return fallback;
  }
}

let store: StoreSchema = loadStore();

const sseClients = new Set<Response>();

let persistTimer: NodeJS.Timeout | null = null;
let persistInFlight = false;
let persistQueued = false;

async function writeStoreAsync(): Promise<void> {
  if (persistInFlight) {
    persistQueued = true;
    return;
  }
  persistInFlight = true;
  try {
    do {
      persistQueued = false;
      const serialized = JSON.stringify(store);
      if (supabase) {
        const { error } = await supabase.from('litewalls_app_state').upsert({
          id: 'primary',
          state: JSON.parse(serialized),
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
        if (error) throw error;
      } else {
        const tempPath = `${STORE_PATH}.tmp`;
        await fs.promises.writeFile(tempPath, serialized, 'utf8');
        await fs.promises.rename(tempPath, STORE_PATH);
      }
    } while (persistQueued);
  } catch (error) {
    console.error('Could not persist LITEWALLS state:', error);
  } finally {
    persistInFlight = false;
  }
}

async function hydrateStoreFromSupabase(): Promise<void> {
  if (!supabase) return;
  const { data, error } = await supabase
    .from('litewalls_app_state')
    .select('state')
    .eq('id', 'primary')
    .maybeSingle();
  if (error) throw error;
  if (data?.state && typeof data.state === 'object') {
    const parsed = data.state as Partial<StoreSchema>;
    const defaults = createDefaultStore();
    store = {
      ...defaults,
      ...parsed,
      wallpapers: Array.isArray(parsed.wallpapers) ? parsed.wallpapers : defaults.wallpapers,
      categories: Array.isArray(parsed.categories) ? parsed.categories : defaults.categories,
      sections: Array.isArray(parsed.sections) ? parsed.sections : defaults.sections,
      trendingTags: Array.isArray(parsed.trendingTags) ? parsed.trendingTags : defaults.trendingTags,
      background: { ...defaults.background, ...(parsed.background || {}) },
      branding: { ...defaults.branding, ...(parsed.branding || {}) },
      ads: Array.isArray(parsed.ads) ? parsed.ads : defaults.ads,
      auth: { ...defaults.auth, ...(parsed.auth || {}) },
      analytics: { ...defaults.analytics, ...(parsed.analytics || {}) },
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : defaults.updatedAt,
    };
  } else {
    const { error: seedError } = await supabase.from('litewalls_app_state').insert({
      id: 'primary', state: store, updated_at: new Date().toISOString(),
    });
    if (seedError && !String(seedError.code || '').includes('23505')) throw seedError;
  }
}

function flushStoreSync(): void {
  if (persistTimer) {
    clearTimeout(persistTimer);
    persistTimer = null;
  }
  try {
    const tempPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tempPath, JSON.stringify(store), 'utf8');
    fs.renameSync(tempPath, STORE_PATH);
  } catch {
    // Ignore shutdown flush error
  }
}

function scheduleDiskPersist(immediate = false): void {
  if (immediate) {
    if (persistTimer) {
      clearTimeout(persistTimer);
      persistTimer = null;
    }
    void writeStoreAsync();
    return;
  }
  if (persistTimer) return;
  persistTimer = setTimeout(() => {
    persistTimer = null;
    void writeStoreAsync();
  }, 300);
}

for (const sig of ['SIGINT', 'SIGTERM'] as const) {
  process.once(sig, () => {
    flushStoreSync();
    process.exit(0);
  });
}

function saveAndBroadcast(
  extraEvent?: { name: string; data: Record<string, unknown> },
  options?: { metricsOnly?: boolean }
): void {
  store.updatedAt = new Date().toISOString();
  scheduleDiskPersist(!options?.metricsOnly);

  const primaryEvent = options?.metricsOnly ? 'metrics_updated' : 'state_updated';
  const payload = `event: ${primaryEvent}\ndata: ${JSON.stringify({ updatedAt: store.updatedAt })}\n\n`;
  const extraPayload = extraEvent
    ? `event: ${extraEvent.name}\ndata: ${JSON.stringify({ ...extraEvent.data, updatedAt: store.updatedAt })}\n\n`
    : '';

  for (const client of sseClients) {
    try {
      client.write(payload);
      if (extraPayload) {
        client.write(extraPayload);
      }
    } catch {
      sseClients.delete(client);
    }
  }
}

function getEnvAdminPasscode(): string {
  return (process.env.ADMIN_PASSCODE || '').trim();
}

function isAdminPasswordConfigured(): boolean {
  return getEnvAdminPasscode().length > 0 || Boolean(store.auth.adminHash && store.auth.adminSalt);
}

function hashPassword(password: string): { salt: string; hash: string } {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash };
}

function verifyScryptPassword(password: string, salt: string, expectedHashHex: string): boolean {
  if (!salt || !expectedHashHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function verifyConstantTimeString(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(role: 'admin' | 'visitor', epoch: number): string {
  const payload: TokenPayload = {
    role,
    epoch,
    exp: Date.now() + 1000 * 60 * 60 * 12,
  };
  const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(token: string | undefined): TokenPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const bufSig = Buffer.from(sig);
  const bufExpected = Buffer.from(expectedSig);
  if (bufSig.length !== bufExpected.length || !crypto.timingSafeEqual(bufSig, bufExpected)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as TokenPayload;
    if (!decoded || typeof decoded.exp !== 'number' || decoded.exp < Date.now()) {
      return null;
    }
    if (decoded.role === 'admin' && decoded.epoch !== store.auth.adminEpoch) {
      return null;
    }
    if (decoded.role === 'visitor' && decoded.epoch !== store.auth.siteEpoch) {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function extractBearer(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (typeof header === 'string' && header.startsWith('Bearer ')) {
    return header.slice(7).trim();
  }
  return undefined;
}

function isValidAdminRequest(req: Request): boolean {
  const payload = verifyToken(extractBearer(req));
  return payload?.role === 'admin';
}

function isValidVisitorOrAdmin(req: Request): boolean {
  const bearer = extractBearer(req);
  const token = verifyToken(bearer);
  if (token?.role === 'admin' || token?.role === 'visitor') {
    return true;
  }
  const visitorHeader = req.headers['x-site-token'];
  if (typeof visitorHeader === 'string') {
    const visitorToken = verifyToken(visitorHeader);
    if (visitorToken?.role === 'visitor' || visitorToken?.role === 'admin') {
      return true;
    }
  }
  return false;
}

function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  if (!isValidAdminRequest(req)) {
    res.status(401).json({ error: 'Admin authentication required.' });
    return;
  }
  next();
}

// In-memory sliding window rate limiter for auth endpoints
const authAttempts = new Map<string, { count: number; resetAt: number }>();

function checkAuthRateLimit(req: Request, res: Response): boolean {
  const key = req.ip || 'unknown';
  const now = Date.now();
  const entry = authAttempts.get(key);
  if (!entry || entry.resetAt < now) {
    authAttempts.set(key, { count: 1, resetAt: now + 10 * 60 * 1000 });
    return true;
  }
  entry.count += 1;
  if (entry.count > 25) {
    res.status(429).json({ error: 'Too many authentication attempts. Please wait a few minutes.' });
    return false;
  }
  return true;
}

function sanitizeImageUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/src/assets/images/') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeExternalWebsiteUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (!trimmed) return '';
  const candidate = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(candidate);
    if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && parsed.hostname.includes('.')) {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

function sanitizeHex(value: unknown, fallback: string): string {
  if (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value.trim())) {
    return value.trim().toUpperCase();
  }
  return fallback;
}

function sanitizeText(value: unknown, fallback: string, maxLen = 200): string {
  if (typeof value !== 'string') return fallback;
  const cleaned = value.trim().slice(0, maxLen);
  return cleaned || fallback;
}

function detectImageExtension(buffer: Buffer): { ext: string; mime: string } | null {
  if (buffer.length < 12) return null;
  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47) {
    return { ext: 'png', mime: 'image/png' };
  }
  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }
  // WEBP: RIFF....WEBP
  if (
    buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
    buffer.subarray(8, 12).toString('ascii') === 'WEBP'
  ) {
    return { ext: 'webp', mime: 'image/webp' };
  }
  // AVIF: ....ftypavif or ....ftypavis
  if (buffer.subarray(4, 8).toString('ascii') === 'ftyp') {
    const brand = buffer.subarray(8, 12).toString('ascii');
    if (brand === 'avif' || brand === 'avis' || brand === 'mif1') {
      return { ext: 'avif', mime: 'image/avif' };
    }
  }
  return null;
}

function getRequestBaseUrl(req: Request): string {
  const protoRaw = req.headers['x-forwarded-proto'];
  const proto =
    typeof protoRaw === 'string' && (protoRaw.split(',')[0].trim() === 'https' || protoRaw.split(',')[0].trim() === 'http')
      ? protoRaw.split(',')[0].trim()
      : req.protocol || 'http';
  const host = req.get('x-forwarded-host') || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`;
}

function toAbsoluteUrl(url: string, baseUrl: string): string {
  if (!url) return '';
  if (url.startsWith('http://') || url.startsWith('https://')) return url;
  if (url.startsWith('/')) return `${baseUrl}${url}`;
  return url;
}

function buildPublicState(req: Request, options?: { absoluteUrls?: boolean }): SiteStatePayload {
  const adminConfigured = isAdminPasswordConfigured();
  const envOverride = getEnvAdminPasscode().length > 0;
  const siteLock = store.auth.siteLockEnabled && Boolean(store.auth.siteHash);
  const isAdmin = isValidAdminRequest(req);
  const isVisitorUnlocked = isAdmin || !siteLock || isValidVisitorOrAdmin(req);
  const baseUrl = options?.absoluteUrls ? getRequestBaseUrl(req) : '';

  const visibleWallpapers = isAdmin
    ? store.wallpapers
    : isVisitorUnlocked
      ? store.wallpapers.filter((w) => w.published !== false)
      : [];

  const mapUrl = (u: string) => (baseUrl ? toAbsoluteUrl(u, baseUrl) : u);

  return {
    locked: !isVisitorUnlocked,
    wallpapers: visibleWallpapers.map((w) => ({
      ...w,
      views: typeof w.views === 'number' ? w.views : 0,
      imageUrl: mapUrl(w.imageUrl),
    })),
    categories: isAdmin
      ? [...store.categories].sort((a, b) => a.order - b.order)
      : isVisitorUnlocked
        ? store.categories.filter((c) => c.visible).sort((a, b) => a.order - b.order)
        : [],
    sections: store.sections,
    trendingTags: isAdmin
      ? [...store.trendingTags].sort((a, b) => a.order - b.order)
      : isVisitorUnlocked
        ? store.trendingTags.filter((t) => t.visible).sort((a, b) => a.order - b.order)
        : [],
    background: {
      ...store.background,
      imageUrl: mapUrl(store.background.imageUrl),
    },
    branding: {
      ...store.branding,
      customLogoUrl: mapUrl(store.branding.customLogoUrl),
    },
    security: {
      adminPasswordConfigured: adminConfigured,
      adminUsingEnvPasscode: envOverride,
      siteLockEnabled: siteLock,
      siteUnlocked: isVisitorUnlocked,
    },
    ads: isAdmin
      ? store.ads
      : isVisitorUnlocked
        ? store.ads.filter((a) => a.enabled)
        : [],
    ...(isAdmin ? { analytics: store.analytics } : {}),
    updatedAt: store.updatedAt,
  };
}

function maybeCleanupUnusedUpload(imageUrl: string): void {
  if (!imageUrl.startsWith('/uploads/')) return;
  const usedInWallpapers = store.wallpapers.some((w) => w.imageUrl === imageUrl);
  const usedInBg = store.background.imageUrl === imageUrl;
  const usedInLogo = store.branding.customLogoUrl === imageUrl;
  if (usedInWallpapers || usedInBg || usedInLogo) return;

  const filename = path.basename(imageUrl);
  const resolved = path.resolve(UPLOADS_DIR, filename);
  if (resolved.startsWith(UPLOADS_DIR + path.sep) && fs.existsSync(resolved)) {
    try {
      fs.unlinkSync(resolved);
    } catch {
      // Ignore cleanup errors
    }
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.set('trust proxy', 1);

  // Lightweight built-in gzip compression for API & text responses (> 1 KB)
  app.use((req, res, next) => {
    const acceptEncoding = String(req.headers['accept-encoding'] || '');
    if (!acceptEncoding.includes('gzip') || req.path === '/api/events') {
      next();
      return;
    }

    const origJson = res.json.bind(res);
    res.json = ((body: unknown) => {
      const jsonStr = JSON.stringify(body);
      if (jsonStr.length < 1024) {
        return origJson(body);
      }
      zlib.gzip(Buffer.from(jsonStr, 'utf8'), { level: 6 }, (err, compressed) => {
        if (err || res.headersSent) {
          if (!res.headersSent) origJson(body);
          return;
        }
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        res.setHeader('Content-Encoding', 'gzip');
        res.setHeader('Vary', 'Accept-Encoding');
        res.setHeader('Content-Length', String(compressed.length));
        res.end(compressed);
      });
      return res;
    }) as typeof res.json;

    next();
  });

  // Large JSON limit specifically for base64 image upload endpoint
  app.use('/api/upload', express.json({ limit: '28mb' }));
  app.use(express.json({ limit: '2mb' }));

  // Public read-only CORS helper (never applied to /api/admin/* or /api/auth/*)
  const applyPublicReadCors = (_req: Request, res: Response, next: NextFunction): void => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, X-Site-Token');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    if (_req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }
    next();
  };

  // Serve uploaded files safely with cross-origin asset access for connected websites
  app.use(
    '/uploads',
    applyPublicReadCors,
    express.static(UPLOADS_DIR, { maxAge: '7d' })
  );

  // SSE live updates stream (accessible by both Admin Panel and connected Website)
  app.get('/api/events', applyPublicReadCors, (req, res) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    res.write(`event: connected\ndata: ${JSON.stringify({ updatedAt: store.updatedAt })}\n\n`);
    sseClients.add(res);

    const heartbeat = setInterval(() => {
      try {
        res.write(': keepalive\n\n');
      } catch {
        clearInterval(heartbeat);
        sseClients.delete(res);
      }
    }, 25000);

    req.on('close', () => {
      clearInterval(heartbeat);
      sseClients.delete(res);
    });
  });

  // Same-origin / app state
  app.get('/api/state', (req, res) => {
    res.json(buildPublicState(req));
  });

  // Download complete clean LITEWALLS full-stack app bundle as a real .zip file (no uploaded content or user store data)
  app.get('/api/export-clean-zip', applyPublicReadCors, (_req, res) => {
    const zipBuffer = buildCleanFullAppZipBuffer(ROOT_DIR);
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Content-Disposition', 'attachment; filename="litewalls-full-app-clean.zip"');
    res.setHeader('Content-Length', String(zipBuffer.length));
    res.send(zipBuffer);
  });

  // Public cross-origin Website Sync Feed (absolute image URLs, respects siteLockEnabled)
  app.use(['/api/public/feed', '/api/public/state'], applyPublicReadCors);
  app.get(['/api/public/feed', '/api/public/state'], (req, res) => {
    const payload = buildPublicState(req, { absoluteUrls: true });
    res.json({
      locked: payload.locked,
      wallpapers: payload.wallpapers,
      categories: payload.categories,
      sections: payload.sections,
      trendingTags: payload.trendingTags,
      background: payload.background,
      branding: payload.branding,
      ads: payload.ads || [],
      updatedAt: payload.updatedAt,
    });
  });

  // Visitor unlock when site-wide password lock is enabled
  app.post('/api/site-unlock', (req, res) => {
    if (!checkAuthRateLimit(req, res)) return;
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!store.auth.siteLockEnabled || !store.auth.siteHash) {
      const token = signToken('visitor', store.auth.siteEpoch);
      res.json({ token, state: buildPublicState(req) });
      return;
    }
    const ok = verifyScryptPassword(password, store.auth.siteSalt, store.auth.siteHash);
    if (!ok) {
      res.status(401).json({ error: 'Incorrect website password.' });
      return;
    }
    const token = signToken('visitor', store.auth.siteEpoch);
    // Attach token directly so buildPublicState sees it unlocked
    req.headers.authorization = `Bearer ${token}`;
    res.json({ token, state: buildPublicState(req) });
  });

  // First-run atomic admin password setup (only available when no env passcode and no stored admin hash exist)
  app.post('/api/auth/setup', (req, res) => {
    if (!checkAuthRateLimit(req, res)) return;
    if (isAdminPasswordConfigured()) {
      res.status(409).json({ error: 'Admin password is already configured.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(password);
    store.auth.adminSalt = salt;
    store.auth.adminHash = hash;
    store.auth.adminEpoch += 1;
    saveAndBroadcast();

    const token = signToken('admin', store.auth.adminEpoch);
    req.headers.authorization = `Bearer ${token}`;
    res.json({ token, state: buildPublicState(req) });
  });

  // Admin login
  app.post('/api/auth/login', (req, res) => {
    if (!checkAuthRateLimit(req, res)) return;
    if (!isAdminPasswordConfigured()) {
      res.status(400).json({ error: 'Admin password is not configured yet.' });
      return;
    }
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const envPass = getEnvAdminPasscode();
    const ok = envPass.length > 0
      ? verifyConstantTimeString(password, envPass)
      : verifyScryptPassword(password, store.auth.adminSalt, store.auth.adminHash);

    if (!ok) {
      res.status(401).json({ error: 'Incorrect admin password.' });
      return;
    }
    const token = signToken('admin', store.auth.adminEpoch);
    req.headers.authorization = `Bearer ${token}`;
    res.json({ token, state: buildPublicState(req) });
  });

  // Verify existing in-memory admin session
  app.get('/api/auth/session', (req, res) => {
    if (!isValidAdminRequest(req)) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.json({ authenticated: true, state: buildPublicState(req) });
  });

  // Change admin password
  app.post('/api/auth/change-password', requireAdmin, (req, res) => {
    if (getEnvAdminPasscode().length > 0) {
      res.status(400).json({
        error: 'Admin passcode is currently controlled by the server ADMIN_PASSCODE environment variable.',
      });
      return;
    }
    const currentPassword = typeof req.body?.currentPassword === 'string' ? req.body.currentPassword : '';
    const newPassword = typeof req.body?.newPassword === 'string' ? req.body.newPassword : '';
    if (!verifyScryptPassword(currentPassword, store.auth.adminSalt, store.auth.adminHash)) {
      res.status(401).json({ error: 'Current password is incorrect.' });
      return;
    }
    if (newPassword.length < 6 || newPassword.length > 128) {
      res.status(400).json({ error: 'New password must be between 6 and 128 characters.' });
      return;
    }
    const { salt, hash } = hashPassword(newPassword);
    store.auth.adminSalt = salt;
    store.auth.adminHash = hash;
    store.auth.adminEpoch += 1;
    saveAndBroadcast();

    const token = signToken('admin', store.auth.adminEpoch);
    req.headers.authorization = `Bearer ${token}`;
    res.json({ token, state: buildPublicState(req) });
  });

  // Configure optional whole-website visitor lock
  app.put('/api/admin/site-lock', requireAdmin, (req, res) => {
    const enabled = Boolean(req.body?.enabled);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (enabled) {
      if (password.length > 0) {
        if (password.length < 4 || password.length > 128) {
          res.status(400).json({ error: 'Website password must be between 4 and 128 characters.' });
          return;
        }
        const { salt, hash } = hashPassword(password);
        store.auth.siteSalt = salt;
        store.auth.siteHash = hash;
      } else if (!store.auth.siteHash) {
        res.status(400).json({ error: 'Please provide a website password before enabling site lock.' });
        return;
      }
      store.auth.siteLockEnabled = true;
      store.auth.siteEpoch += 1;
    } else {
      store.auth.siteLockEnabled = false;
      store.auth.siteEpoch += 1;
    }

    saveAndBroadcast();
    res.json({ state: buildPublicState(req) });
  });

  // Upload raster image file safely
  app.post('/api/upload', requireAdmin, async (req, res) => {
    const dataBase64 = typeof req.body?.dataBase64 === 'string' ? req.body.dataBase64 : '';
    if (!dataBase64) {
      res.status(400).json({ error: 'No image data provided.' });
      return;
    }
    const cleanBase64 = dataBase64.replace(/^data:[^;]+;base64,/, '');
    let buffer: Buffer;
    try {
      buffer = Buffer.from(cleanBase64, 'base64');
    } catch {
      res.status(400).json({ error: 'Invalid base64 image payload.' });
      return;
    }
    if (buffer.length === 0 || buffer.length > 20 * 1024 * 1024) {
      res.status(400).json({ error: 'Image size must be under 20 MB.' });
      return;
    }
    const detected = detectImageExtension(buffer);
    if (!detected) {
      res.status(400).json({ error: 'Unsupported file format. Please upload PNG, JPG, WEBP, or AVIF images.' });
      return;
    }

    const safeFilename = `${crypto.randomUUID()}.${detected.ext}`;
    let imageUrl = '';
    if (supabase) {
      const { error } = await supabase.storage.from(SUPABASE_STORAGE_BUCKET).upload(safeFilename, buffer, {
        contentType: detected.mime, upsert: false, cacheControl: '31536000',
      });
      if (error) {
        res.status(500).json({ error: `Supabase Storage upload failed: ${error.message}` });
        return;
      }
      imageUrl = supabase.storage.from(SUPABASE_STORAGE_BUCKET).getPublicUrl(safeFilename).data.publicUrl;
    } else {
      const targetPath = path.resolve(UPLOADS_DIR, safeFilename);
      if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
        res.status(400).json({ error: 'Invalid destination path.' });
        return;
      }
      fs.writeFileSync(targetPath, buffer);
      imageUrl = `/uploads/${safeFilename}`;
    }
    const sizeMb = `${(buffer.length / (1024 * 1024)).toFixed(1)} MB`;
    res.json({ url: imageUrl, mimeType: detected.mime, fileSize: sizeMb });
  });

  // Helper to sanitize download size presets
  const sanitizeFocalPoint = (val: unknown, fallback: FocalPoint = 'center'): FocalPoint => {
    if (val === 'top' || val === 'bottom' || val === 'left' || val === 'right' || val === 'center') {
      return val;
    }
    return fallback;
  };

  const SERVER_DEFAULT_DOWNLOAD_SIZES: DownloadSizePreset[] = [
    { id: 'size-4k-16-9', label: '4K Ultra HD', width: 3840, height: 2160, aspectRatio: '16:9', enabled: true },
    { id: 'size-2k-16-9', label: '2K QHD Desktop', width: 2560, height: 1440, aspectRatio: '16:9', enabled: true },
    { id: 'size-fhd-16-9', label: 'Full HD 1080p', width: 1920, height: 1080, aspectRatio: '16:9', enabled: true },
    { id: 'size-uw-21-9', label: 'Ultrawide 21:9', width: 3440, height: 1440, aspectRatio: '21:9', enabled: true },
    { id: 'size-mob-4k', label: 'Mobile 4K', width: 2160, height: 3840, aspectRatio: '9:16', enabled: true },
    { id: 'size-mob-hd', label: 'Mobile Full HD', width: 1080, height: 1920, aspectRatio: '9:16', enabled: true },
    { id: 'size-tab-4-3', label: 'Tablet / 4:3', width: 2880, height: 2160, aspectRatio: '4:3', enabled: true },
    { id: 'size-sq-1-1', label: 'Square 1:1', width: 2160, height: 2160, aspectRatio: '1:1', enabled: true },
  ];

  const sanitizeDownloadSizes = (raw: unknown): DownloadSizePreset[] => {
    if (!Array.isArray(raw) || raw.length === 0) {
      return SERVER_DEFAULT_DOWNLOAD_SIZES.map((p) => ({ ...p }));
    }
    return raw.slice(0, 16).map((item, idx) => {
      const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
      const width = Math.min(7680, Math.max(120, Number(obj.width) || 1920));
      const height = Math.min(7680, Math.max(120, Number(obj.height) || 1080));
      return {
        id: sanitizeText(obj.id, `size-${idx}-${width}x${height}`, 40),
        label: sanitizeText(obj.label, `${width} × ${height}`, 40),
        width,
        height,
        aspectRatio: sanitizeText(obj.aspectRatio, '16:9', 16),
        enabled: obj.enabled !== false,
      };
    });
  };

  const sanitizeWallpaperSections = (raw: unknown): string[] => {
    if (!Array.isArray(raw)) return [];
    const validIds = new Set(store.sections.map((s) => s.id));
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().slice(0, 40);
      if (clean && validIds.has(clean) && !seen.has(clean)) {
        seen.add(clean);
        result.push(clean);
      }
    }
    return result;
  };

  const sanitizeWallpaperTrendingTags = (raw: unknown): string[] => {
    if (!Array.isArray(raw)) return [];
    const validIds = new Set(store.trendingTags.map((t) => t.id));
    const seen = new Set<string>();
    const result: string[] = [];
    for (const item of raw) {
      if (typeof item !== 'string') continue;
      const clean = item.trim().slice(0, 60);
      if (clean && validIds.has(clean) && !seen.has(clean)) {
        seen.add(clean);
        result.push(clean);
      }
    }
    return result;
  };

  const sanitizeWallpaperTags = (raw: unknown): string[] => {
    const items = Array.isArray(raw)
      ? raw
      : typeof raw === 'string'
        ? raw.split(',')
        : [];
    const seen = new Set<string>();
    const result: string[] = [];
    for (const entry of items) {
      if (typeof entry !== 'string') continue;
      const clean = entry.replace(/^#+/, '').replace(/\s+/g, ' ').trim().slice(0, 32);
      const lower = clean.toLowerCase();
      if (clean && !seen.has(lower)) {
        seen.add(lower);
        result.push(clean);
        if (result.length >= 15) break;
      }
    }
    return result;
  };

  const sanitizeExternalAdUrl = (raw: unknown): string => {
    if (typeof raw !== 'string') return '';
    const trimmed = raw.trim().slice(0, 500);
    if (!trimmed) return '';
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        return parsed.toString();
      }
    } catch {
      return '';
    }
    return '';
  };

  const sanitizeAdDelaySeconds = (raw: unknown, fallback = 3): number => {
    const num = Number(raw);
    if (!Number.isFinite(num)) return fallback;
    return Math.min(60, Math.max(1, Math.round(num)));
  };

  // Admin: Create wallpaper
  app.post('/api/admin/wallpapers', requireAdmin, (req, res) => {
    const body = req.body || {};
    const imageUrl = sanitizeImageUrl(body.imageUrl);
    if (!imageUrl) {
      res.status(400).json({ error: 'A valid uploaded image or https:// image URL is required.' });
      return;
    }

    const orientation =
      body.orientation === 'portrait' || body.orientation === 'square'
        ? body.orientation
        : 'landscape';

    const paletteRaw = Array.isArray(body.palette) ? body.palette : [];
    const palette = paletteRaw
      .slice(0, 4)
      .map((c: unknown) => sanitizeHex(c, '#10B5A5'));

    const originalWidth = Math.max(100, Number(body.originalWidth) || 3840);
    const originalHeight = Math.max(100, Number(body.originalHeight) || 2160);
    const sections = sanitizeWallpaperSections(body.sections);
    const trendingTags = sanitizeWallpaperTrendingTags(body.trendingTags);
    const hasFeaturedSection = sections.includes('featured');
    const isFeatured = hasFeaturedSection || Boolean(body.featured);
    if (isFeatured && store.sections.some((s) => s.id === 'featured') && !hasFeaturedSection) {
      sections.push('featured');
    }

    const item: WallpaperItem = {
      id: `wall-${crypto.randomUUID().slice(0, 8)}`,
      title: sanitizeText(body.title, 'Untitled Wallpaper', 80),
      category: sanitizeText(body.category, store.categories[0]?.name || 'General', 40),
      imageUrl,
      resolution: sanitizeText(body.resolution, `${originalWidth} × ${originalHeight}`, 30),
      originalWidth,
      originalHeight,
      displayAspectRatio: '16:9',
      focalPoint: sanitizeFocalPoint(body.focalPoint, 'center'),
      orientation,
      aspectRatio: sanitizeText(body.aspectRatio, '16:9', 16),
      fileSize: sanitizeText(body.fileSize, '4.0 MB', 20),
      author: sanitizeText(body.author, 'LITEWALLS Studio', 60),
      description: sanitizeText(body.description, 'High-resolution wallpaper ready for multi-ratio download.', 400),
      palette: palette.length > 0 ? palette : ['#080A0A', '#1E293B', '#10B5A5', '#94A3B8'],
      allowOriginalDownload: true,
      allowCustomUserSize: true,
      downloadSizes: sanitizeDownloadSizes(body.downloadSizes),
      sections,
      trendingTags,
      tags: sanitizeWallpaperTags(body.tags),
      adSmartLink: sanitizeExternalAdUrl(body.adSmartLink),
      adDelaySeconds: sanitizeAdDelaySeconds(body.adDelaySeconds, 3),
      photoAdSmartLink: sanitizeExternalAdUrl(body.photoAdSmartLink),
      photoAdDelaySeconds: sanitizeAdDelaySeconds(body.photoAdDelaySeconds, 3),
      downloads: 0,
      likes: 0,
      views: 0,
      featured: isFeatured,
      published: body.published !== false,
      createdAt: new Date().toISOString(),
    };

    store.wallpapers.unshift(item);
    saveAndBroadcast({ name: 'wallpaper_added', data: { id: item.id } });
    res.json({ wallpaper: item, state: buildPublicState(req) });
  });

  // Admin: Update wallpaper
  app.put('/api/admin/wallpapers/:id', requireAdmin, (req, res) => {
    const idx = store.wallpapers.findIndex((w) => w.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Wallpaper not found.' });
      return;
    }
    const existing = store.wallpapers[idx];
    const body = req.body || {};
    const nextUrl = body.imageUrl !== undefined ? sanitizeImageUrl(body.imageUrl) : existing.imageUrl;
    if (!nextUrl) {
      res.status(400).json({ error: 'Invalid wallpaper image URL.' });
      return;
    }
    const oldUrl = existing.imageUrl;

    const palette = Array.isArray(body.palette)
      ? body.palette.slice(0, 4).map((c: unknown, i: number) => sanitizeHex(c, existing.palette[i] || '#10B5A5'))
      : existing.palette;

    let nextSections = Array.isArray(existing.sections) ? [...existing.sections] : [];
    let nextFeatured = existing.featured;

    if (body.sections !== undefined) {
      nextSections = sanitizeWallpaperSections(body.sections);
      if (store.sections.some((s) => s.id === 'featured')) {
        nextFeatured = nextSections.includes('featured');
      } else if (body.featured !== undefined) {
        nextFeatured = Boolean(body.featured);
      }
    } else if (body.featured !== undefined) {
      nextFeatured = Boolean(body.featured);
      if (store.sections.some((s) => s.id === 'featured')) {
        if (nextFeatured && !nextSections.includes('featured')) {
          nextSections.push('featured');
        } else if (!nextFeatured) {
          nextSections = nextSections.filter((s) => s !== 'featured');
        }
      }
    }

    store.wallpapers[idx] = {
      ...existing,
      title: body.title !== undefined ? sanitizeText(body.title, existing.title, 80) : existing.title,
      category: body.category !== undefined ? sanitizeText(body.category, existing.category, 40) : existing.category,
      imageUrl: nextUrl,
      resolution: body.resolution !== undefined ? sanitizeText(body.resolution, existing.resolution, 30) : existing.resolution,
      originalWidth: body.originalWidth !== undefined ? Math.max(100, Number(body.originalWidth) || existing.originalWidth) : existing.originalWidth,
      originalHeight: body.originalHeight !== undefined ? Math.max(100, Number(body.originalHeight) || existing.originalHeight) : existing.originalHeight,
      displayAspectRatio: '16:9',
      focalPoint: body.focalPoint !== undefined ? sanitizeFocalPoint(body.focalPoint, existing.focalPoint) : existing.focalPoint,
      orientation:
        body.orientation === 'landscape' || body.orientation === 'portrait' || body.orientation === 'square'
          ? body.orientation
          : existing.orientation,
      aspectRatio: body.aspectRatio !== undefined ? sanitizeText(body.aspectRatio, existing.aspectRatio, 16) : existing.aspectRatio,
      fileSize: body.fileSize !== undefined ? sanitizeText(body.fileSize, existing.fileSize, 20) : existing.fileSize,
      author: body.author !== undefined ? sanitizeText(body.author, existing.author, 60) : existing.author,
      description: body.description !== undefined ? sanitizeText(body.description, existing.description, 400) : existing.description,
      palette,
      allowOriginalDownload: true,
      allowCustomUserSize: true,
      downloadSizes:
        body.downloadSizes !== undefined
          ? sanitizeDownloadSizes(body.downloadSizes)
          : existing.downloadSizes,
      sections: nextSections,
      trendingTags:
        body.trendingTags !== undefined
          ? sanitizeWallpaperTrendingTags(body.trendingTags)
          : existing.trendingTags || [],
      tags:
        body.tags !== undefined
          ? sanitizeWallpaperTags(body.tags)
          : existing.tags || [],
      adSmartLink:
        body.adSmartLink !== undefined
          ? sanitizeExternalAdUrl(body.adSmartLink)
          : existing.adSmartLink || '',
      adDelaySeconds:
        body.adDelaySeconds !== undefined
          ? sanitizeAdDelaySeconds(body.adDelaySeconds, existing.adDelaySeconds ?? 3)
          : existing.adDelaySeconds ?? 3,
      photoAdSmartLink:
        body.photoAdSmartLink !== undefined
          ? sanitizeExternalAdUrl(body.photoAdSmartLink)
          : existing.photoAdSmartLink || '',
      photoAdDelaySeconds:
        body.photoAdDelaySeconds !== undefined
          ? sanitizeAdDelaySeconds(body.photoAdDelaySeconds, existing.photoAdDelaySeconds ?? 3)
          : existing.photoAdDelaySeconds ?? 3,
      featured: nextFeatured,
      published: body.published !== undefined ? Boolean(body.published) : existing.published,
    };

    if (oldUrl !== nextUrl) {
      maybeCleanupUnusedUpload(oldUrl);
    }

    saveAndBroadcast({ name: 'wallpaper_updated', data: { id: store.wallpapers[idx].id } });
    res.json({ wallpaper: store.wallpapers[idx], state: buildPublicState(req) });
  });

  // Admin: Delete wallpaper (removes from Admin Panel, Website & disk)
  app.delete('/api/admin/wallpapers/:id', requireAdmin, (req, res) => {
    const idx = store.wallpapers.findIndex((w) => w.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Wallpaper not found.' });
      return;
    }
    const [removed] = store.wallpapers.splice(idx, 1);
    maybeCleanupUnusedUpload(removed.imageUrl);
    saveAndBroadcast({ name: 'wallpaper_deleted', data: { id: removed.id } });
    res.json({ deletedId: removed.id, state: buildPublicState(req) });
  });

  // Admin: Display Section Options (Recent / Popular / Featured CRUD)
  const sanitizeSectionIcon = (val: unknown, fallback: SectionIconKey = 'sparkles'): SectionIconKey => {
    if (val === 'home' || val === 'flame' || val === 'star' || val === 'sparkles') {
      return val;
    }
    return fallback;
  };

  app.post('/api/admin/sections', requireAdmin, (req, res) => {
    const label = sanitizeText(req.body?.label, '', 28);
    if (!label) {
      res.status(400).json({ error: 'Option name is required.' });
      return;
    }
    const baseId = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'section';
    const id = store.sections.some((s) => s.id === baseId)
      ? `${baseId}-${crypto.randomUUID().slice(0, 4)}`
      : baseId;

    const option: SectionOption = {
      id,
      label,
      icon: sanitizeSectionIcon(req.body?.icon, 'sparkles'),
    };
    store.sections.push(option);
    saveAndBroadcast();
    res.json({ section: option, state: buildPublicState(req) });
  });

  app.put('/api/admin/sections/:id', requireAdmin, (req, res) => {
    const idx = store.sections.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Section option not found.' });
      return;
    }
    const existing = store.sections[idx];
    const nextLabel = sanitizeText(req.body?.label, existing.label, 28);
    store.sections[idx] = {
      ...existing,
      label: nextLabel,
      icon: req.body?.icon !== undefined ? sanitizeSectionIcon(req.body.icon, existing.icon) : existing.icon,
    };
    saveAndBroadcast();
    res.json({ section: store.sections[idx], state: buildPublicState(req) });
  });

  app.delete('/api/admin/sections/:id', requireAdmin, (req, res) => {
    const idx = store.sections.findIndex((s) => s.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Section option not found.' });
      return;
    }
    const [removed] = store.sections.splice(idx, 1);
    store.wallpapers = store.wallpapers.map((w) => ({
      ...w,
      sections: (w.sections || []).filter((id) => id !== removed.id),
      featured: removed.id === 'featured' ? false : w.featured,
    }));
    saveAndBroadcast();
    res.json({ state: buildPublicState(req) });
  });

  // Admin: Trending Tags CRUD (iPhone Wallpapers, Winter, GTA 6 ⚡, etc.)
  const sanitizeTrendAnimation = (val: unknown, fallback: TrendingTagItem['animation'] = 'pulse'): TrendingTagItem['animation'] =>
    val === 'none' || val === 'pulse' || val === 'shimmer' || val === 'float' || val === 'neon' ? val : fallback;

  const sanitizeTrendGlow = (val: unknown, fallback: TrendingTagItem['glowIntensity'] = 'soft'): TrendingTagItem['glowIntensity'] =>
    val === 'none' || val === 'soft' || val === 'intense' ? val : fallback;

  const sanitizeTrendBadgeStyle = (val: unknown, fallback: TrendingTagItem['badgeStyle'] = 'pill'): TrendingTagItem['badgeStyle'] =>
    val === 'pill' || val === 'outline' || val === 'solid' || val === 'minimal' ? val : fallback;

  app.post('/api/admin/trending', requireAdmin, (req, res) => {
    const label = sanitizeText(req.body?.label, '', 48);
    if (!label) {
      res.status(400).json({ error: 'Trending tag name is required.' });
      return;
    }
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tag';
    if (store.trendingTags.some((t) => t.label.toLowerCase() === label.toLowerCase())) {
      res.status(409).json({ error: 'A trending tag with this name already exists.' });
      return;
    }
    const id = store.trendingTags.some((t) => t.id === `trend-${slug}`)
      ? `trend-${slug}-${crypto.randomUUID().slice(0, 4)}`
      : `trend-${slug}`;

    const highlighted = Boolean(req.body?.highlighted);
    const tag: TrendingTagItem = {
      id,
      label,
      highlighted,
      highlightColor: sanitizeHex(req.body?.highlightColor, '#EC4899'),
      glowIntensity: sanitizeTrendGlow(req.body?.glowIntensity, highlighted ? 'intense' : 'soft'),
      animation: sanitizeTrendAnimation(req.body?.animation, highlighted ? 'pulse' : 'none'),
      badgeStyle: sanitizeTrendBadgeStyle(req.body?.badgeStyle, 'pill'),
      showBolt: req.body?.showBolt !== undefined ? Boolean(req.body.showBolt) : highlighted,
      visible: req.body?.visible !== false,
      order: store.trendingTags.length + 1,
    };
    store.trendingTags.push(tag);
    saveAndBroadcast();
    res.json({ tag, state: buildPublicState(req) });
  });

  app.put('/api/admin/trending/:id', requireAdmin, (req, res) => {
    const idx = store.trendingTags.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Trending tag not found.' });
      return;
    }
    const existing = store.trendingTags[idx];
    const body = req.body || {};
    store.trendingTags[idx] = {
      ...existing,
      label: body.label !== undefined ? sanitizeText(body.label, existing.label, 48) : existing.label,
      highlighted: body.highlighted !== undefined ? Boolean(body.highlighted) : existing.highlighted,
      highlightColor: body.highlightColor !== undefined ? sanitizeHex(body.highlightColor, existing.highlightColor || '#EC4899') : (existing.highlightColor || '#EC4899'),
      glowIntensity: body.glowIntensity !== undefined ? sanitizeTrendGlow(body.glowIntensity, existing.glowIntensity || 'soft') : (existing.glowIntensity || 'soft'),
      animation: body.animation !== undefined ? sanitizeTrendAnimation(body.animation, existing.animation || 'pulse') : (existing.animation || 'pulse'),
      badgeStyle: body.badgeStyle !== undefined ? sanitizeTrendBadgeStyle(body.badgeStyle, existing.badgeStyle || 'pill') : (existing.badgeStyle || 'pill'),
      showBolt: body.showBolt !== undefined ? Boolean(body.showBolt) : (existing.showBolt ?? existing.highlighted),
      visible: body.visible !== undefined ? Boolean(body.visible) : existing.visible,
      order: typeof body.order === 'number' ? body.order : existing.order,
    };
    saveAndBroadcast();
    res.json({ tag: store.trendingTags[idx], state: buildPublicState(req) });
  });

  app.delete('/api/admin/trending/:id', requireAdmin, (req, res) => {
    const idx = store.trendingTags.findIndex((t) => t.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Trending tag not found.' });
      return;
    }
    const [removed] = store.trendingTags.splice(idx, 1);
    store.trendingTags.forEach((t, i) => {
      t.order = i + 1;
    });
    store.wallpapers = store.wallpapers.map((w) => ({
      ...w,
      trendingTags: (w.trendingTags || []).filter((id) => id !== removed.id),
    }));
    saveAndBroadcast();
    res.json({ state: buildPublicState(req) });
  });

  // Admin: Categories CRUD
  app.post('/api/admin/categories', requireAdmin, (req, res) => {
    const name = sanitizeText(req.body?.name, '', 36);
    if (!name) {
      res.status(400).json({ error: 'Category name is required.' });
      return;
    }
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || `cat-${Date.now()}`;
    if (store.categories.some((c) => c.name.toLowerCase() === name.toLowerCase())) {
      res.status(409).json({ error: 'A category with this name already exists.' });
      return;
    }
    const item: CategoryItem = {
      id: `cat-${crypto.randomUUID().slice(0, 8)}`,
      name,
      slug,
      description: sanitizeText(req.body?.description, 'Curated wallpaper collection.', 160),
      visible: req.body?.visible !== false,
      order: store.categories.length + 1,
    };
    store.categories.push(item);
    saveAndBroadcast();
    res.json({ category: item, state: buildPublicState(req) });
  });

  app.put('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const idx = store.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    const existing = store.categories[idx];
    const body = req.body || {};
    const nextName = body.name !== undefined ? sanitizeText(body.name, existing.name, 36) : existing.name;
    const oldName = existing.name;

    store.categories[idx] = {
      ...existing,
      name: nextName,
      slug: nextName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || existing.slug,
      description: body.description !== undefined ? sanitizeText(body.description, existing.description, 160) : existing.description,
      visible: body.visible !== undefined ? Boolean(body.visible) : existing.visible,
      order: typeof body.order === 'number' ? body.order : existing.order,
    };

    if (nextName !== oldName) {
      store.wallpapers = store.wallpapers.map((w) =>
        w.category === oldName ? { ...w, category: nextName } : w
      );
    }

    saveAndBroadcast();
    res.json({ category: store.categories[idx], state: buildPublicState(req) });
  });

  app.delete('/api/admin/categories/:id', requireAdmin, (req, res) => {
    const idx = store.categories.findIndex((c) => c.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Category not found.' });
      return;
    }
    store.categories.splice(idx, 1);
    store.categories.forEach((c, i) => {
      c.order = i + 1;
    });
    saveAndBroadcast();
    res.json({ state: buildPublicState(req) });
  });

  // Admin: Update background settings
  app.put('/api/admin/background', requireAdmin, (req, res) => {
    const body = req.body || {};
    const prevUrl = store.background.imageUrl;
    const nextUrl = body.imageUrl !== undefined ? sanitizeImageUrl(body.imageUrl) : store.background.imageUrl;

    const allowedModes = new Set(['solid', 'mesh', 'image', 'aurora']);
    const allowedPatterns = new Set(['none', 'grid', 'dots', 'grain']);

    store.background = {
      mode: allowedModes.has(body.mode) ? body.mode : store.background.mode,
      darkColor: sanitizeHex(body.darkColor, store.background.darkColor),
      lightColor: sanitizeHex(body.lightColor, store.background.lightColor),
      accentGlowPrimary: sanitizeHex(body.accentGlowPrimary, store.background.accentGlowPrimary),
      accentGlowSecondary: sanitizeHex(body.accentGlowSecondary, store.background.accentGlowSecondary),
      imageUrl: nextUrl,
      imageOpacity:
        typeof body.imageOpacity === 'number'
          ? Math.min(1, Math.max(0.05, body.imageOpacity))
          : store.background.imageOpacity,
      imageBlur:
        typeof body.imageBlur === 'number'
          ? Math.min(40, Math.max(0, body.imageBlur))
          : store.background.imageBlur,
      scrimStrength:
        typeof body.scrimStrength === 'number'
          ? Math.min(0.95, Math.max(0.1, body.scrimStrength))
          : store.background.scrimStrength,
      patternOverlay: allowedPatterns.has(body.patternOverlay)
        ? body.patternOverlay
        : store.background.patternOverlay,
      patternOpacity:
        typeof body.patternOpacity === 'number'
          ? Math.min(0.3, Math.max(0, body.patternOpacity))
          : store.background.patternOpacity,
      animateBackground:
        body.animateBackground !== undefined
          ? Boolean(body.animateBackground)
          : store.background.animateBackground,
    };

    if (prevUrl && prevUrl !== nextUrl) {
      maybeCleanupUnusedUpload(prevUrl);
    }

    saveAndBroadcast();
    res.json({ background: store.background, state: buildPublicState(req) });
  });

  // Admin: Update branding & theme
  app.put('/api/admin/branding', requireAdmin, (req, res) => {
    const body = req.body || {};
    const prevLogoUrl = store.branding.customLogoUrl;
    const nextLogoUrl =
      body.customLogoUrl !== undefined
        ? sanitizeImageUrl(body.customLogoUrl)
        : store.branding.customLogoUrl;

    const allowedLogos = new Set(['prism', 'aperture', 'frame', 'layers', 'custom']);
    const allowedRadii = new Set(['sharp', 'balanced', 'soft']);
    const allowedHovers = new Set(['zoom', 'lift', 'glow', 'none']);
    const allowedGlass = new Set(['subtle', 'medium', 'frosted']);

    const navLinks = Array.isArray(body.navLinks)
      ? body.navLinks.slice(0, 5).map((item: unknown, i: number) => {
          const obj = (item && typeof item === 'object' ? item : {}) as Record<string, unknown>;
          return {
            id: sanitizeText(obj.id, `nav-${i}`, 24),
            label: sanitizeText(obj.label, 'Link', 20),
            target: sanitizeText(obj.target, '#gallery', 40),
            visible: obj.visible !== false,
          };
        })
      : store.branding.navLinks;

    store.branding = {
      siteName: sanitizeText(body.siteName, store.branding.siteName, 28),
      websiteUrl:
        body.websiteUrl !== undefined
          ? sanitizeExternalWebsiteUrl(body.websiteUrl)
          : store.branding.websiteUrl || '',
      logoStyle: allowedLogos.has(body.logoStyle) ? body.logoStyle : store.branding.logoStyle,
      customLogoUrl: nextLogoUrl,
      accentColor: sanitizeHex(body.accentColor, store.branding.accentColor),
      defaultTheme: body.defaultTheme === 'light' ? 'light' : 'dark',
      cardRadius: allowedRadii.has(body.cardRadius) ? body.cardRadius : store.branding.cardRadius,
      hoverEffect: allowedHovers.has(body.hoverEffect) ? body.hoverEffect : store.branding.hoverEffect,
      glassIntensity: allowedGlass.has(body.glassIntensity) ? body.glassIntensity : store.branding.glassIntensity,
      heroKicker: sanitizeText(body.heroKicker, store.branding.heroKicker, 60),
      heroTitle: sanitizeText(body.heroTitle, store.branding.heroTitle, 140),
      heroSubtitle: sanitizeText(body.heroSubtitle, store.branding.heroSubtitle, 280),
      heroCtaLabel: sanitizeText(body.heroCtaLabel, store.branding.heroCtaLabel, 32),
      featuredSectionTitle: sanitizeText(body.featuredSectionTitle, store.branding.featuredSectionTitle, 60),
      gallerySectionTitle: sanitizeText(body.gallerySectionTitle, store.branding.gallerySectionTitle, 60),
      footerTagline: sanitizeText(body.footerTagline, store.branding.footerTagline, 120),
      footerCopyright: sanitizeText(body.footerCopyright, store.branding.footerCopyright, 120),
      navLinks,
    };

    if (prevLogoUrl && prevLogoUrl !== nextLogoUrl) {
      maybeCleanupUnusedUpload(prevLogoUrl);
    }

    saveAndBroadcast();
    res.json({ branding: store.branding, state: buildPublicState(req) });
  });

  // Admin: Ads Manager CRUD (Adsterra, Monetag, AdSense, Popunder, Banner, Native, Social Bar, Interstitial, etc.)
  const ALLOWED_AD_NETWORKS = new Set<AdNetworkId>([
    'adsterra',
    'monetag',
    'adsense',
    'propellerads',
    'hilltopads',
    'medianet',
    'custom',
  ]);
  const ALLOWED_AD_CATEGORIES = new Set<AdCategoryType>([
    'popunder',
    'banner',
    'native_banner',
    'social_bar',
    'interstitial',
    'in_page_push',
    'sticky_banner',
    'direct_link',
    'video_ad',
    'head_script',
  ]);
  const ALLOWED_AD_PLACEMENTS = new Set<AdPlacementSlot>([
    'header_top',
    'above_gallery',
    'in_feed',
    'below_gallery',
    'footer_bottom',
    'floating_corner',
    'global_overlay',
    'head_global',
  ]);
  const ALLOWED_AD_SCHEDULES = new Set<AdScheduleMode>(['always', 'once', 'interval']);

  const sanitizeAdNetwork = (val: unknown, fallback: AdNetworkId = 'adsterra'): AdNetworkId =>
    typeof val === 'string' && ALLOWED_AD_NETWORKS.has(val as AdNetworkId)
      ? (val as AdNetworkId)
      : fallback;

  const sanitizeAdCategory = (val: unknown, fallback: AdCategoryType = 'banner'): AdCategoryType =>
    typeof val === 'string' && ALLOWED_AD_CATEGORIES.has(val as AdCategoryType)
      ? (val as AdCategoryType)
      : fallback;

  const sanitizeAdPlacement = (
    val: unknown,
    fallback: AdPlacementSlot = 'above_gallery'
  ): AdPlacementSlot =>
    typeof val === 'string' && ALLOWED_AD_PLACEMENTS.has(val as AdPlacementSlot)
      ? (val as AdPlacementSlot)
      : fallback;

  const sanitizeAdScheduleMode = (
    val: unknown,
    fallback: AdScheduleMode = 'interval'
  ): AdScheduleMode =>
    typeof val === 'string' && ALLOWED_AD_SCHEDULES.has(val as AdScheduleMode)
      ? (val as AdScheduleMode)
      : fallback;

  const sanitizeAdCode = (raw: unknown): string => {
    if (typeof raw !== 'string') return '';
    return raw.trim().slice(0, 16000);
  };

  const clampInt = (raw: unknown, min: number, max: number, fallback: number): number => {
    const n = Number(raw);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, Math.round(n)));
  };

  app.post('/api/admin/ads', requireAdmin, (req, res) => {
    const body = req.body || {};
    const adCode = sanitizeAdCode(body.adCode);
    const smartLinkUrl = sanitizeExternalAdUrl(body.smartLinkUrl);
    const bannerImageUrl = sanitizeImageUrl(body.bannerImageUrl);

    if (!adCode && !smartLinkUrl) {
      res.status(400).json({
        error: 'Please paste an Ad Script/HTML code or enter a valid https:// Smart Link URL.',
      });
      return;
    }

    const category = sanitizeAdCategory(body.category, 'banner');
    const ad: SiteAdUnit = {
      id: `ad-${crypto.randomUUID().slice(0, 8)}`,
      name: sanitizeText(body.name, 'Untitled Ad Unit', 80),
      network: sanitizeAdNetwork(body.network, 'adsterra'),
      category,
      placement: sanitizeAdPlacement(body.placement, 'above_gallery'),
      adCode,
      smartLinkUrl,
      bannerImageUrl,
      bannerWidth: clampInt(body.bannerWidth, 0, 2400, 0),
      bannerHeight: clampInt(body.bannerHeight, 0, 2400, 0),
      enabled: body.enabled !== false,
      scheduleMode: sanitizeAdScheduleMode(body.scheduleMode, 'interval'),
      initialDelaySeconds: clampInt(body.initialDelaySeconds, 0, 3600, 0),
      repeatIntervalSeconds: clampInt(body.repeatIntervalSeconds, 5, 86400, 60),
      autoHideSeconds: clampInt(body.autoHideSeconds, 0, 600, 0),
      impressions: 0,
      createdAt: new Date().toISOString(),
    };

    store.ads.unshift(ad);
    saveAndBroadcast();
    res.json({ ad, state: buildPublicState(req) });
  });

  app.put('/api/admin/ads/:id', requireAdmin, (req, res) => {
    const idx = store.ads.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ad unit not found.' });
      return;
    }
    const existing = store.ads[idx];
    const body = req.body || {};

    const nextAdCode = body.adCode !== undefined ? sanitizeAdCode(body.adCode) : existing.adCode;
    const nextSmartLink =
      body.smartLinkUrl !== undefined
        ? sanitizeExternalAdUrl(body.smartLinkUrl)
        : existing.smartLinkUrl;

    if (!nextAdCode && !nextSmartLink) {
      res.status(400).json({
        error: 'An Ad Script/HTML code or valid https:// Smart Link URL is required.',
      });
      return;
    }

    store.ads[idx] = {
      ...existing,
      name: body.name !== undefined ? sanitizeText(body.name, existing.name, 80) : existing.name,
      network:
        body.network !== undefined ? sanitizeAdNetwork(body.network, existing.network) : existing.network,
      category:
        body.category !== undefined
          ? sanitizeAdCategory(body.category, existing.category)
          : existing.category,
      placement:
        body.placement !== undefined
          ? sanitizeAdPlacement(body.placement, existing.placement)
          : existing.placement,
      adCode: nextAdCode,
      smartLinkUrl: nextSmartLink,
      bannerImageUrl:
        body.bannerImageUrl !== undefined
          ? sanitizeImageUrl(body.bannerImageUrl)
          : existing.bannerImageUrl || '',
      bannerWidth:
        body.bannerWidth !== undefined
          ? clampInt(body.bannerWidth, 0, 2400, existing.bannerWidth || 0)
          : existing.bannerWidth || 0,
      bannerHeight:
        body.bannerHeight !== undefined
          ? clampInt(body.bannerHeight, 0, 2400, existing.bannerHeight || 0)
          : existing.bannerHeight || 0,
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : existing.enabled,
      scheduleMode:
        body.scheduleMode !== undefined
          ? sanitizeAdScheduleMode(body.scheduleMode, existing.scheduleMode)
          : existing.scheduleMode,
      initialDelaySeconds:
        body.initialDelaySeconds !== undefined
          ? clampInt(body.initialDelaySeconds, 0, 3600, existing.initialDelaySeconds)
          : existing.initialDelaySeconds,
      repeatIntervalSeconds:
        body.repeatIntervalSeconds !== undefined
          ? clampInt(body.repeatIntervalSeconds, 5, 86400, existing.repeatIntervalSeconds)
          : existing.repeatIntervalSeconds,
      autoHideSeconds:
        body.autoHideSeconds !== undefined
          ? clampInt(body.autoHideSeconds, 0, 600, existing.autoHideSeconds)
          : existing.autoHideSeconds,
    };

    saveAndBroadcast();
    res.json({ ad: store.ads[idx], state: buildPublicState(req) });
  });

  app.delete('/api/admin/ads/:id', requireAdmin, (req, res) => {
    const idx = store.ads.findIndex((a) => a.id === req.params.id);
    if (idx === -1) {
      res.status(404).json({ error: 'Ad unit not found.' });
      return;
    }
    store.ads.splice(idx, 1);
    saveAndBroadcast();
    res.json({ state: buildPublicState(req) });
  });

  // Public metrics: website visits, wallpaper views, downloads, likes & ad impressions (cross-origin friendly)
  app.use(
    [
      '/api/analytics/visit',
      '/api/ads/:id/impression',
      '/api/wallpapers/:id/view',
      '/api/wallpapers/:id/download',
      '/api/wallpapers/:id/like',
      '/api/site-unlock',
    ],
    applyPublicReadCors
  );

  app.post('/api/ads/:id/impression', (req, res) => {
    if (store.auth.siteLockEnabled && store.auth.siteHash && !isValidVisitorOrAdmin(req)) {
      res.status(401).json({ error: 'Site access password required.' });
      return;
    }
    const ad = store.ads.find((a) => a.id === req.params.id);
    if (!ad) {
      res.status(404).json({ error: 'Ad unit not found.' });
      return;
    }
    ad.impressions = (ad.impressions || 0) + 1;
    saveAndBroadcast(undefined, { metricsOnly: true });
    res.json({ impressions: ad.impressions });
  });

  app.post('/api/analytics/visit', (req, res) => {
    if (store.auth.siteLockEnabled && store.auth.siteHash && !isValidVisitorOrAdmin(req)) {
      res.status(401).json({ error: 'Site access password required.' });
      return;
    }
    const todayKey = new Date().toISOString().slice(0, 10);
    store.analytics.totalSiteViews = (store.analytics.totalSiteViews || 0) + 1;
    store.analytics.dailyViews[todayKey] = (store.analytics.dailyViews[todayKey] || 0) + 1;

    // Keep at most the most recent 90 days in dailyViews
    const keys = Object.keys(store.analytics.dailyViews).sort();
    if (keys.length > 90) {
      for (const oldKey of keys.slice(0, keys.length - 90)) {
        delete store.analytics.dailyViews[oldKey];
      }
    }

    saveAndBroadcast(undefined, { metricsOnly: true });
    res.json({
      date: todayKey,
      todayViews: store.analytics.dailyViews[todayKey],
      totalSiteViews: store.analytics.totalSiteViews,
    });
  });

  app.post('/api/wallpapers/:id/view', (req, res) => {
    if (store.auth.siteLockEnabled && store.auth.siteHash && !isValidVisitorOrAdmin(req)) {
      res.status(401).json({ error: 'Site access password required.' });
      return;
    }
    const item = store.wallpapers.find((w) => w.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Wallpaper not found.' });
      return;
    }
    item.views = (item.views || 0) + 1;
    saveAndBroadcast(undefined, { metricsOnly: true });
    res.json({ views: item.views });
  });

  app.post('/api/wallpapers/:id/download', (req, res) => {
    if (store.auth.siteLockEnabled && store.auth.siteHash && !isValidVisitorOrAdmin(req)) {
      res.status(401).json({ error: 'Site access password required.' });
      return;
    }
    const item = store.wallpapers.find((w) => w.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Wallpaper not found.' });
      return;
    }
    item.downloads += 1;
    saveAndBroadcast(undefined, { metricsOnly: true });
    res.json({ downloads: item.downloads });
  });

  app.post('/api/wallpapers/:id/like', (req, res) => {
    if (store.auth.siteLockEnabled && store.auth.siteHash && !isValidVisitorOrAdmin(req)) {
      res.status(401).json({ error: 'Site access password required.' });
      return;
    }
    const item = store.wallpapers.find((w) => w.id === req.params.id);
    if (!item) {
      res.status(404).json({ error: 'Wallpaper not found.' });
      return;
    }
    const delta = req.body?.liked === false ? -1 : 1;
    item.likes = Math.max(0, item.likes + delta);
    saveAndBroadcast(undefined, { metricsOnly: true });
    res.json({ likes: item.likes });
  });

  // Mount Vite middleware in dev, or serve dist/ in production
  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(ROOT_DIR, 'dist');
    const assetsDir = path.resolve(distDir, 'assets');
    app.use('/assets', express.static(assetsDir, { maxAge: '1y', immutable: true }));
    app.use(express.static(distDir, { maxAge: '1h' }));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  if (supabase) {
    await hydrateStoreFromSupabase();
    console.log('LITEWALLS state connected to Supabase.');
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`LITEWALLS server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
