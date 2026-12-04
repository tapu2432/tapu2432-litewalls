(function () {
  'use strict';

  /* ============================================================================
   * 1. FRESH EMPTY CATALOG + LIVE ADMIN PANEL BACKEND SYNC
   * ============================================================================ */
  var WALLPAPERS = [];

  // Set the API hostname in config.js. Empty string disables remote sync safely.
  var ADMIN_API_BASE_URL =
    (window.LITEWALLS_CONFIG && window.LITEWALLS_CONFIG.adminApiUrl) || '';

  var WALLPAPER_CATEGORIES = ['All'];

  var DEFAULT_TRENDING_TAGS = [];

  var RESOLUTION_SPECS = {
    '4K': { key: '4K', label: '4K Ultra HD (3840 × 2160)', width: 3840, height: 2160 },
    '2K': { key: '2K', label: '2K QHD (2560 × 1440)', width: 2560, height: 1440 },
    FHD: { key: 'FHD', label: 'Full HD (1920 × 1080)', width: 1920, height: 1080 },
  };

  var DEVICE_DOWNLOAD_CATEGORIES = [
    {
      id: 'desktop',
      label: 'Desktop',
      subtitle: 'Monitor & Laptop Sizes',
      sizes: [
        {
          id: '16-9',
          name: 'Standard Widescreen',
          aspect: '16:9',
          screenRange: '24" – 32" / 4K TV',
          resolutions: [
            { id: 'pc-5k', label: '5K Retina', width: 5120, height: 2880 },
            { id: 'pc-4k', label: '4K UHD', width: 3840, height: 2160 },
            { id: 'pc-2k', label: '2K QHD', width: 2560, height: 1440 },
            { id: 'pc-fhd', label: 'Full HD', width: 1920, height: 1080 },
          ],
        },
        {
          id: '21-9',
          name: 'Ultrawide Monitor',
          aspect: '21:9',
          screenRange: '29" – 38" Curved',
          resolutions: [
            { id: 'uw-5k2k', label: '5K2K WUHD', width: 5120, height: 2160 },
            { id: 'uw-wqhd', label: 'UWQHD', width: 3440, height: 1440 },
            { id: 'uw-wfhd', label: 'UWFHD', width: 2560, height: 1080 },
          ],
        },
        {
          id: '32-9',
          name: 'Super Ultrawide',
          aspect: '32:9',
          screenRange: '49" – 57" Dual Screen',
          resolutions: [
            { id: 'suw-dqhd', label: 'Dual QHD', width: 5120, height: 1440 },
            { id: 'suw-dfhd', label: 'Dual Full HD', width: 3840, height: 1080 },
          ],
        },
        {
          id: '16-10',
          name: 'Laptop & Studio Display',
          aspect: '16:10',
          screenRange: '14" – 30" Creator',
          resolutions: [
            { id: 'wquxga', label: '4K+ WQUXGA', width: 3840, height: 2400 },
            { id: 'wqxga', label: 'WQXGA', width: 2560, height: 1600 },
            { id: 'wuxga', label: 'WUXGA', width: 1920, height: 1200 },
          ],
        },
        {
          id: '4-3',
          name: 'Classic & Square',
          aspect: '4:3 / 5:4',
          screenRange: '17" – 21" Standard',
          resolutions: [
            { id: 'qxga', label: 'QXGA', width: 2048, height: 1536 },
            { id: 'uxga', label: 'UXGA', width: 1600, height: 1200 },
            { id: 'sxga', label: 'SXGA (5:4)', width: 1280, height: 1024 },
          ],
        },
      ],
    },
    {
      id: 'phone',
      label: 'Mobiles',
      subtitle: 'Android & Mobile Screens',
      sizes: [
        {
          id: 'phone-flagship',
          name: 'Flagship AMOLED',
          aspect: '20:9',
          screenRange: '6.5" – 6.9" Pro Mobile',
          resolutions: [
            { id: 'ph-4k', label: '4K Mobile', width: 2160, height: 3840 },
            { id: 'ph-qhd-tall', label: 'QHD+ AMOLED', width: 1440, height: 3200 },
            { id: 'ph-wqhd', label: 'WQHD+ Edge', width: 1440, height: 3088 },
          ],
        },
        {
          id: 'phone-standard',
          name: 'Standard Smartphone',
          aspect: '20:9 / 19.5:9',
          screenRange: '6.1" – 6.7" FHD+ Display',
          resolutions: [
            { id: 'ph-fhd-plus', label: 'Full HD+', width: 1080, height: 2400 },
            { id: 'ph-fhd-195', label: 'FHD+ Tall', width: 1080, height: 2340 },
            { id: 'ph-hd-plus', label: 'HD+ Compact', width: 720, height: 1600 },
          ],
        },
        {
          id: 'phone-fold',
          name: 'Foldable Display',
          aspect: 'Inner / Cover',
          screenRange: '6.3" Cover – 7.6" Fold',
          resolutions: [
            { id: 'ph-fold-inner', label: 'Fold Inner Screen', width: 2208, height: 1768 },
            { id: 'ph-fold-cover', label: 'Fold Cover Screen', width: 904, height: 2316 },
          ],
        },
        {
          id: 'phone-classic',
          name: 'Classic Widescreen',
          aspect: '9:16',
          screenRange: '5.5" – 6.0" Standard',
          resolutions: [
            { id: 'ph-2k', label: '2K Portrait', width: 1440, height: 2560 },
            { id: 'ph-1080', label: 'Standard 9:16', width: 1080, height: 1920 },
          ],
        },
      ],
    },
    {
      id: 'tablet',
      label: 'Tablets',
      subtitle: 'Android & Windows Tablets',
      sizes: [
        {
          id: 'tablet-ultra',
          name: 'Ultra Tablet 14.6"',
          aspect: '16:10',
          screenRange: '14.6" WQXGA+ AMOLED',
          resolutions: [
            { id: 'tab-ultra-l', label: 'Ultra Landscape', width: 2960, height: 1848 },
            { id: 'tab-ultra-p', label: 'Ultra Portrait', width: 1848, height: 2960 },
          ],
        },
        {
          id: 'tablet-pro',
          name: 'Pro Tablet 12.4" / 11"',
          aspect: '16:10',
          screenRange: '11" – 12.4" High-Res',
          resolutions: [
            { id: 'tab-124-l', label: '12.4" Landscape', width: 2800, height: 1752 },
            { id: 'tab-11-l', label: '11" WQXGA Landscape', width: 2560, height: 1600 },
            { id: 'tab-11-p', label: '11" WQXGA Portrait', width: 1600, height: 2560 },
          ],
        },
        {
          id: 'tablet-standard',
          name: 'Standard HD Tablet 10.1"',
          aspect: '16:10',
          screenRange: '10.1" – 10.5" WUXGA',
          resolutions: [
            { id: 'tab-fhd-l', label: 'FHD+ Landscape', width: 1920, height: 1200 },
            { id: 'tab-fhd-p', label: 'FHD+ Portrait', width: 1200, height: 1920 },
          ],
        },
        {
          id: 'tablet-surface',
          name: 'Surface / 3:2 Tablet',
          aspect: '3:2',
          screenRange: '12.3" – 13" PixelSense',
          resolutions: [
            { id: 'tab-32-l', label: '3:2 Landscape', width: 2880, height: 1920 },
            { id: 'tab-32-p', label: '3:2 Portrait', width: 1920, height: 2880 },
          ],
        },
        {
          id: 'tablet-compact',
          name: 'Compact Tablet 8.7"',
          aspect: '5:3',
          screenRange: '8.0" – 8.7" Portable',
          resolutions: [
            { id: 'tab-8-l', label: 'Compact Landscape', width: 1340, height: 800 },
            { id: 'tab-8-p', label: 'Compact Portrait', width: 800, height: 1340 },
          ],
        },
      ],
    },
    {
      id: 'iphone',
      label: 'iPhone',
      subtitle: 'iPhone Display Models',
      sizes: [
        {
          id: 'iphone-pro-max',
          name: 'iPhone 16 / 15 Pro Max',
          aspect: '19.5:9',
          screenRange: '6.7" – 6.9" Super Retina',
          resolutions: [
            { id: 'ip-16pm', label: '16 Pro Max Native', width: 1320, height: 2868 },
            { id: 'ip-15pm', label: '15 / 14 Pro Max', width: 1290, height: 2796 },
          ],
        },
        {
          id: 'iphone-pro',
          name: 'iPhone 16 Pro / 16 / 15',
          aspect: '19.5:9',
          screenRange: '6.1" – 6.3" Dynamic Island',
          resolutions: [
            { id: 'ip-16p', label: '16 Pro Native', width: 1206, height: 2622 },
            { id: 'ip-15p', label: '16 / 15 / 14 Pro', width: 1179, height: 2556 },
          ],
        },
        {
          id: 'iphone-plus',
          name: 'iPhone 16 / 15 / 14 Plus',
          aspect: '19.5:9',
          screenRange: '6.7" Large Retina',
          resolutions: [
            { id: 'ip-plus', label: 'Plus Native', width: 1284, height: 2778 },
            { id: 'ip-plus-hd', label: 'Plus Ultra Sharp', width: 1720, height: 3720 },
          ],
        },
        {
          id: 'iphone-oled',
          name: 'iPhone 14 / 13 / 12 & mini',
          aspect: '19.5:9',
          screenRange: '5.4" – 6.1" OLED',
          resolutions: [
            { id: 'ip-13', label: 'iPhone 14 / 13 / 12', width: 1170, height: 2532 },
            { id: 'ip-mini', label: 'iPhone 13 / 12 mini', width: 1080, height: 2340 },
          ],
        },
        {
          id: 'iphone-se',
          name: 'iPhone SE / Classic',
          aspect: '9:16',
          screenRange: '4.7" – 5.5" Retina',
          resolutions: [
            { id: 'ip-8p', label: 'Plus 9:16', width: 1080, height: 1920 },
            { id: 'ip-se', label: 'iPhone SE Native', width: 750, height: 1334 },
          ],
        },
      ],
    },
    {
      id: 'ipad',
      label: 'iPad',
      subtitle: 'iPad Pro, Air & mini',
      sizes: [
        {
          id: 'ipad-pro-13',
          name: 'iPad Pro 13" / 12.9"',
          aspect: '4:3',
          screenRange: 'Ultra Retina XDR',
          resolutions: [
            { id: 'ipad-13-p', label: '13" M4 Portrait', width: 2064, height: 2752 },
            { id: 'ipad-13-l', label: '13" M4 Landscape', width: 2752, height: 2064 },
            { id: 'ipad-129-p', label: '12.9" Liquid Retina', width: 2048, height: 2732 },
          ],
        },
        {
          id: 'ipad-pro-11',
          name: 'iPad Pro 11" & Air 11"',
          aspect: '3:2 / 4:3',
          screenRange: '11" Liquid Retina',
          resolutions: [
            { id: 'ipad-11-p', label: '11" M4 Portrait', width: 1668, height: 2420 },
            { id: 'ipad-11-l', label: '11" M4 Landscape', width: 2420, height: 1668 },
            { id: 'ipad-11c-p', label: '11" Classic Portrait', width: 1668, height: 2388 },
          ],
        },
        {
          id: 'ipad-air-10',
          name: 'iPad Air & iPad (10th Gen)',
          aspect: '4:3',
          screenRange: '10.9" – 10.2" Retina',
          resolutions: [
            { id: 'ipad-10-p', label: '10.9" Portrait', width: 1640, height: 2360 },
            { id: 'ipad-10-l', label: '10.9" Landscape', width: 2360, height: 1640 },
            { id: 'ipad-9-p', label: '10.2" Classic Portrait', width: 1620, height: 2160 },
          ],
        },
        {
          id: 'ipad-mini',
          name: 'iPad mini (7th / 6th Gen)',
          aspect: '3:2',
          screenRange: '8.3" Liquid Retina',
          resolutions: [
            { id: 'ipad-mini-p', label: 'mini Portrait', width: 1488, height: 2266 },
            { id: 'ipad-mini-l', label: 'mini Landscape', width: 2266, height: 1488 },
          ],
        },
      ],
    },
  ];

  var HEART_SPARKS = [
    { tx: '0px', ty: '-22px', color: 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]', delay: '0ms' },
    { tx: '16px', ty: '-16px', color: 'bg-[#10B5A5] shadow-[0_0_6px_rgba(16,181,165,0.9)]', delay: '30ms' },
    { tx: '22px', ty: '0px', color: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.9)]', delay: '0ms' },
    { tx: '16px', ty: '16px', color: 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]', delay: '40ms' },
    { tx: '0px', ty: '22px', color: 'bg-[#10B5A5] shadow-[0_0_6px_rgba(16,181,165,0.9)]', delay: '15ms' },
    { tx: '-16px', ty: '16px', color: 'bg-rose-400 shadow-[0_0_6px_rgba(251,113,133,0.9)]', delay: '35ms' },
    { tx: '-22px', ty: '0px', color: 'bg-red-500 shadow-[0_0_6px_rgba(239,68,68,0.9)]', delay: '10ms' },
    { tx: '-16px', ty: '-16px', color: 'bg-[#10B5A5] shadow-[0_0_6px_rgba(16,181,165,0.9)]', delay: '25ms' },
  ];

  var FLOATING_HEARTS = [
    { fx: '-10px', fy: '-22px', fr: '-14deg', delay: '40ms', color: 'text-red-500 fill-red-500' },
    { fx: '-28px', fy: '-8px', fr: '-22deg', delay: '100ms', color: 'text-rose-400 fill-rose-400' },
    { fx: '-18px', fy: '16px', fr: '16deg', delay: '140ms', color: 'text-red-500 fill-red-500' },
  ];

  var GTA6_NEON_SPARKS = [
    { tx: '0px', ty: '-15px', color: 'bg-[#FF2A85] shadow-[0_0_8px_rgba(255,42,133,0.95)]', delay: '0ms' },
    { tx: '22px', ty: '-12px', color: 'bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.95)]', delay: '25ms' },
    { tx: '28px', ty: '0px', color: 'bg-fuchsia-500 shadow-[0_0_8px_rgba(217,70,239,0.95)]', delay: '0ms' },
    { tx: '22px', ty: '12px', color: 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.95)]', delay: '35ms' },
    { tx: '0px', ty: '15px', color: 'bg-orange-400 shadow-[0_0_8px_rgba(251,146,60,0.95)]', delay: '15ms' },
    { tx: '-22px', ty: '12px', color: 'bg-[#FF2A85] shadow-[0_0_8px_rgba(255,42,133,0.95)]', delay: '30ms' },
    { tx: '-28px', ty: '0px', color: 'bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.95)]', delay: '10ms' },
    { tx: '-22px', ty: '-12px', color: 'bg-purple-400 shadow-[0_0_8px_rgba(192,132,252,0.95)]', delay: '20ms' },
  ];

  var TOPIC_CLICK_SPARKS = [
    { tx: '0px', ty: '-15px', delay: '0ms' },
    { tx: '20px', ty: '-11px', delay: '25ms' },
    { tx: '24px', ty: '10px', delay: '15ms' },
    { tx: '0px', ty: '15px', delay: '30ms' },
    { tx: '-24px', ty: '10px', delay: '10ms' },
    { tx: '-20px', ty: '-11px', delay: '20ms' },
  ];

  var FAVORITES_STORAGE_KEY = 'litewalls_favorites_v1';
  var THEME_STORAGE_KEY = 'litewalls_theme_v1';
  var FEED_CACHE_STORAGE_KEY = 'litewalls_clean_feed_cache_v1';

  /* ============================================================================
   * 2. APPLICATION STATE
   * ============================================================================ */
  function loadTheme() {
    try {
      var saved = localStorage.getItem(THEME_STORAGE_KEY);
      return saved === 'light' || saved === 'dark' ? saved : 'dark';
    } catch (e) {
      return 'dark';
    }
  }

  function loadFavorites() {
    try {
      var saved = localStorage.getItem(FAVORITES_STORAGE_KEY);
      var parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      return [];
    }
  }

  var state = {
    theme: loadTheme(),
    searchQuery: '',
    activeCategory: 'All',
    activeNav: 'recent',
    activeQuickTopic: null,
    infiniteScroll: false,
    infiniteBatches: 1,
    categoriesOpen: false,
    mobileMenuOpen: false,
    catalogWallpapers: WALLPAPERS.slice(),
    categoriesList: WALLPAPER_CATEGORIES.slice(),
    trendingTags: DEFAULT_TRENDING_TAGS.slice(),
    sectionsConfig: {
      recent: { enabled: true },
      popular: { enabled: true },
      featured: { enabled: true },
    },
    favorites: loadFavorites(),
    selectedWallpaperId: null,
    selectedFormat: 'JPG',
    activeSearchField: null,
    suggestionsDismissed: false,
    activeSuggestionIdx: -1,
    wallpaperStack: [],
    routeStack: [],
    historyDepth: 0,
    isFullscreen: false,
    savedScrollY: 0,
    pendingScrollRestore: false,
    pendingDeepLinkWallId: null,
    copiedLink: false,
    activeDevice: null,
    customSizeOpen: false,
    customWidth: '3840',
    customHeight: '2160',
    selectedSizesByDevice: {
      desktop: DEVICE_DOWNLOAD_CATEGORIES[0].sizes[0].id,
      phone: DEVICE_DOWNLOAD_CATEGORIES[1].sizes[0].id,
      tablet: DEVICE_DOWNLOAD_CATEGORIES[2].sizes[0].id,
      iphone: DEVICE_DOWNLOAD_CATEGORIES[3].sizes[0].id,
      ipad: DEVICE_DOWNLOAD_CATEGORIES[4].sizes[0].id,
    },
    downloadingKey: null,
    downloadingLabel: null,
    toastMessage: null,
    toastTimer: null,
    fireBurstCount: 0,
    isFireBursting: false,
    fireTimer: null,
    starBurstCount: 0,
    isStarBursting: false,
    starTimer: null,
    topicBurst: null,
    topicTimer: null,
    modalHeartMode: 'none',
    modalHeartCount: 0,
    modalHeartTimer: null,
    cardHeartModes: {},
    cardHeartTimers: {},
    pageSize: 16,
    lastFeedDigest: '',
    hasAdminFeedLoaded: false,
    preloadedUrls: {},
  };

  /* ============================================================================
   * 2B. BROWSER & HARDWARE BACK NAVIGATION HELPERS (PC & PHONE)
   * ============================================================================ */
  function getHomeUrl() {
    try {
      var url = new URL(window.location.href);
      url.searchParams.delete('wall');
      return (url.pathname + url.search + url.hash) || '/';
    } catch (e) {
      return window.location.pathname || '/';
    }
  }

  function getWallpaperUrl(wallId) {
    try {
      var url = new URL(window.location.href);
      url.searchParams.set('wall', wallId);
      return url.pathname + url.search + url.hash;
    } catch (e) {
      return '?wall=' + encodeURIComponent(wallId);
    }
  }

  function safePushHistory(st, url) {
    try {
      window.history.pushState(st, '', url);
    } catch (e) {
      try {
        window.history.pushState(st, '');
      } catch (err) {}
    }
  }

  function safeReplaceHistory(st, url) {
    try {
      window.history.replaceState(st, '', url);
    } catch (e) {
      try {
        window.history.replaceState(st, '');
      } catch (err) {}
    }
  }

  function getCurrentSnapshot(overrides) {
    var baseSnap = {
      lwView: state.isFullscreen
        ? 'fullscreen'
        : state.selectedWallpaperId
          ? 'wallpaper'
          : state.mobileMenuOpen
            ? 'drawer'
            : state.categoriesOpen
              ? 'categories'
              : 'home',
      wallId: state.selectedWallpaperId || undefined,
      nav: state.activeNav,
      category: state.activeCategory,
      topic: state.activeQuickTopic,
      query: state.searchQuery,
    };
    if (overrides) {
      for (var k in overrides) {
        if (Object.prototype.hasOwnProperty.call(overrides, k)) {
          baseSnap[k] = overrides[k];
        }
      }
    }
    return baseSnap;
  }

  function pushRouteSnapshot(nextSnapshot, url) {
    state.routeStack.push(getCurrentSnapshot());
    state.historyDepth += 1;
    safePushHistory(nextSnapshot, url);
  }

  function applySnapshotState(snap) {
    state.activeNav = (snap && snap.nav) || 'recent';
    state.activeCategory = (snap && snap.category) || 'All';
    state.activeQuickTopic = snap && snap.topic !== undefined ? snap.topic : null;
    state.searchQuery = (snap && snap.query) || '';
  }

  function syncHomeHistoryIfNeeded() {
    var st = window.history.state;
    var hasWallParam = false;
    try {
      hasWallParam = new URLSearchParams(window.location.search).has('wall');
    } catch (e) {}
    if ((st && st.lwView && st.lwView !== 'home') || hasWallParam) {
      safeReplaceHistory(getCurrentSnapshot({ lwView: 'home', wallId: undefined }), getHomeUrl());
    }
  }

  function clearSelectedToHomeState() {
    state.selectedWallpaperId = null;
    state.wallpaperStack = [];
    state.isFullscreen = false;
    state.pendingScrollRestore = false;
    syncHomeHistoryIfNeeded();
  }

  function setCategoriesOpenWithHistory(open) {
    if (open === state.categoriesOpen) return;
    if (open) {
      if (state.mobileMenuOpen) {
        state.mobileMenuOpen = false;
      }
      pushRouteSnapshot(
        getCurrentSnapshot({ lwView: 'categories', wallId: undefined }),
        state.selectedWallpaperId ? getWallpaperUrl(state.selectedWallpaperId) : getHomeUrl()
      );
      state.categoriesOpen = true;
      renderHeader();
    } else {
      state.categoriesOpen = false;
      var st = window.history.state;
      if (st && st.lwView === 'categories') {
        renderHeader();
        window.history.back();
        return;
      }
      renderHeader();
    }
  }

  function setMobileMenuOpenWithHistory(open) {
    if (open === state.mobileMenuOpen) return;
    if (open) {
      if (state.categoriesOpen) {
        state.categoriesOpen = false;
      }
      pushRouteSnapshot(
        getCurrentSnapshot({ lwView: 'drawer', wallId: undefined }),
        state.selectedWallpaperId ? getWallpaperUrl(state.selectedWallpaperId) : getHomeUrl()
      );
      state.mobileMenuOpen = true;
      renderHeader();
    } else {
      state.mobileMenuOpen = false;
      var st = window.history.state;
      if (st && st.lwView === 'drawer') {
        renderHeader();
        window.history.back();
        return;
      }
      renderHeader();
    }
  }

  function commitGalleryNavigation(nextFields, mode, skipHeaderRender) {
    var nextSnap = {
      lwView: 'home',
      wallId: undefined,
      nav: nextFields.nav,
      category: nextFields.category,
      topic: nextFields.topic,
      query: nextFields.query,
    };
    var st = window.history.state;
    var currView = st && st.lwView;
    var shouldReplaceTransientMenu = currView === 'categories' || currView === 'drawer';

    if (mode === 'replace' || shouldReplaceTransientMenu) {
      safeReplaceHistory(nextSnap, getHomeUrl());
    } else {
      pushRouteSnapshot(nextSnap, getHomeUrl());
    }

    state.categoriesOpen = false;
    state.mobileMenuOpen = false;
    state.pendingScrollRestore = false;
    state.wallpaperStack = [];
    state.isFullscreen = false;
    state.selectedWallpaperId = null;
    applySnapshotState(nextSnap);
    state.infiniteBatches = state.infiniteScroll ? 2 : 1;

    if (skipHeaderRender) {
      updateSearchIconsOnly();
      renderMainContent();
    } else {
      renderAll();
    }
  }

  function selectWallpaperWithHistory(item, options) {
    if (!item) return;
    var prevId = state.selectedWallpaperId;
    var replaceOnly = options && options.replaceHistory;
    var nextSnap = getCurrentSnapshot({
      lwView: state.isFullscreen ? 'fullscreen' : 'wallpaper',
      wallId: item.id,
    });

    if (!prevId) {
      state.savedScrollY = window.scrollY || window.pageYOffset || 0;
      state.wallpaperStack = [];
      pushRouteSnapshot(nextSnap, getWallpaperUrl(item.id));
    } else if (prevId !== item.id) {
      if (replaceOnly || state.isFullscreen) {
        safeReplaceHistory(nextSnap, getWallpaperUrl(item.id));
      } else {
        state.wallpaperStack.push(prevId);
        pushRouteSnapshot(nextSnap, getWallpaperUrl(item.id));
      }
    }
    state.categoriesOpen = false;
    state.mobileMenuOpen = false;
    state.selectedWallpaperId = item.id;
    state.selectedFormat =
      item.format === 'PNG' || item.format === 'WEBP' || item.format === 'JPG'
        ? item.format
        : 'JPG';
    state.activeDevice = null;
    state.customSizeOpen = false;
    state.copiedLink = false;
    state.modalHeartMode = 'none';
    var topSz = item.downloadSizes && item.downloadSizes[0];
    state.customWidth = String(topSz ? topSz.width : 3840);
    state.customHeight = String(topSz ? topSz.height : 2160);
    if (!state.isFullscreen) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  function enterFullscreenWithHistory() {
    if (!state.selectedWallpaperId) return;
    state.isFullscreen = true;
    pushRouteSnapshot(
      getCurrentSnapshot({ lwView: 'fullscreen', wallId: state.selectedWallpaperId }),
      getWallpaperUrl(state.selectedWallpaperId)
    );
    renderFullscreen();
  }

  function exitFullscreenWithHistory() {
    var st = window.history.state;
    if (st && st.lwView === 'fullscreen') {
      window.history.back();
      return;
    }
    if (state.routeStack.length > 0) state.routeStack.pop();
    state.historyDepth = Math.max(0, state.historyDepth - 1);
    state.isFullscreen = false;
    if (state.selectedWallpaperId) {
      safeReplaceHistory(
        getCurrentSnapshot({ lwView: 'wallpaper', wallId: state.selectedWallpaperId }),
        getWallpaperUrl(state.selectedWallpaperId)
      );
    }
    renderFullscreen();
  }

  function stepBackWithHistory() {
    var st = window.history.state;
    if (st && st.lwView === 'fullscreen') {
      window.history.go(-2);
      return;
    }
    if (state.historyDepth > 0 && st && st.lwView) {
      window.history.back();
      return;
    }
    if (state.routeStack.length > 0) {
      var prevSnap = state.routeStack.pop();
      state.historyDepth = Math.max(0, state.historyDepth - 1);
      applySnapshotState(prevSnap);
      if (prevSnap && prevSnap.lwView === 'wallpaper' && prevSnap.wallId) {
        var snapMatch = resolveWallpaperById(prevSnap.wallId);
        if (snapMatch) {
          state.selectedWallpaperId = snapMatch.id;
          state.isFullscreen = false;
          state.activeDevice = null;
          state.customSizeOpen = false;
          safeReplaceHistory(prevSnap, getWallpaperUrl(snapMatch.id));
          renderAll();
          return;
        }
      }
      state.pendingScrollRestore = Boolean(state.selectedWallpaperId);
      state.selectedWallpaperId = null;
      state.isFullscreen = false;
      safeReplaceHistory(
        getCurrentSnapshot({ lwView: 'home', wallId: undefined }),
        getHomeUrl()
      );
      renderAll();
      return;
    }
    if (state.wallpaperStack && state.wallpaperStack.length > 0) {
      var prevId = state.wallpaperStack.pop();
      var prevItem = resolveWallpaperById(prevId);
      if (prevItem) {
        state.selectedWallpaperId = prevItem.id;
        state.isFullscreen = false;
        state.activeDevice = null;
        state.customSizeOpen = false;
        safeReplaceHistory(
          getCurrentSnapshot({ lwView: 'wallpaper', wallId: prevItem.id }),
          getWallpaperUrl(prevItem.id)
        );
        renderMainContent();
        return;
      }
    }
    if (state.selectedWallpaperId) {
      state.pendingScrollRestore = true;
      state.wallpaperStack = [];
      state.selectedWallpaperId = null;
      state.isFullscreen = false;
      syncHomeHistoryIfNeeded();
      renderMainContent();
      return;
    }
    commitGalleryNavigation(
      { nav: 'recent', category: 'All', topic: null, query: '' },
      'replace'
    );
  }

  /* ============================================================================
   * 3. HELPERS & SVG ICONS
   * ============================================================================ */
  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getBaseId(id) {
    var s = String(id || '');
    var idx = s.indexOf('::batch');
    return idx >= 0 ? s.slice(0, idx) : s;
  }

  function svgIcon(name, cls, extraAttrs) {
    var c = cls || 'w-4 h-4';
    var attrs = extraAttrs ? ' ' + extraAttrs : '';
    var common =
      'viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="' +
      c +
      '"' +
      attrs;
    switch (name) {
      case 'search':
        return '<svg ' + common + '><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>';
      case 'x':
        return '<svg ' + common + '><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>';
      case 'infinity':
        return '<svg ' + common + '><path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"></path></svg>';
      case 'grid':
        return '<svg ' + common + '><rect width="7" height="7" x="3" y="3" rx="1"></rect><rect width="7" height="7" x="14" y="3" rx="1"></rect><rect width="7" height="7" x="14" y="14" rx="1"></rect><rect width="7" height="7" x="3" y="14" rx="1"></rect></svg>';
      case 'chevron-down':
        return '<svg ' + common + '><path d="m6 9 6 6 6-6"></path></svg>';
      case 'chevron-left':
        return '<svg ' + common + '><path d="m15 18-6-6 6-6"></path></svg>';
      case 'chevron-right':
        return '<svg ' + common + '><path d="m9 18 6-6-6-6"></path></svg>';
      case 'sun':
        return '<svg ' + common + '><circle cx="12" cy="12" r="4"></circle><path d="M12 2v2"></path><path d="M12 20v2"></path><path d="m4.93 4.93 1.41 1.41"></path><path d="m17.66 17.66 1.41 1.41"></path><path d="M2 12h2"></path><path d="M20 12h2"></path><path d="m6.34 17.66-1.41 1.41"></path><path d="m19.07 4.93-1.41 1.41"></path></svg>';
      case 'moon':
        return '<svg ' + common + '><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"></path></svg>';
      case 'menu':
        return '<svg ' + common + '><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>';
      case 'home':
        return '<svg ' + common + '><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"></path><path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path></svg>';
      case 'flame':
        return '<svg ' + common + '><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"></path></svg>';
      case 'star':
        return '<svg ' + common + '><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>';
      case 'layers':
        return '<svg ' + common + '><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"></path><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"></path><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"></path></svg>';
      case 'zap':
        return '<svg ' + common + '><path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"></path></svg>';
      case 'heart':
        return '<svg ' + common + '><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg>';
      case 'download':
        return '<svg ' + common + '><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" x2="12" y1="15" y2="3"></line></svg>';
      case 'image':
        return '<svg ' + common + '><rect width="18" height="18" x="3" y="3" rx="2" ry="2"></rect><circle cx="9" cy="9" r="2"></circle><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path></svg>';
      case 'search-x':
        return '<svg ' + common + '><path d="m13.5 8.5-5 5"></path><path d="m8.5 8.5 5 5"></path><circle cx="11" cy="11" r="8"></circle><path d="m21 21-4.3-4.3"></path></svg>';
      case 'rotate-ccw':
        return '<svg ' + common + '><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>';
      case 'arrow-left':
        return '<svg ' + common + '><path d="m12 19-7-7 7-7"></path><path d="M19 12H5"></path></svg>';
      case 'minimize':
        return '<svg ' + common + '><polyline points="4 14 10 14 10 20"></polyline><polyline points="20 10 14 10 14 4"></polyline><line x1="14" x2="21" y1="10" y2="3"></line><line x1="3" x2="10" y1="21" y2="14"></line></svg>';
      case 'maximize':
        return '<svg ' + common + '><polyline points="15 3 21 3 21 9"></polyline><polyline points="9 21 3 21 3 15"></polyline><line x1="21" x2="14" y1="3" y2="10"></line><line x1="3" x2="10" y1="21" y2="14"></line></svg>';
      case 'monitor':
        return '<svg ' + common + '><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg>';
      case 'smartphone':
        return '<svg ' + common + '><rect width="14" height="20" x="5" y="2" rx="2" ry="2"></rect><path d="M12 18h.01"></path></svg>';
      case 'iphone':
        return '<svg ' + common + '><rect x="6" y="2" width="12" height="20" rx="3"></rect><path d="M10 5h4"></path><path d="M11 19h2"></path></svg>';
      case 'ipad':
        return '<svg ' + common + '><rect x="4" y="2" width="16" height="20" rx="2.5"></rect><circle cx="12" cy="5" r="0.6" fill="currentColor"></circle><path d="M10 19h4"></path></svg>';
      case 'tablet':
        return '<svg ' + common + '><rect width="16" height="20" x="4" y="2" rx="2" ry="2"></rect><line x1="12" x2="12.01" y1="18" y2="18"></line></svg>';
      case 'sliders':
        return '<svg ' + common + '><line x1="21" x2="14" y1="4" y2="4"></line><line x1="10" x2="3" y1="4" y2="4"></line><line x1="21" x2="12" y1="12" y2="12"></line><line x1="8" x2="3" y1="12" y2="12"></line><line x1="21" x2="16" y1="20" y2="20"></line><line x1="12" x2="3" y1="20" y2="20"></line><line x1="14" x2="14" y1="2" y2="6"></line><line x1="8" x2="8" y1="10" y2="14"></line><line x1="16" x2="16" y1="18" y2="22"></line></svg>';
      case 'link':
        return '<svg ' + common + '><path d="M9 17H7A5 5 0 0 1 7 7h2"></path><path d="M15 7h2a5 5 0 1 1 0 10h-2"></path><line x1="8" x2="16" y1="12" y2="12"></line></svg>';
      case 'check':
        return '<svg ' + common + '><path d="M20 6 9 17l-5-5"></path></svg>';
      default:
        return '';
    }
  }

  function colorWithAlpha(color, alpha) {
    var clean = String(color || '#10B5A5').trim();
    if (clean.charAt(0) === '#') {
      var hex = clean.slice(1);
      var full =
        hex.length === 3
          ? hex
              .split('')
              .map(function (ch) {
                return ch + ch;
              })
              .join('')
          : hex.slice(0, 6);
      var num = parseInt(full, 16);
      if (!isNaN(num)) {
        var r = (num >> 16) & 255;
        var g = (num >> 8) & 255;
        var b = num & 255;
        return 'rgba(' + r + ', ' + g + ', ' + b + ', ' + alpha + ')';
      }
    }
    var pct = Math.round(Math.max(0, Math.min(1, alpha)) * 100);
    return 'color-mix(in srgb, ' + clean + ' ' + pct + '%, transparent)';
  }

  function getTagMotionClass(animation, isGta) {
    var anim = String(animation || 'none').toLowerCase();
    if (anim === 'none' || anim === 'off') return '';
    if (anim === 'gta6' || anim === 'gta' || anim === 'vice') {
      return isGta ? 'animate-gta6-aura' : 'animate-tag-pulse';
    }
    if (anim === 'pulse' || anim === 'aura' || anim === 'glow' || anim === 'neon') {
      return isGta ? 'animate-gta6-aura' : 'animate-tag-pulse';
    }
    if (anim === 'float') return 'animate-tag-float';
    if (anim === 'bounce') return 'animate-tag-bounce';
    return '';
  }

  function shouldShowSweep(animation, isGta) {
    var anim = String(animation || 'none').toLowerCase();
    return Boolean(
      isGta ||
        anim === 'shimmer' ||
        anim === 'sweep' ||
        anim === 'shine' ||
        anim === 'gta6' ||
        anim === 'gta'
    );
  }

  function syncThemeDom() {
    var root = document.documentElement;
    if (state.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    } catch (e) {}
  }

  function saveFavorites() {
    try {
      localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(state.favorites));
    } catch (e) {}
  }

  function showToast(message) {
    if (state.toastTimer) {
      clearTimeout(state.toastTimer);
    }
    state.toastMessage = message;
    renderToast();
    state.toastTimer = setTimeout(function () {
      state.toastMessage = null;
      renderToast();
    }, 2600);
  }

  function getCategoryCounts() {
    var counts = { All: state.catalogWallpapers.length };
    var lowerMap = {};
    for (var i = 0; i < state.categoriesList.length; i++) {
      var cat = state.categoriesList[i];
      if (cat !== 'All') {
        counts[cat] = 0;
        lowerMap[cat.toLowerCase()] = cat;
      }
    }
    for (var j = 0; j < state.catalogWallpapers.length; j++) {
      var wCat = String(state.catalogWallpapers[j].category || '').toLowerCase();
      var canonical = lowerMap[wCat];
      if (canonical) {
        counts[canonical] = (counts[canonical] || 0) + 1;
      }
    }
    return counts;
  }

  function getSelectedTopic() {
    if (!state.activeQuickTopic) return null;
    for (var i = 0; i < state.trendingTags.length; i++) {
      if (state.trendingTags[i].id === state.activeQuickTopic) {
        return state.trendingTags[i];
      }
    }
    return null;
  }

  function getFilteredWallpapers() {
    var q = state.searchQuery.trim().toLowerCase();
    var selectedTopic = getSelectedTopic();
    var activeSectionMeta =
      state.activeNav !== 'collections' ? state.sectionsConfig[state.activeNav] : null;
    var sectionOrderMap = null;

    if (activeSectionMeta && activeSectionMeta.itemIds && activeSectionMeta.itemIds.length > 0) {
      sectionOrderMap = {};
      for (var i = 0; i < activeSectionMeta.itemIds.length; i++) {
        sectionOrderMap[activeSectionMeta.itemIds[i]] = i;
      }
    }

    var sourceList;
    if (state.activeNav === 'collections') {
      sourceList = [];
      for (var f = 0; f < state.favorites.length; f++) {
        var favId = getBaseId(state.favorites[f]);
        for (var c = 0; c < state.catalogWallpapers.length; c++) {
          if (state.catalogWallpapers[c].id === favId) {
            sourceList.push(state.catalogWallpapers[c]);
            break;
          }
        }
      }
    } else {
      sourceList = state.catalogWallpapers;
    }

    var filtered = sourceList.filter(function (item) {
      if (state.activeNav !== 'collections') {
        if (sectionOrderMap) {
          if (!(item.id in sectionOrderMap)) return false;
        } else {
          if (state.activeNav === 'featured' && !item.featured) return false;
          if (state.activeNav === 'popular' && item.popular === false) return false;
          if (state.activeNav === 'recent' && item.recent === false) return false;
        }
      }

      if (
        state.activeCategory !== 'All' &&
        String(item.category || '').toLowerCase() !== state.activeCategory.toLowerCase()
      ) {
        return false;
      }

      if (selectedTopic && state.activeNav !== 'collections') {
        if (selectedTopic.categories && selectedTopic.categories.length > 0) {
          var catMatch = selectedTopic.categories.some(function (cat) {
            return cat.toLowerCase() === String(item.category || '').toLowerCase();
          });
          if (!catMatch) return false;
          if (selectedTopic.tone && item.tone !== selectedTopic.tone) return false;
          if (selectedTopic.featuredOnly && !item.featured) return false;
        } else {
          var needle = String(
            selectedTopic.tag || selectedTopic.query || selectedTopic.label || ''
          )
            .trim()
            .toLowerCase();
          if (needle) {
            var topicHaystack =
              item._searchText ||
              [item.title, item.category, item.description]
                .concat(item.tags || [])
                .join(' ')
                .toLowerCase();
            if (topicHaystack.indexOf(needle) === -1) return false;
          }
        }
      }

      if (q) {
        var searchHaystack =
          item._searchText ||
          [item.title, item.category, item.artist, item.description]
            .concat(item.tags || [])
            .join(' ')
            .toLowerCase();
        if (searchHaystack.indexOf(q) === -1) return false;
      }

      return true;
    });

    filtered.sort(function (a, b) {
      if (sectionOrderMap) {
        return (sectionOrderMap[a.id] || 0) - (sectionOrderMap[b.id] || 0);
      }
      if (state.activeNav === 'popular') return (b.views || 0) - (a.views || 0);
      return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
    });

    return filtered;
  }

  function resolveWallpaperById(id) {
    var baseId = getBaseId(id);
    for (var i = 0; i < state.catalogWallpapers.length; i++) {
      if (state.catalogWallpapers[i].id === id || state.catalogWallpapers[i].id === baseId) {
        return state.catalogWallpapers[i];
      }
    }
    return null;
  }

  function slugify(title) {
    return (
      String(title || 'wallpaper')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'wallpaper'
    );
  }

  function triggerBrowserDownload(url, filename) {
    var a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function matchesRequestedMime(blobType, ext) {
    var lower = String(blobType || '').toLowerCase();
    if (!lower) return false;
    if (ext === 'png') return lower.indexOf('png') !== -1;
    if (ext === 'webp') return lower.indexOf('webp') !== -1;
    return lower.indexOf('jpeg') !== -1 || lower.indexOf('jpg') !== -1;
  }

  function drawImageSourceToCanvas(imgSourceUrl, width, height, ext, filename, fallbackUrl) {
    return new Promise(function (resolve) {
      var img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        try {
          var targetW = width || img.naturalWidth || img.width || 3840;
          var targetH = height || img.naturalHeight || img.height || 2160;
          var canvas = document.createElement('canvas');
          canvas.width = targetW;
          canvas.height = targetH;
          var ctx = canvas.getContext('2d');
          if (!ctx) throw new Error('Canvas unavailable');

          var scale = Math.max(targetW / img.width, targetH / img.height);
          var dw = img.width * scale;
          var dh = img.height * scale;
          var dx = (targetW - dw) / 2;
          var dy = (targetH - dh) / 2;
          ctx.drawImage(img, dx, dy, dw, dh);

          var mime =
            ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg';
          canvas.toBlob(
            function (blob) {
              if (blob) {
                var objectUrl = URL.createObjectURL(blob);
                triggerBrowserDownload(objectUrl, filename);
                setTimeout(function () {
                  URL.revokeObjectURL(objectUrl);
                }, 1500);
              } else {
                triggerBrowserDownload(fallbackUrl || imgSourceUrl, filename);
              }
              resolve();
            },
            mime,
            0.94
          );
        } catch (err) {
          triggerBrowserDownload(fallbackUrl || imgSourceUrl, filename);
          resolve();
        }
      };
      img.onerror = function () {
        triggerBrowserDownload(fallbackUrl || imgSourceUrl, filename);
        resolve();
      };
      img.src = imgSourceUrl;
    });
  }

  function downloadWallpaperAtDimensions(item, width, height, directUrl, format) {
    var targetUrl = directUrl || item.imageUrl;
    var fmt = format || state.selectedFormat || item.format || 'JPG';
    var ext = fmt === 'PNG' ? 'png' : fmt === 'WEBP' ? 'webp' : 'jpg';
    var filename = 'litewalls-' + slugify(item.title) + '-' + width + 'x' + height + '.' + ext;

    if (!targetUrl) {
      return Promise.reject(new Error('No image URL available for this wallpaper.'));
    }

    if (directUrl && !targetUrl.startsWith('data:')) {
      return fetch(targetUrl, { mode: 'cors' })
        .then(function (res) {
          if (!res.ok) throw new Error('Fetch failed');
          return res.blob();
        })
        .then(function (blob) {
          if (matchesRequestedMime(blob.type, ext)) {
            var objectUrl = URL.createObjectURL(blob);
            triggerBrowserDownload(objectUrl, filename);
            setTimeout(function () {
              URL.revokeObjectURL(objectUrl);
            }, 1500);
            return;
          }
          var blobUrl = URL.createObjectURL(blob);
          return drawImageSourceToCanvas(blobUrl, width, height, ext, filename, targetUrl).finally(
            function () {
              URL.revokeObjectURL(blobUrl);
            }
          );
        })
        .catch(function () {
          return drawImageSourceToCanvas(targetUrl, width, height, ext, filename, targetUrl);
        });
    }

    if (!targetUrl.startsWith('data:')) {
      return fetch(targetUrl, { mode: 'cors' })
        .then(function (res) {
          if (!res.ok) throw new Error('Fetch failed');
          return res.blob();
        })
        .then(function (blob) {
          var blobUrl = URL.createObjectURL(blob);
          return drawImageSourceToCanvas(blobUrl, width, height, ext, filename, targetUrl).finally(
            function () {
              URL.revokeObjectURL(blobUrl);
            }
          );
        })
        .catch(function () {
          return drawImageSourceToCanvas(targetUrl, width, height, ext, filename, targetUrl);
        });
    }

    return drawImageSourceToCanvas(targetUrl, width, height, ext, filename, targetUrl);
  }

  /* ============================================================================
   * 4. LIVE ADMIN PANEL PUBLIC FEED & SSE REAL-TIME SYNC
   * ============================================================================ */
  function resolveAdminAsset(rawUrl, base) {
    if (typeof rawUrl !== 'string') return '';
    var trimmed = rawUrl.trim();
    if (!trimmed) return '';
    if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
    if (trimmed.indexOf('//') === 0) return 'https:' + trimmed;
    if (!base) return trimmed;
    return base + (trimmed.charAt(0) === '/' ? trimmed : '/' + trimmed);
  }

  function normalizeGlowVal(raw) {
    if (typeof raw === 'number' && isFinite(raw)) {
      if (raw <= 0) return 0;
      return raw > 1 ? Math.min(1, raw / 100) : Math.min(1, raw);
    }
    if (typeof raw === 'string') {
      var t = raw.trim().toLowerCase();
      if (!t || t === 'none' || t === 'off' || t === '0') return 0;
      if (t === 'low' || t === 'subtle') return 0.35;
      if (t === 'medium' || t === 'normal') return 0.65;
      if (t === 'high' || t === 'max' || t === 'intense') return 1;
      var num = parseFloat(t);
      if (isFinite(num)) return num > 1 ? Math.min(1, num / 100) : Math.max(0, Math.min(1, num));
    }
    return 0.6;
  }

  function computeCleanFeedDigest() {
    var wallSig = state.catalogWallpapers
      .map(function (w) {
        return (
          w.id +
          '|' +
          w.title +
          '|' +
          w.category +
          '|' +
          (w.imageUrl || '') +
          '|' +
          (w.createdAt || '') +
          '|' +
          (w.featured ? 1 : 0) +
          (w.popular ? 1 : 0) +
          (w.recent ? 1 : 0) +
          '|' +
          (w.downloadSizes ? w.downloadSizes.length : 0)
        );
      })
      .join(';');
    var secSig = JSON.stringify(state.sectionsConfig || {});
    var tagSig = state.trendingTags
      .map(function (t) {
        return t.id + ':' + t.label + ':' + t.highlightColor + ':' + t.animation + ':' + t.badgeStyle;
      })
      .join(';');
    var catSig = state.categoriesList.join(',');
    return wallSig + '#' + secSig + '#' + tagSig + '#' + catSig;
  }

  function preloadImageUrl(url) {
    if (!url || url.indexOf('data:') === 0 || state.preloadedUrls[url]) return;
    state.preloadedUrls[url] = true;
    var img = new Image();
    img.referrerPolicy = 'no-referrer';
    img.decoding = 'async';
    img.src = url;
  }

  function saveCleanFeedCache(raw) {
    try {
      if (!state.catalogWallpapers || state.catalogWallpapers.length === 0) {
        localStorage.removeItem(FEED_CACHE_STORAGE_KEY);
        return;
      }
      localStorage.setItem(FEED_CACHE_STORAGE_KEY, JSON.stringify(raw));
    } catch (e) {}
  }

  function loadCleanFeedCache() {
    try {
      var saved = localStorage.getItem(FEED_CACHE_STORAGE_KEY);
      if (!saved) return null;
      return JSON.parse(saved);
    } catch (e) {
      return null;
    }
  }

  function normalizeAdminFeed(raw, options) {
    if (!raw || typeof raw !== 'object') return;
    var fromCache = options && options.fromCache;
    var skipRender = options && options.skipRender;
    var payload =
      raw.data && typeof raw.data === 'object' && !Array.isArray(raw.data) ? raw.data : raw;
    var base = ADMIN_API_BASE_URL.replace(/\/+$/, '');

    var catIdMap = {};
    if (Array.isArray(payload.categories)) {
      payload.categories.forEach(function (c) {
        if (c && typeof c === 'object') {
          var cid = c.id != null ? c.id : c.slug != null ? c.slug : c._id;
          var cname = c.name || c.label || c.title;
          if (cid != null && typeof cname === 'string' && cname.trim()) {
            catIdMap[String(cid).trim()] = cname.trim();
          }
        }
      });
    }

    var rawItems = Array.isArray(payload)
      ? payload
      : Array.isArray(payload.wallpapers)
        ? payload.wallpapers
        : Array.isArray(payload.items)
          ? payload.items
          : Array.isArray(payload.photos)
            ? payload.photos
            : Array.isArray(payload.images)
              ? payload.images
              : null;

    var nextCatalog = state.catalogWallpapers;
    if (rawItems) {
      nextCatalog = rawItems.map(function (w, idx) {
        var imgUrl = resolveAdminAsset(
          w.imageUrl || w.url || w.image || w.src || w.fileUrl || w.originalUrl || w.previewUrl || w.thumbnailUrl || '',
          base
        );
        var rawCat = String(w.category || w.categoryName || 'Abstract').trim();
        var catIdKey = w.categoryId != null ? String(w.categoryId).trim() : w.category_id != null ? String(w.category_id).trim() : '';
        var resolvedCat = (catIdKey && catIdMap[catIdKey]) || catIdMap[rawCat] || rawCat || 'Abstract';
        var tags = Array.isArray(w.tags)
          ? w.tags
              .map(function (t) {
                return typeof t === 'string' ? t.trim() : t && typeof t === 'object' ? String(t.label || t.name || '') : '';
              })
              .filter(Boolean)
          : [];
        var titleStr = String(w.title || w.name || 'Wallpaper ' + (idx + 1));
        var artistStr = String(w.artist || w.author || w.creator || 'LITEWALLS Studio');
        var descStr = String(w.description || '');

        return {
          id: String(w.id != null ? w.id : w._id != null ? w._id : 'wall-' + idx),
          title: titleStr,
          category: resolvedCat,
          artist: artistStr,
          imageUrl: imgUrl,
          resolution: String(w.resolution || '3840 × 2160'),
          aspectRatio: '16:9',
          fileSize: String(w.fileSize || '4.8 MB'),
          format: String(w.format || 'JPG').toUpperCase(),
          views: Number(w.views || 0),
          downloads: Number(w.downloads || 0),
          createdAt: String(w.createdAt || w.created_at || w.uploadedAt || new Date().toISOString()),
          featured: Boolean(w.featured != null ? w.featured : w.isFeatured),
          popular: w.popular !== undefined ? Boolean(w.popular) : w.isPopular !== undefined ? Boolean(w.isPopular) : undefined,
          recent: w.recent !== undefined ? Boolean(w.recent) : w.isRecent !== undefined ? Boolean(w.isRecent) : undefined,
          tone: w.tone || 'teal',
          tags: tags,
          description: descStr,
          _searchText: [titleStr, resolvedCat, artistStr, descStr].concat(tags).join(' ').toLowerCase(),
          downloadSizes: Array.isArray(w.downloadSizes)
            ? (function () {
                var dedupMap = {};
                var out = [];
                w.downloadSizes.forEach(function (ds, sIdx) {
                  var dsUrl = resolveAdminAsset(ds.url || ds.downloadUrl || ds.href || ds.src || imgUrl, base);
                  var rawFmt = String(ds.format || ds.mimeType || ds.type || '').trim().toUpperCase();
                  var dsFmt;
                  if (rawFmt.indexOf('PNG') !== -1) dsFmt = 'PNG';
                  else if (rawFmt.indexOf('WEBP') !== -1) dsFmt = 'WEBP';
                  else if (rawFmt.indexOf('JPG') !== -1 || rawFmt.indexOf('JPEG') !== -1) dsFmt = 'JPG';
                  else if (/\.png($|\?)/i.test(dsUrl)) dsFmt = 'PNG';
                  else if (/\.webp($|\?)/i.test(dsUrl)) dsFmt = 'WEBP';
                  else if (/\.(jpe?g)($|\?)/i.test(dsUrl)) dsFmt = 'JPG';

                  var dw = Number(ds.width || 3840);
                  var dh = Number(ds.height || 2160);
                  var dedupKey = dw + 'x' + dh + '::' + (dsFmt || '');
                  if (dedupMap[dedupKey]) return;
                  dedupMap[dedupKey] = true;
                  out.push({
                    id: String(ds.id || 'sz-' + sIdx + (dsFmt ? '-' + dsFmt.toLowerCase() : '')),
                    label: String(ds.label || ds.name || dw + '×' + dh),
                    width: dw,
                    height: dh,
                    url: dsUrl,
                    fileSize: ds.fileSize,
                    format: dsFmt,
                  });
                });
                return out.length > 0 ? out : undefined;
              })()
            : undefined,
        };
      });
    }
    state.catalogWallpapers = nextCatalog;

    var seenCats = { All: true };
    var nextCats = ['All'];
    var pushCat = function (name) {
      var clean = typeof name === 'string' ? name.trim() : '';
      if (!clean || clean.toLowerCase() === 'all' || clean.toLowerCase() === 'all wallpapers') return;
      if (!seenCats[clean]) {
        seenCats[clean] = true;
        nextCats.push(clean);
      }
    };
    if (Array.isArray(payload.categories)) {
      payload.categories.forEach(function (c) {
        if (typeof c === 'string') pushCat(c);
        else if (c && typeof c === 'object' && c.enabled !== false && c.visible !== false) {
          pushCat(c.name || c.label || c.title || c.slug || '');
        }
      });
    }
    state.catalogWallpapers.forEach(function (w) {
      pushCat(w.category);
    });
    state.categoriesList = nextCats;

    if (Array.isArray(payload.trendingTags)) {
      state.trendingTags = payload.trendingTags
        .filter(function (t) {
          return t && (typeof t === 'string' || (t.enabled !== false && t.active !== false && t.visible !== false));
        })
        .map(function (t, idx) {
          if (typeof t === 'string') {
            return {
              id: t.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tag-' + idx,
              label: t,
              highlightColor: '#10B5A5',
              glowIntensity: 0,
              animation: 'none',
              badgeStyle: 'minimal',
              showBolt: false,
            };
          }
          var label = String(t.label || t.name || t.title || t.tag || t.text || '').trim();
          return {
            id: String(t.id || t.slug || label.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'tag-' + idx),
            label: label,
            highlightColor: String(t.highlightColor || t.color || t.accentColor || '#10B5A5'),
            glowIntensity: normalizeGlowVal(t.glowIntensity != null ? t.glowIntensity : t.glow),
            animation: String(t.animation || t.effect || 'none').toLowerCase(),
            badgeStyle: String(t.badgeStyle || t.style || 'minimal').toLowerCase(),
            showBolt: Boolean(t.showBolt != null ? t.showBolt : t.bolt != null ? t.bolt : t.isHot),
            categories: Array.isArray(t.categories) ? t.categories : t.category ? [t.category] : undefined,
            tone: t.tone,
            featuredOnly: Boolean(t.featuredOnly),
            query: t.query,
            tag: t.tag,
          };
        })
        .filter(function (t) {
          return Boolean(t.label);
        });
    }

    if (payload.sections && typeof payload.sections === 'object') {
      var nextSections = {
        recent: { enabled: true },
        popular: { enabled: true },
        featured: { enabled: true },
      };
      ['recent', 'popular', 'featured'].forEach(function (secKey) {
        var val = payload.sections[secKey];
        if (val === undefined || val === null) return;
        if (typeof val === 'boolean') {
          nextSections[secKey] = { enabled: val };
        } else if (Array.isArray(val)) {
          nextSections[secKey] = { enabled: true, itemIds: val.map(String) };
        } else if (typeof val === 'object') {
          var rawList = val.items || val.wallpapers || val.wallpaperIds || val.ids;
          nextSections[secKey] = {
            enabled: val.enabled !== undefined ? Boolean(val.enabled) : val.visible !== undefined ? Boolean(val.visible) : true,
            title: val.title || val.label,
            itemIds: Array.isArray(rawList)
              ? rawList.map(function (entry) {
                  return typeof entry === 'object' && entry ? String(entry.id || entry._id || '') : String(entry);
                }).filter(Boolean)
              : undefined,
          };
        }
      });
      state.sectionsConfig = nextSections;
    }

    var nextDigest = computeCleanFeedDigest();
    if (state.hasAdminFeedLoaded && nextDigest === state.lastFeedDigest) {
      return;
    }
    state.lastFeedDigest = nextDigest;
    state.hasAdminFeedLoaded = true;
    if (!fromCache) {
      saveCleanFeedCache(raw);
    }

    if (state.pendingDeepLinkWallId && !state.selectedWallpaperId) {
      var deepMatch = resolveWallpaperById(state.pendingDeepLinkWallId);
      state.pendingDeepLinkWallId = null;
      if (deepMatch) {
        state.savedScrollY = 0;
        var homeSnap = { lwView: 'home', nav: 'recent', category: 'All', topic: null, query: '' };
        safeReplaceHistory(homeSnap, getHomeUrl());
        state.routeStack = [homeSnap];
        state.historyDepth = 1;
        safePushHistory(
          { lwView: 'wallpaper', wallId: deepMatch.id, nav: 'recent', category: 'All', topic: null, query: '' },
          getWallpaperUrl(deepMatch.id)
        );
        state.selectedWallpaperId = deepMatch.id;
        state.selectedFormat =
          deepMatch.format === 'PNG' || deepMatch.format === 'WEBP' || deepMatch.format === 'JPG'
            ? deepMatch.format
            : 'JPG';
      } else {
        safeReplaceHistory(
          { lwView: 'home', nav: 'recent', category: 'All', topic: null, query: '' },
          getHomeUrl()
        );
      }
    } else if (state.selectedWallpaperId && !resolveWallpaperById(state.selectedWallpaperId)) {
      clearSelectedToHomeState();
      showToast('Wallpaper removed from gallery');
    }

    if (!skipRender) {
      renderAll();
    }
  }

  function initOptionalAdminSync() {
    if (!ADMIN_API_BASE_URL) return;
    var base = ADMIN_API_BASE_URL.replace(/\/+$/, '');
    var feedUrl = base + '/api/public/feed';
    var eventsUrl = base + '/api/events';
    var sseConnected = false;

    var fetchFeed = function () {
      fetch(feedUrl, { method: 'GET', cache: 'no-store', headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) return r.json();
          return fetch(feedUrl, {
            method: 'GET',
            cache: 'no-store',
            credentials: 'include',
            headers: { Accept: 'application/json' },
          }).then(function (rc) {
            return rc.ok ? rc.json() : null;
          });
        })
        .then(function (data) {
          if (data) normalizeAdminFeed(data);
        })
        .catch(function () {});
    };

    fetchFeed();

    if (typeof EventSource !== 'undefined') {
      var triedCreds = false;
      var hasOpened = false;
      var connectSse = function (withCreds) {
        try {
          var es = withCreds
            ? new EventSource(eventsUrl, { withCredentials: true })
            : new EventSource(eventsUrl);
          es.onopen = function () {
            hasOpened = true;
            sseConnected = true;
          };
          ['state_updated', 'wallpaper_added', 'wallpaper_updated', 'wallpaper_deleted'].forEach(
            function (evt) {
              es.addEventListener(evt, fetchFeed);
            }
          );
          es.onerror = function () {
            sseConnected = false;
            if (!hasOpened && !triedCreds && !withCreds) {
              triedCreds = true;
              es.close();
              connectSse(true);
            }
          };
        } catch (e) {}
      };
      connectSse(false);
    }

    window.addEventListener('focus', function () {
      if (document.visibilityState === 'visible') fetchFeed();
    });
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'visible') fetchFeed();
    });
    setInterval(function () {
      if (!sseConnected && document.visibilityState === 'visible') fetchFeed();
    }, 15000);
  }

  /* ============================================================================
   * 5. DOM SKELETON & RENDERING (PRESERVING ALL ANIMATIONS & FOCUS)
   * ============================================================================ */
  var rootEl = document.getElementById('root');
  var refs = {};

  function buildAppShell() {
    rootEl.innerHTML =
      '<div class="min-h-screen flex flex-col bg-slate-50 dark:bg-[#25282D] text-slate-900 dark:text-white transition-colors">' +
      '  <div id="lw-header-mount"></div>' +
      '  <main class="flex-1 max-w-[1440px] w-full mx-auto px-2.5 sm:px-6 lg:px-8 pt-3 sm:pt-8 space-y-4 sm:space-y-8">' +
      '    <div id="lw-categorybar-mount"></div>' +
      '    <div id="lw-content-mount"></div>' +
      '  </main>' +
      '  <div id="lw-footer-mount"></div>' +
      '  <div id="lw-fullscreen-mount"></div>' +
      '  <div id="lw-toast-mount"></div>' +
      '</div>';

    refs.headerMount = document.getElementById('lw-header-mount');
    refs.categoryBarMount = document.getElementById('lw-categorybar-mount');
    refs.contentMount = document.getElementById('lw-content-mount');
    refs.footerMount = document.getElementById('lw-footer-mount');
    refs.fullscreenMount = document.getElementById('lw-fullscreen-mount');
    refs.toastMount = document.getElementById('lw-toast-mount');
  }

  function renderHeader() {
    var counts = getCategoryCounts();
    var isDark = state.theme === 'dark';
    var catMenuItemsHtml = state.categoriesList
      .map(function (category) {
        var isActive = state.activeCategory === category;
        var count = counts[category] || 0;
        var label = category === 'All' ? 'All Wallpapers' : category;
        return (
          '<button type="button" role="menuitem" data-action="select-category" data-category="' +
          escapeHtml(category) +
          '" class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ' +
          (isActive
            ? 'bg-[#10B5A5]/20 border border-[#10B5A5]/35 text-[#0B7F73] dark:text-[#2CE0CE] font-semibold'
            : 'border border-transparent text-slate-900 dark:text-white/95 font-medium hover:bg-slate-900/6 dark:hover:bg-white/10') +
          '">' +
          '<span class="truncate">' +
          escapeHtml(label) +
          '</span>' +
          '<span class="text-[11px] font-mono tabular-nums text-slate-600 dark:text-[#C5CCD1] bg-slate-900/6 dark:bg-white/10 px-1.5 py-0.5 rounded-md">' +
          count +
          '</span></button>'
        );
      })
      .join('');

    var navEntries = [];
    if (!state.sectionsConfig.recent || state.sectionsConfig.recent.enabled !== false) {
      navEntries.push({
        key: 'recent',
        label: (state.sectionsConfig.recent && state.sectionsConfig.recent.title) || 'Recent',
      });
    }
    if (!state.sectionsConfig.popular || state.sectionsConfig.popular.enabled !== false) {
      navEntries.push({
        key: 'popular',
        label: (state.sectionsConfig.popular && state.sectionsConfig.popular.title) || 'Popular',
      });
    }
    if (!state.sectionsConfig.featured || state.sectionsConfig.featured.enabled !== false) {
      navEntries.push({
        key: 'featured',
        label: (state.sectionsConfig.featured && state.sectionsConfig.featured.title) || 'Featured',
      });
    }
    navEntries.push({
      key: 'collections',
      label: 'Collections (' + state.favorites.length + ')',
    });

    if (!state.isFullscreen) {
      document.body.style.overflow = state.mobileMenuOpen ? 'hidden' : '';
    }

    var drawerHtml = state.mobileMenuOpen
        ? '<div class="fixed inset-0 z-50 lg:hidden flex">' +
        '  <div data-action="close-mobile-menu" class="fixed inset-0 bg-black/65 backdrop-blur-xs"></div>' +
        '  <div class="relative ml-auto w-80 max-w-[85vw] h-full bg-white dark:bg-[#1D2024] border-l border-slate-200 dark:border-[#2C3138] p-5 flex flex-col z-10 overflow-y-auto overscroll-contain">' +
        '    <div class="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-[#202326]">' +
        '      <span class="font-display text-lg font-extrabold tracking-tight">' +
        '        <span class="text-slate-900 dark:text-white">LITE</span>' +
        '        <span class="text-[#10B5A5]">WALLS</span>' +
        '      </span>' +
        '      <button type="button" data-action="close-mobile-menu" aria-label="Close navigation menu" class="w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 dark:bg-[#202326] text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white cursor-pointer">' +
        svgIcon('x', 'w-5 h-5') +
        '      </button>' +
        '    </div>' +
        '    <div class="py-4 space-y-1 border-b border-slate-200 dark:border-[#202326]">' +
        '      <div class="px-2 pb-1 text-xs font-medium text-slate-500 dark:text-[#AEB4B8]">Explore</div>' +
        navEntries
          .map(function (entry) {
            var active = state.activeNav === entry.key;
            return (
              '<button type="button" data-action="select-nav" data-nav="' +
              entry.key +
              '" class="w-full text-left px-3 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ' +
              (active
                ? 'bg-[#10B5A5]/15 text-[#0F9689] dark:text-[#10B5A5]'
                : 'text-slate-800 dark:text-white hover:bg-slate-100 dark:hover:bg-[#202326]') +
              '">' +
              escapeHtml(entry.label) +
              '</button>'
            );
          })
          .join('') +
        '    </div>' +
        '    <div class="py-4 space-y-1 flex-1">' +
        '      <div class="px-2 pb-1 text-xs font-medium text-slate-500 dark:text-[#AEB4B8]">Categories</div>' +
        state.categoriesList
          .map(function (category) {
            var active = state.activeCategory === category;
            var count = counts[category] || 0;
            return (
              '<button type="button" data-action="select-category" data-category="' +
              escapeHtml(category) +
              '" class="w-full flex items-center justify-between px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer ' +
              (active
                ? 'bg-[#10B5A5]/15 text-[#0F9689] dark:text-[#10B5A5] font-medium'
                : 'text-slate-600 dark:text-[#AEB4B8] hover:bg-slate-100 dark:hover:bg-[#202326] hover:text-slate-900 dark:hover:text-white') +
              '">' +
              '<span>' +
              escapeHtml(category === 'All' ? 'All Wallpapers' : category) +
              '</span>' +
              '<span class="text-xs font-mono tabular-nums opacity-75">' +
              count +
              '</span></button>'
            );
          })
          .join('') +
        '    </div>' +
        '  </div>' +
        '</div>'
      : '';

    refs.headerMount.innerHTML =
      '<header class="sticky top-0 z-40 w-full bg-white/92 dark:bg-[#1D2024]/95 backdrop-blur-md border-b border-slate-200 dark:border-[#2C3138] transition-colors">' +
      '  <div class="w-full px-3 sm:px-5 lg:px-6 h-14 sm:h-16 flex md:grid md:grid-cols-[1fr_auto_1fr] items-center justify-between gap-2 sm:gap-4">' +
      '    <button type="button" data-action="reset-home" aria-label="LITEWALLS Home" class="relative overflow-hidden justify-self-start flex items-center gap-1.5 sm:gap-2.5 shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B5A5] rounded-xl px-2 sm:px-3 py-1 sm:py-1.5 cursor-pointer group border bg-gradient-to-r from-white via-sky-50/90 to-teal-50/85 dark:from-[#23272D] dark:via-[#1E2B2E] dark:to-[#20242A] border-sky-200/90 dark:border-[#10B5A5]/45 shadow-[0_4px_16px_-4px_rgba(14,165,233,0.25),0_1px_3px_rgba(15,23,42,0.06)] dark:shadow-[0_0_22px_-4px_rgba(16,181,165,0.38)] hover:-translate-y-[1.5px] hover:scale-[1.02] active:scale-[0.98] hover:border-sky-300 dark:hover:border-cyan-400/70 hover:shadow-[0_8px_28px_-4px_rgba(14,165,233,0.42),0_0_18px_-4px_rgba(16,181,165,0.3)] dark:hover:shadow-[0_0_32px_-2px_rgba(34,211,238,0.65)] transition-all duration-300 ease-out">' +
      '      <span aria-hidden="true" class="pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/90 dark:via-cyan-300/25 to-transparent animate-brand-sheen"></span>' +
      '      <span aria-hidden="true" class="pointer-events-none absolute inset-y-0 -left-1/2 w-1/2 -skew-x-20 bg-gradient-to-r from-transparent via-sky-200/70 dark:via-[#10B5A5]/35 to-transparent translate-x-0 group-hover:translate-x-[360%] transition-transform duration-600 ease-out"></span>' +
      '      <span class="relative w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-gradient-to-br from-white via-sky-50 to-teal-100/80 dark:from-[#1B2226] dark:via-[#1E2E32] dark:to-[#182226] border border-sky-300/80 dark:border-[#10B5A5]/50 flex items-center justify-center animate-brand-emblem animate-brand-mode-pop group-hover:scale-110 transition-transform duration-300">' +
      '        <span aria-hidden="true" class="pointer-events-none absolute inset-0.5 rounded-[5px] border border-dashed border-sky-400/55 dark:border-cyan-400/45 animate-brand-orbit"></span>' +
      '        <span class="relative w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-[2px] border-2 border-[#0F9689] dark:border-[#10B5A5] bg-sky-400/20 dark:bg-cyan-400/20 group-hover:border-sky-600 dark:group-hover:border-cyan-300 animate-brand-diamond flex items-center justify-center transition-colors duration-300">' +
      '          <span class="w-1 h-1 rounded-full bg-sky-500 dark:bg-cyan-300"></span>' +
      '        </span>' +
      '        <span aria-hidden="true" class="pointer-events-none absolute -top-0.5 -right-0.5 w-1.5 h-1.5 rounded-full bg-sky-400 dark:bg-cyan-300 shadow-[0_0_6px_rgba(14,165,233,0.9)] dark:shadow-[0_0_8px_rgba(34,211,238,1)] animate-brand-sparkle"></span>' +
      '      </span>' +
      '      <span class="relative flex flex-col justify-center animate-brand-mode-pop">' +
      '        <span class="font-display text-[15px] sm:text-[21px] leading-none font-extrabold tracking-tight whitespace-nowrap select-none flex items-center">' +
      '          <span class="bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-800 dark:from-white dark:via-cyan-100 dark:to-white bg-clip-text text-transparent animate-brand-text-flow">LITE</span>' +
      '          <span class="bg-gradient-to-r from-[#0F9689] via-sky-500 to-emerald-500 dark:from-[#10B5A5] dark:via-cyan-300 dark:to-emerald-300 bg-clip-text text-transparent animate-brand-text-flow drop-shadow-[0_2px_10px_rgba(14,165,233,0.3)] dark:drop-shadow-[0_0_16px_rgba(34,211,238,0.75)]">WALLS</span>' +
      '        </span>' +
      '        <span aria-hidden="true" class="mt-0.5 h-[2px] w-full rounded-full bg-gradient-to-r from-sky-500 via-[#0F9689] to-emerald-400 dark:from-[#10B5A5] dark:via-cyan-300 dark:to-emerald-400 animate-brand-underline shadow-[0_1px_6px_rgba(14,165,233,0.4)] dark:shadow-[0_0_8px_rgba(34,211,238,0.75)]"></span>' +
      '      </span>' +
      '    </button>' +
      '    <div class="hidden md:flex justify-self-center">' +
      '      <div id="lw-search-desktop-wrap" class="relative md:w-64 lg:w-[430px] xl:w-[500px] group">' +
      '        <div aria-hidden="true" class="pointer-events-none absolute -inset-1 rounded-full bg-slate-900/12 dark:bg-[#10B5A5]/25 blur-md opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200"></div>' +
      '        <input id="lw-search-desktop" type="search" value="' +
      escapeHtml(state.searchQuery) +
      '" placeholder="Search wallpapers" aria-label="Search wallpapers" aria-autocomplete="list" class="relative w-full h-9 pl-4 pr-11 rounded-full bg-slate-100/95 dark:bg-[#282C32] border border-slate-900/25 dark:border-[#363B43] shadow-[0_2px_8px_-3px_rgba(0,0,0,0.18)] dark:shadow-none hover:border-slate-900/55 dark:hover:border-[#10B5A5]/60 hover:shadow-[0_6px_20px_-4px_rgba(15,23,42,0.28)] dark:hover:shadow-[0_6px_24px_-4px_rgba(16,181,165,0.38)] focus:shadow-[0_6px_22px_-4px_rgba(15,23,42,0.32)] dark:focus:shadow-[0_6px_24px_-4px_rgba(16,181,165,0.35)] text-sm text-slate-900 dark:text-white placeholder:text-slate-400/70 dark:placeholder:text-[#8E96A0]/55 focus:outline-none focus:border-slate-900/70 dark:focus:border-[#10B5A5] focus:ring-1 focus:ring-slate-900/20 dark:focus:ring-[#10B5A5]/40 transition-[border-color,box-shadow] duration-200" />' +
      '        <span id="lw-search-desktop-icon">' +
      (state.searchQuery
        ? '<button type="button" data-action="clear-search" aria-label="Clear search" class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-700 dark:text-[#AEB4B8] hover:text-slate-950 dark:hover:text-white rounded-full cursor-pointer">' +
          svgIcon('x', 'w-3.5 h-3.5') +
          '</button>'
        : '<span aria-hidden="true" class="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-transparent dark:text-[#AEB4B8] group-hover:bg-black dark:group-hover:bg-transparent dark:group-hover:text-[#10B5A5] group-focus-within:bg-black dark:group-focus-within:bg-transparent dark:group-focus-within:text-[#10B5A5] flex items-center justify-center shadow-sm dark:shadow-none transition-colors duration-200">' +
          svgIcon('search', 'w-3.5 h-3.5') +
          '</span>') +
      '        </span>' +
      '        <div id="lw-search-desktop-suggestions">' +
      renderSuggestionDropdownHtml('desktop') +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      '    <div class="justify-self-end flex items-center gap-1 sm:gap-2 shrink-0">' +
      '      <div class="relative shrink-0" id="lw-categories-dropdown-wrap">' +
      '        <button type="button" data-action="toggle-categories" aria-expanded="' +
      (state.categoriesOpen ? 'true' : 'false') +
      '" aria-haspopup="menu" aria-label="Categories" class="h-8 sm:h-9 px-2 sm:px-3.5 rounded-lg text-xs sm:text-sm font-medium flex items-center gap-1 sm:gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ' +
      (state.categoriesOpen || state.activeCategory !== 'All'
        ? 'bg-[#10B5A5]/15 border-[#10B5A5]/70 text-[#0F9689] dark:text-[#10B5A5]'
        : 'bg-slate-100/90 dark:bg-[#2B2F36] border-slate-200 dark:border-[#3A3F47] text-slate-700 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-[#343942] hover:border-slate-300 dark:hover:border-[#4A505A]') +
      '">' +
      svgIcon('grid', 'w-3.5 h-3.5 sm:w-4 sm:h-4') +
      '          <span class="hidden sm:inline">' +
      escapeHtml(state.activeCategory === 'All' ? 'Categories' : state.activeCategory) +
      '</span>' +
      svgIcon(
        'chevron-down',
        'w-3 h-3 sm:w-3.5 sm:h-3.5 transition-transform duration-150 ' +
          (state.categoriesOpen ? 'rotate-180' : '')
      ) +
      '        </button>' +
      (state.categoriesOpen
        ? '<div role="menu" aria-label="All wallpaper categories" class="absolute -right-10 sm:right-0 mt-2 w-[min(17.5rem,calc(100vw-1.5rem))] sm:w-72 rounded-2xl bg-white/80 dark:bg-[#1D2024]/80 backdrop-blur-2xl backdrop-saturate-150 border border-slate-200/90 dark:border-white/15 shadow-2xl shadow-black/25 dark:shadow-black/85 p-2.5 sm:p-3 z-50">' +
          '  <div class="px-2 pb-2 mb-2 border-b border-slate-200/80 dark:border-white/12 flex items-center justify-between">' +
          '    <span class="text-xs font-semibold tracking-wide text-slate-700 dark:text-[#CBD2D6]">All Categories</span>' +
          '    <button type="button" data-action="close-categories" aria-label="Close categories" class="p-1 rounded-md text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white cursor-pointer">' +
          svgIcon('x', 'w-3.5 h-3.5') +
          '    </button>' +
          '  </div>' +
          '  <div class="grid grid-cols-1 gap-1 max-h-[60vh] sm:max-h-[360px] overflow-y-auto overscroll-contain pr-0.5">' +
          catMenuItemsHtml +
          '  </div>' +
          '</div>'
        : '') +
      '      </div>' +
      '      <div class="shrink-0">' +
      '        <button type="button" role="switch" data-action="toggle-infinite" aria-checked="' +
      (state.infiniteScroll ? 'true' : 'false') +
      '" aria-label="' +
      (state.infiniteScroll ? 'Turn off Infinity Scroll' : 'Turn on Infinity Scroll') +
      '" title="' +
      (state.infiniteScroll ? 'Infinity Scroll: ON' : 'Infinity Scroll: OFF') +
      '" class="h-9 sm:h-10 px-2 sm:px-3 rounded-xl flex flex-col items-center justify-center gap-[3px] transition-all shrink-0 cursor-pointer border ' +
      (state.infiniteScroll
        ? 'bg-[#10B5A5]/15 border-[#10B5A5] text-[#0F9689] dark:text-[#2CE0CE] shadow-[0_0_12px_-3px_rgba(16,181,165,0.45)]'
        : 'bg-slate-100/90 dark:bg-[#2B2F36] border-slate-300/80 dark:border-[#3A3F47] text-slate-700 dark:text-slate-200 hover:bg-slate-200/70 dark:hover:bg-[#343942] hover:border-slate-400 dark:hover:border-[#4A505A]') +
      '">' +
      '          <span class="max-[374px]:text-[8.5px] text-[9.5px] sm:text-[11px] font-semibold leading-none tracking-tight whitespace-nowrap">Infinity Scroll</span>' +
      '          <span class="flex items-center gap-1 sm:gap-1.5">' +
      svgIcon('infinity', 'w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0') +
      '            <span aria-hidden="true" class="relative inline-flex w-6 h-3 sm:w-7 sm:h-3.5 rounded-full transition-colors duration-200 p-[2px] ' +
      (state.infiniteScroll ? 'bg-[#10B5A5]' : 'bg-slate-300 dark:bg-[#484F5A]') +
      '">' +
      '              <span class="w-2 h-2 sm:w-2.5 sm:h-2.5 rounded-full bg-white shadow-xs transition-transform duration-200 ' +
      (state.infiniteScroll ? 'translate-x-3 sm:translate-x-3.5' : 'translate-x-0') +
      '"></span>' +
      '            </span>' +
      '            <span class="text-[8px] sm:text-[9px] font-extrabold leading-none tracking-wider uppercase ' +
      (state.infiniteScroll ? 'text-[#0B7F73] dark:text-[#2CE0CE]' : 'text-slate-500 dark:text-[#8E96A0]') +
      '">' +
      (state.infiniteScroll ? 'ON' : 'OFF') +
      '</span>' +
      '          </span>' +
      '        </button>' +
      '      </div>' +
      '      <button type="button" data-action="toggle-theme" aria-label="' +
      (isDark ? 'Switch to light mode' : 'Switch to dark mode') +
      '" title="' +
      (isDark ? 'Switch to light mode' : 'Switch to dark mode') +
      '" class="w-8 h-8 sm:w-9 sm:h-9 rounded-lg sm:rounded-full bg-slate-100/90 dark:bg-[#2B2F36] border border-slate-200 dark:border-[#3A3F47] hover:bg-slate-200/70 dark:hover:bg-[#343942] hover:border-[#10B5A5]/60 text-slate-700 dark:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0">' +
      (isDark
        ? svgIcon('sun', 'w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#10B5A5]')
        : svgIcon('moon', 'w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0F9689]')) +
      '      </button>' +
      '      <button type="button" data-action="open-mobile-menu" aria-label="Open navigation menu" class="lg:hidden w-8 h-8 sm:w-9 sm:h-9 flex items-center justify-center rounded-lg sm:rounded-full bg-slate-100/90 dark:bg-[#2B2F36] border border-slate-200 dark:border-[#3A3F47] text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer">' +
      svgIcon('menu', 'w-4 h-4 sm:w-5 sm:h-5') +
      '      </button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="md:hidden px-3 pb-2.5 pt-0.5 flex justify-center">' +
      '    <div id="lw-search-mobile-wrap" class="relative w-72 max-w-[86%] group">' +
      '      <div aria-hidden="true" class="pointer-events-none absolute -inset-1 rounded-full bg-[#10B5A5]/20 dark:bg-[#10B5A5]/25 blur-md opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200"></div>' +
      '      <input id="lw-search-mobile" type="search" value="' +
      escapeHtml(state.searchQuery) +
      '" placeholder="Search wallpapers" aria-label="Search wallpapers on mobile" aria-autocomplete="list" class="relative w-full h-8 pl-3.5 pr-8 rounded-full bg-slate-100 dark:bg-[#282C32] border border-slate-200 dark:border-[#363B43] hover:border-[#10B5A5]/60 hover:shadow-[0_4px_18px_-4px_rgba(16,181,165,0.28)] dark:hover:shadow-[0_4px_20px_-4px_rgba(16,181,165,0.38)] focus:shadow-[0_4px_20px_-4px_rgba(16,181,165,0.35)] text-xs text-slate-900 dark:text-white placeholder:text-slate-400/70 dark:placeholder:text-[#8E96A0]/55 focus:outline-none focus:border-[#10B5A5] focus:ring-1 focus:ring-[#10B5A5]/40 transition-[border-color,box-shadow] duration-200" />' +
      '      <span id="lw-search-mobile-icon">' +
      (state.searchQuery
        ? '<button type="button" data-action="clear-search" aria-label="Clear mobile search" class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white rounded-full cursor-pointer">' +
          svgIcon('x', 'w-3.5 h-3.5') +
          '</button>'
        : svgIcon(
            'search',
            'w-3.5 h-3.5 text-slate-400 dark:text-[#AEB4B8] group-hover:text-[#0F9689] dark:group-hover:text-[#10B5A5] group-focus-within:text-[#10B5A5] transition-colors absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none'
          )) +
      '      </span>' +
      '      <div id="lw-search-mobile-suggestions">' +
      renderSuggestionDropdownHtml('mobile') +
      '      </div>' +
      '    </div>' +
      '  </div>' +
      '</header>' +
      drawerHtml;
  }

  function getSearchSuggestions(query) {
    var q = String(query || '').trim().toLowerCase();
    if (!q || !state.catalogWallpapers || state.catalogWallpapers.length === 0) return [];

    var scored = [];
    for (var i = 0; i < state.catalogWallpapers.length; i++) {
      var item = state.catalogWallpapers[i];
      var titleLower = String(item.title || '').toLowerCase();
      var score = 0;
      if (titleLower.indexOf(q) === 0) {
        score = 4;
      } else if (
        titleLower.split(/\s+/).some(function (word) {
          return word.indexOf(q) === 0;
        })
      ) {
        score = 3;
      } else if (titleLower.indexOf(q) !== -1) {
        score = 2;
      } else if (
        String(item.category || '').toLowerCase().indexOf(q) !== -1 ||
        String(item.artist || '').toLowerCase().indexOf(q) !== -1 ||
        (Array.isArray(item.tags) &&
          item.tags.some(function (t) {
            return String(t).toLowerCase().indexOf(q) !== -1;
          }))
      ) {
        score = 1;
      }
      if (score > 0) {
        scored.push({ item: item, score: score });
      }
    }

    scored.sort(function (a, b) {
      return b.score - a.score;
    });

    var unique = [];
    var seen = {};
    for (var j = 0; j < scored.length; j++) {
      var w = scored[j].item;
      var key = String(w.title || '').trim().toLowerCase();
      if (!key || seen[key]) continue;
      seen[key] = true;
      unique.push(w);
      if (unique.length >= 8) break;
    }
    return unique;
  }

  function renderHighlightedTitleHtml(title, query) {
    var raw = String(title || '');
    var q = String(query || '').trim();
    if (!q) return escapeHtml(raw);
    var idx = raw.toLowerCase().indexOf(q.toLowerCase());
    if (idx === -1) return escapeHtml(raw);
    var before = raw.slice(0, idx);
    var match = raw.slice(idx, idx + q.length);
    var after = raw.slice(idx + q.length);
    return (
      escapeHtml(before) +
      '<span class="font-bold text-[#0F9689] dark:text-[#2CE0CE]">' +
      escapeHtml(match) +
      '</span>' +
      escapeHtml(after)
    );
  }

  function renderSuggestionDropdownHtml(field) {
    if (
      state.activeSearchField !== field ||
      state.suggestionsDismissed ||
      !state.searchQuery.trim()
    ) {
      return '';
    }
    var suggestions = getSearchSuggestions(state.searchQuery);
    if (suggestions.length === 0) return '';

    return (
      '<div role="listbox" aria-label="Matching uploaded wallpapers" class="absolute left-0 right-0 top-full mt-1.5 z-50 rounded-2xl bg-white/95 dark:bg-[#1D2024]/95 backdrop-blur-xl border border-slate-200 dark:border-[#363B43] shadow-2xl shadow-black/20 dark:shadow-black/80 overflow-hidden py-1">' +
      suggestions
        .map(function (s, idx) {
          var isHi = idx === state.activeSuggestionIdx;
          return (
            '<button type="button" role="option" aria-selected="' +
            (isHi ? 'true' : 'false') +
            '" data-action="select-suggestion" data-title="' +
            escapeHtml(s.title) +
            '" data-idx="' +
            idx +
            '" class="w-full px-3 sm:px-3.5 py-2 flex items-center justify-between gap-2.5 text-left transition-colors cursor-pointer ' +
            (isHi
              ? 'bg-[#10B5A5]/15 text-slate-950 dark:text-white'
              : 'text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#282C32]') +
            '">' +
            '  <span class="flex items-center gap-2.5 min-w-0">' +
            svgIcon('search', 'w-3.5 h-3.5 text-slate-400 dark:text-[#8E96A0] shrink-0') +
            '    <span class="text-xs sm:text-sm font-medium truncate">' +
            renderHighlightedTitleHtml(s.title, state.searchQuery) +
            '    </span>' +
            '  </span>' +
            '  <span class="flex items-center gap-2 shrink-0">' +
            '    <span class="text-[10px] font-medium text-slate-500 dark:text-[#8E96A0]">' +
            escapeHtml(s.category || '') +
            '    </span>' +
            (s.imageUrl
              ? '<img src="' +
                escapeHtml(s.imageUrl) +
                '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-8 h-5 rounded object-cover bg-slate-200 dark:bg-[#2B2F36] border border-slate-200/80 dark:border-white/10" />'
              : '') +
            '  </span>' +
            '</button>'
          );
        })
        .join('') +
      '</div>'
    );
  }

  function updateSearchSuggestionsOnly() {
    var deskSug = document.getElementById('lw-search-desktop-suggestions');
    var mobSug = document.getElementById('lw-search-mobile-suggestions');
    if (deskSug) deskSug.innerHTML = renderSuggestionDropdownHtml('desktop');
    if (mobSug) mobSug.innerHTML = renderSuggestionDropdownHtml('mobile');
  }

  function updateSearchIconsOnly() {
    var deskIcon = document.getElementById('lw-search-desktop-icon');
    var mobIcon = document.getElementById('lw-search-mobile-icon');
    var deskInp = document.getElementById('lw-search-desktop');
    var mobInp = document.getElementById('lw-search-mobile');
    if (deskInp && deskInp.value !== state.searchQuery) deskInp.value = state.searchQuery;
    if (mobInp && mobInp.value !== state.searchQuery) mobInp.value = state.searchQuery;
    if (deskIcon) {
      deskIcon.innerHTML = state.searchQuery
        ? '<button type="button" data-action="clear-search" aria-label="Clear search" class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-700 dark:text-[#AEB4B8] hover:text-slate-950 dark:hover:text-white rounded-full cursor-pointer">' +
          svgIcon('x', 'w-3.5 h-3.5') +
          '</button>'
        : '<span aria-hidden="true" class="pointer-events-none absolute right-1.5 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full bg-slate-900 text-white dark:bg-transparent dark:text-[#AEB4B8] group-hover:bg-black dark:group-hover:bg-transparent dark:group-hover:text-[#10B5A5] group-focus-within:bg-black dark:group-focus-within:bg-transparent dark:group-focus-within:text-[#10B5A5] flex items-center justify-center shadow-sm dark:shadow-none transition-colors duration-200">' +
          svgIcon('search', 'w-3.5 h-3.5') +
          '</span>';
    }
    if (mobIcon) {
      mobIcon.innerHTML = state.searchQuery
        ? '<button type="button" data-action="clear-search" aria-label="Clear mobile search" class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-slate-500 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white rounded-full cursor-pointer">' +
          svgIcon('x', 'w-3.5 h-3.5') +
          '</button>'
        : svgIcon(
            'search',
            'w-3.5 h-3.5 text-slate-400 dark:text-[#AEB4B8] group-hover:text-[#0F9689] dark:group-hover:text-[#10B5A5] group-focus-within:text-[#10B5A5] transition-colors absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none'
          );
    }
    updateSearchSuggestionsOnly();
  }

  function renderCategoryBar() {
    var navItems = [];
    if (!state.sectionsConfig.recent || state.sectionsConfig.recent.enabled !== false) {
      navItems.push({
        key: 'recent',
        label: (state.sectionsConfig.recent && state.sectionsConfig.recent.title) || 'Recent',
        icon: 'home',
      });
    }
    if (!state.sectionsConfig.popular || state.sectionsConfig.popular.enabled !== false) {
      navItems.push({
        key: 'popular',
        label: (state.sectionsConfig.popular && state.sectionsConfig.popular.title) || 'Popular',
        icon: 'flame',
      });
    }
    if (!state.sectionsConfig.featured || state.sectionsConfig.featured.enabled !== false) {
      navItems.push({
        key: 'featured',
        label: (state.sectionsConfig.featured && state.sectionsConfig.featured.title) || 'Featured',
        icon: 'star',
      });
    }

    var navHtml = navItems
      .map(function (item) {
        var isActive = state.activeNav === item.key;
        var isPopular = item.key === 'popular';
        var isFeatured = item.key === 'featured';
        var iconCls = 'w-3.5 h-3.5 sm:w-4 sm:h-4 transition-colors ';
        if (isPopular) {
          iconCls +=
            'text-red-500 fill-red-500/55 ' +
            (state.isFireBursting ? 'animate-fire-burst' : 'animate-fire-glow');
        } else if (isFeatured && state.isStarBursting) {
          iconCls += 'text-amber-500 dark:text-amber-400 fill-amber-400/50 animate-star-burst';
        } else if (isActive) {
          iconCls += 'text-[#0F9689] dark:text-[#10B5A5]';
        } else {
          iconCls += 'opacity-80';
        }

        return (
          '<button type="button" data-action="select-nav" data-nav="' +
          item.key +
          '" class="h-8 sm:h-10 px-2.5 sm:px-5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ' +
          (isActive
            ? 'bg-white dark:bg-[#3A3F47] text-slate-900 dark:text-white shadow-xs'
            : 'text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white') +
          '">' +
          svgIcon(item.icon, iconCls) +
          '<span>' +
          escapeHtml(item.label) +
          '</span></button>'
        );
      })
      .join('');

    navHtml +=
      '<button type="button" data-action="select-nav" data-nav="collections" class="h-8 sm:h-10 px-2.5 sm:px-5 rounded-lg sm:rounded-xl text-xs sm:text-sm font-medium flex items-center gap-1.5 sm:gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ' +
      (state.activeNav === 'collections'
        ? 'bg-white dark:bg-[#3A3F47] text-slate-900 dark:text-white shadow-xs'
        : 'text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white') +
      '">' +
      svgIcon(
        'layers',
        'w-3.5 h-3.5 sm:w-4 sm:h-4 ' +
          (state.activeNav === 'collections' ? 'text-[#0F9689] dark:text-[#10B5A5]' : 'opacity-80')
      ) +
      '<span>Collections' +
      (state.favorites.length > 0 ? ' (' + state.favorites.length + ')' : '') +
      '</span></button>';

    var tagsHtml = state.trendingTags
      .map(function (tag, idx) {
        var isActive = state.activeQuickTopic === tag.id;
        var isBursting = state.topicBurst && state.topicBurst.id === tag.id;
        var edgeMargin =
          (idx === 0 ? 'ml-auto ' : '') + (idx === state.trendingTags.length - 1 ? 'mr-auto' : '');

        var accentColor = tag.highlightColor || '#10B5A5';
        var glow = Math.max(0, Math.min(1, tag.glowIntensity || 0));
        var badgeStyle = String(tag.badgeStyle || 'minimal').toLowerCase();
        var animLower = String(tag.animation || '').toLowerCase();
        var isGtaPreset =
          tag.id === 'gta-6' || animLower === 'gta6' || animLower === 'gta';
        var hasStyledBadge =
          isGtaPreset ||
          (badgeStyle !== 'minimal' && badgeStyle !== 'text' && badgeStyle !== 'plain') ||
          glow > 0.05;

        var shapeClass = badgeStyle === 'pill' ? 'rounded-full' : 'rounded-lg';
        var motionClass = getTagMotionClass(tag.animation, isGtaPreset);
        var showSweep = shouldShowSweep(tag.animation, isGtaPreset);

        var styleParts = [];
        if (hasStyledBadge && !isGtaPreset) {
          if (badgeStyle === 'solid' || badgeStyle === 'filled') {
            styleParts.push('background-color:' + colorWithAlpha(accentColor, 0.22));
            styleParts.push('border-color:' + colorWithAlpha(accentColor, 0.65));
            styleParts.push('color:' + accentColor);
          } else if (badgeStyle === 'outline' || badgeStyle === 'border') {
            styleParts.push('background-color:' + colorWithAlpha(accentColor, 0.06));
            styleParts.push('border-color:' + colorWithAlpha(accentColor, 0.72));
          } else if (badgeStyle === 'glass' || badgeStyle === 'frosted') {
            styleParts.push('background-color:' + colorWithAlpha(accentColor, 0.12));
            styleParts.push('border-color:' + colorWithAlpha(accentColor, 0.45));
            styleParts.push('backdrop-filter:blur(8px)');
          } else if (badgeStyle === 'gradient' || badgeStyle === 'neon') {
            styleParts.push(
              'background-image:linear-gradient(110deg,' +
                colorWithAlpha(accentColor, 0.24) +
                ',' +
                colorWithAlpha('#22D3EE', 0.14) +
                ',' +
                colorWithAlpha(accentColor, 0.24) +
                ')'
            );
            styleParts.push('border-color:' + colorWithAlpha(accentColor, 0.7));
          } else {
            styleParts.push('background-color:' + colorWithAlpha(accentColor, 0.12));
            styleParts.push('border-color:' + colorWithAlpha(accentColor, 0.48));
          }
          if (glow > 0) {
            styleParts.push(
              'box-shadow:0 0 ' +
                Math.round(18 * glow) +
                'px ' +
                colorWithAlpha(accentColor, 0.48 * glow) +
                ',inset 0 0 ' +
                Math.round(10 * glow) +
                'px ' +
                colorWithAlpha(accentColor, 0.22 * glow)
            );
          }
        }

        var btnClass =
          'relative px-2.5 py-1.5 ' +
          shapeClass +
          ' whitespace-nowrap shrink-0 cursor-pointer flex items-center gap-1 ' +
          edgeMargin +
          ' ';

        if (isGtaPreset) {
          btnClass +=
            'overflow-visible transition-[transform,color,background-color,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 border border-rose-400/55 dark:border-[#FF2A85]/60 bg-gradient-to-r from-rose-500/12 via-amber-400/12 to-fuchsia-500/12 dark:from-[#FF2A85]/18 dark:via-amber-500/12 dark:to-purple-600/20 ' +
            motionClass +
            ' hover:border-pink-500 dark:hover:border-pink-400 hover:shadow-[0_0_24px_rgba(255,42,133,0.6),0_0_12px_rgba(251,146,60,0.45)] ' +
            (isBursting ? 'animate-gta6-click' : '');
        } else if (hasStyledBadge) {
          btnClass +=
            'overflow-visible border transition-[transform,color,background-color,box-shadow,border-color] duration-200 ease-out hover:-translate-y-0.5 active:translate-y-0 ' +
            motionClass +
            ' ' +
            (isBursting ? 'animate-topic-burst ' : '') +
            (isActive
              ? 'text-slate-950 dark:text-white font-semibold'
              : 'text-slate-800 dark:text-white/95 font-medium');
        } else {
          btnClass +=
            'transition-colors duration-150 ' +
            motionClass +
            ' ' +
            (isBursting
              ? 'animate-topic-burst bg-[#10B5A5]/15 dark:bg-[#10B5A5]/20 text-[#0F9689] dark:text-[#10B5A5] '
              : '') +
            (isActive
              ? 'text-slate-900 dark:text-white font-semibold'
              : 'text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white hover:bg-[#10B5A5]/10 dark:hover:bg-[#10B5A5]/12');
        }

        var sweepHtml = showSweep
          ? '<span aria-hidden="true" class="pointer-events-none absolute inset-0 ' +
            shapeClass +
            ' overflow-hidden"><span ' +
            (isGtaPreset
              ? ''
              : 'style="background-image:linear-gradient(90deg,transparent,' +
                colorWithAlpha(accentColor, 0.38) +
                ',transparent)" ') +
            'class="absolute inset-y-0 left-0 w-1/2 ' +
            (isGtaPreset
              ? 'bg-gradient-to-r from-transparent via-amber-300/35 dark:via-[#FF2A85]/35 to-transparent '
              : '') +
            'animate-gta6-sweep"></span></span>'
          : '';

        var burstHtml = '';
        if (isBursting && isGtaPreset) {
          burstHtml =
            '<span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">' +
            '<span class="absolute inset-0 ' +
            shapeClass +
            ' border-2 border-[#FF2A85] animate-topic-ring"></span>' +
            '<span class="absolute -inset-0.5 rounded-xl border border-amber-400/90 animate-heart-ring-outer"></span>' +
            GTA6_NEON_SPARKS.map(function (sp) {
              return (
                '<span style="--tx:' +
                sp.tx +
                ';--ty:' +
                sp.ty +
                ';animation-delay:' +
                sp.delay +
                '" class="absolute w-1.5 h-1.5 rounded-full animate-gta6-spark ' +
                sp.color +
                '"></span>'
              );
            }).join('') +
            '</span>';
        } else if (isBursting) {
          burstHtml =
            '<span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">' +
            '<span class="absolute inset-0 ' +
            shapeClass +
            ' overflow-hidden"><span style="background-image:linear-gradient(90deg,transparent,' +
            colorWithAlpha(accentColor, 0.45) +
            ',transparent)" class="absolute inset-y-0 left-0 w-1/2 animate-topic-click-sheen"></span></span>' +
            '<span style="border-color:' +
            accentColor +
            '" class="absolute inset-0 ' +
            shapeClass +
            ' border-2 animate-topic-ring"></span>' +
            '<span style="border-color:' +
            colorWithAlpha(accentColor, 0.85) +
            '" class="absolute -inset-0.5 rounded-xl border animate-heart-ring-outer"></span>' +
            TOPIC_CLICK_SPARKS.map(function (sp, sIdx) {
              var spColor = sIdx % 2 === 0 ? accentColor : '#22D3EE';
              return (
                '<span style="--tx:' +
                sp.tx +
                ';--ty:' +
                sp.ty +
                ';animation-delay:' +
                sp.delay +
                ';background-color:' +
                spColor +
                ';box-shadow:0 0 8px ' +
                accentColor +
                '" class="absolute w-1.5 h-1.5 rounded-full animate-gta6-spark"></span>'
              );
            }).join('') +
            '</span>';
        }

        var isShimmerText =
          animLower === 'shimmer' || animLower === 'sweep' || animLower === 'neon';
        var labelHtml;
        if (isGtaPreset) {
          labelHtml =
            '<span class="relative font-bold tracking-wide bg-gradient-to-r from-orange-500 via-[#FF2A85] to-purple-600 dark:from-amber-300 dark:via-[#FF2A85] dark:to-fuchsia-400 bg-clip-text text-transparent animate-gta-shimmer">' +
            escapeHtml(tag.label) +
            '</span>';
        } else {
          var labelStyle = '';
          if (isShimmerText) {
            labelStyle =
              'style="background-image:linear-gradient(90deg,' +
              accentColor +
              ',#FFFFFF,' +
              accentColor +
              ');background-size:200% auto;-webkit-background-clip:text;color:transparent"';
          } else if (hasStyledBadge && tag.highlightColor) {
            labelStyle =
              'style="color:' +
              accentColor +
              (glow > 0
                ? ';text-shadow:0 0 ' +
                  Math.round(10 * glow) +
                  'px ' +
                  colorWithAlpha(accentColor, 0.6 * glow)
                : '') +
              '"';
          }
          labelHtml =
            '<span ' +
            labelStyle +
            ' class="relative ' +
            (hasStyledBadge ? 'font-semibold' : '') +
            '">' +
            escapeHtml(tag.label) +
            '</span>';
        }

        var boltHtml = tag.showBolt
          ? svgIcon(
              'zap',
              'relative w-3.5 h-3.5 shrink-0 ' +
                (isGtaPreset ? 'text-[#FF2A85] fill-amber-400 animate-gta-bolt' : 'animate-gta-bolt'),
              isGtaPreset
                ? ''
                : 'style="color:' +
                  accentColor +
                  ';fill:' +
                  colorWithAlpha(accentColor, 0.55) +
                  (glow > 0
                    ? ';filter:drop-shadow(0 0 ' + Math.round(8 * glow) + 'px ' + accentColor + ')'
                    : '') +
                  '"'
            )
          : '';

        var activeBarHtml = isActive
          ? '<span aria-hidden="true" ' +
            (isGtaPreset
              ? ''
              : 'style="background-color:' +
                accentColor +
                (glow > 0 ? ';box-shadow:0 0 8px ' + colorWithAlpha(accentColor, 0.8) : '') +
                '" ') +
            'class="absolute bottom-0 left-2.5 right-2.5 h-0.5 rounded-full ' +
            (isGtaPreset
              ? 'bg-gradient-to-r from-amber-400 via-[#FF2A85] to-purple-500 shadow-[0_0_8px_rgba(255,42,133,0.85)]'
              : '') +
            '"></span>'
          : '';

        var sep =
          idx < state.trendingTags.length - 1
            ? '<span aria-hidden="true" class="text-slate-300 dark:text-[#2D3237] select-none px-0.5">|</span>'
            : '';

        return (
          '<button type="button" role="tab" aria-selected="' +
          (isActive ? 'true' : 'false') +
          '" data-action="select-topic" data-topic="' +
          escapeHtml(tag.id) +
          '" ' +
          (styleParts.length ? 'style="' + styleParts.join(';') + '" ' : '') +
          'class="' +
          btnClass +
          '">' +
          sweepHtml +
          burstHtml +
          labelHtml +
          boltHtml +
          activeBarHtml +
          '</button>' +
          sep
        );
      })
      .join('');

    var existingStrip = document.getElementById('lw-topic-strip');
    var prevScrollLeft = existingStrip ? existingStrip.scrollLeft : 0;

    refs.categoryBarMount.innerHTML =
      '<div class="w-full min-w-0 flex flex-col items-center gap-2 sm:gap-5 pt-0 sm:pt-1 pb-0.5 sm:pb-2">' +
      '  <nav aria-label="Primary wallpaper views" class="max-w-full overflow-x-auto no-scrollbar rounded-xl sm:rounded-2xl bg-slate-100 dark:bg-[#1D2024] border border-slate-200 dark:border-[#2E333B] p-1 sm:p-1.5 shadow-xs dark:shadow-lg dark:shadow-black/25">' +
      '    <div class="flex items-center gap-0.5 sm:gap-1">' +
      navHtml +
      '    </div>' +
      '  </nav>' +
      (state.trendingTags.length > 0
        ? '  <div id="lw-topic-strip" role="tablist" aria-label="Featured trending tags" class="w-full max-w-full min-w-0 flex items-center flex-nowrap overflow-x-auto overflow-y-hidden topic-scrollbar overscroll-x-contain gap-x-1 sm:gap-x-1.5 px-2 sm:px-3 py-3 text-xs sm:text-[13px] select-none">' +
          tagsHtml +
          '  </div>'
        : '') +
      '</div>';

    var newStrip = document.getElementById('lw-topic-strip');
    if (newStrip && prevScrollLeft) {
      newStrip.scrollLeft = prevScrollLeft;
    }
    bindTopicStripScroll(newStrip);
  }

  var stripDrag = { isDown: false, startX: 0, startScrollLeft: 0, moved: false };
  function bindTopicStripScroll(strip) {
    if (!strip) return;
    strip.addEventListener('mousedown', function (e) {
      if (strip.scrollWidth <= strip.clientWidth) return;
      stripDrag.isDown = true;
      stripDrag.startX = e.clientX;
      stripDrag.startScrollLeft = strip.scrollLeft;
      stripDrag.moved = false;
    });
    strip.addEventListener('mousemove', function (e) {
      if (!stripDrag.isDown) return;
      var dx = e.clientX - stripDrag.startX;
      if (Math.abs(dx) > 4) stripDrag.moved = true;
      if (stripDrag.moved) strip.scrollLeft = stripDrag.startScrollLeft - dx;
    });
    var endDrag = function () {
      if (stripDrag.isDown) {
        stripDrag.isDown = false;
        setTimeout(function () {
          stripDrag.moved = false;
        }, 0);
      }
    };
    strip.addEventListener('mouseup', endDrag);
    strip.addEventListener('mouseleave', endDrag);
    strip.addEventListener(
      'wheel',
      function (e) {
        if (strip.scrollWidth <= strip.clientWidth) return;
        if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
          strip.scrollLeft += e.deltaY;
        }
      },
      { passive: true }
    );
  }

  function buildGalleryCardHtml(item, idx, favLookup) {
    var baseId = getBaseId(item.id);
    var isFav = Boolean(favLookup[baseId]);
    var heartMode = state.cardHeartModes[baseId] || 'none';
    var imgUrl = item.imageUrl || '';
    var isPriority = idx < 6;

    var auraHtml =
      heartMode === 'like'
        ? '<div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">' +
          '  <div class="absolute inset-0 rounded-xl ring-2 ring-inset ring-red-500/50 shadow-[inset_0_0_28px_rgba(239,68,68,0.28),inset_0_0_28px_rgba(16,181,165,0.22)] animate-love-card-aura"></div>' +
          '  <div class="absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-rose-400/25 via-50% to-[#10B5A5]/20 blur-[1px] animate-love-card-sheen"></div>' +
          '</div>'
        : '';

    var burstHtml =
      heartMode === 'like'
        ? '<span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">' +
          '  <span class="absolute w-5 h-5 sm:w-7 sm:h-7 rounded-full border-2 border-red-500 animate-heart-ring"></span>' +
          '  <span class="absolute w-5 h-5 sm:w-7 sm:h-7 rounded-full border border-[#10B5A5]/90 animate-heart-ring-outer"></span>' +
          HEART_SPARKS.map(function (sp) {
            return (
              '<span style="--tx:' +
              sp.tx +
              ';--ty:' +
              sp.ty +
              ';animation-delay:' +
              sp.delay +
              '" class="absolute w-1 h-1 sm:w-1.5 sm:h-1.5 rounded-full animate-heart-spark ' +
              sp.color +
              '"></span>'
            );
          }).join('') +
          FLOATING_HEARTS.map(function (mh) {
            return svgIcon(
              'heart',
              'absolute w-2 h-2 sm:w-2.5 sm:h-2.5 animate-heart-float ' + mh.color,
              'style="--fx:' +
                mh.fx +
                ';--fy:' +
                mh.fy +
                ';--fr:' +
                mh.fr +
                ';animation-delay:' +
                mh.delay +
                '"'
            );
          }).join('') +
          '</span>'
        : '';

    return (
      '<article data-card-id="' +
      escapeHtml(item.id) +
      '" data-card-base-id="' +
      escapeHtml(baseId) +
      '" class="wallpaper-card-opt group flex flex-col">' +
      '  <div role="button" tabindex="0" data-action="select-wallpaper" data-id="' +
      escapeHtml(item.id) +
      '" aria-label="Preview ' +
      escapeHtml(item.title) +
      '" class="relative aspect-[9/16] sm:aspect-video w-full rounded-lg sm:rounded-xl overflow-hidden bg-slate-200 dark:bg-[#1D2024] border transition-[border-color,box-shadow] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B5A5] ' +
      (isFav
        ? 'border-red-500/75 dark:border-red-500/70 shadow-[0_0_16px_-2px_rgba(239,68,68,0.55),0_4px_18px_-4px_rgba(239,68,68,0.4)] group-hover:border-red-500 group-hover:shadow-[0_0_24px_-1px_rgba(239,68,68,0.85),0_6px_24px_-2px_rgba(239,68,68,0.6)]'
        : 'border-slate-200 dark:border-[#32373F] group-hover:border-[#10B5A5]/60') +
      '">' +
      (imgUrl
        ? '<img src="' +
          escapeHtml(imgUrl) +
          '" alt="' +
          escapeHtml(item.title) +
          '" loading="' +
          (isPriority ? 'eager' : 'lazy') +
          '" fetchpriority="' +
          (isPriority ? 'high' : 'auto') +
          '" decoding="async" referrerpolicy="no-referrer" class="w-full h-full object-cover transition-[transform,opacity] duration-200 ease-out group-hover:scale-105" />'
        : '<div class="absolute inset-0 bg-gradient-to-br from-slate-200 via-slate-100 to-teal-50 dark:from-[#1D2024] dark:via-[#23272D] dark:to-[#1A2A2B] flex flex-col items-center justify-center gap-2 p-4 text-center">' +
          svgIcon('image', 'w-7 h-7 text-[#10B5A5]/70') +
          '  <span class="text-xs font-medium text-slate-600 dark:text-[#AEB4B8] line-clamp-1">' +
          escapeHtml(item.title) +
          '</span></div>') +
      '    <div aria-hidden="true" class="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080A0A]/80 via-transparent to-[#080A0A]/30 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>' +
      auraHtml +
      '    <div class="absolute top-1.5 right-1.5 sm:top-2.5 sm:right-2.5 flex items-center gap-1 sm:gap-1.5">' +
      '      <button type="button" data-action="toggle-favorite" data-id="' +
      escapeHtml(item.id) +
      '" aria-label="' +
      (isFav ? 'Remove from favorites' : 'Add to favorites') +
      '" class="relative w-6 h-6 sm:w-9 sm:h-9 rounded-md sm:rounded-lg flex items-center justify-center sm:backdrop-blur-sm border transition-all cursor-pointer active:scale-90 ' +
      (heartMode !== 'none'
        ? 'opacity-100 '
        : 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100 ') +
      (isFav
        ? 'bg-[#080A0A]/90 sm:bg-[#080A0A]/85 border-red-500/70 text-red-500 shadow-[0_0_16px_-2px_rgba(239,68,68,0.55)]'
        : 'bg-[#080A0A]/85 sm:bg-[#080A0A]/75 border-white/10 text-white hover:border-red-500/60 hover:text-red-400') +
      '">' +
      burstHtml +
      svgIcon(
        'heart',
        'w-3 h-3 sm:w-4 sm:h-4 transition-colors ' +
          (isFav ? 'fill-red-500 text-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.65)] ' : '') +
          (heartMode === 'like'
            ? 'animate-heart-pop'
            : heartMode === 'unlike'
              ? 'animate-heart-unpop'
              : '')
      ) +
      '      </button>' +
      '      <button type="button" data-action="select-wallpaper" data-id="' +
      escapeHtml(item.id) +
      '" aria-label="Download ' +
      escapeHtml(item.title) +
      '" class="w-6 h-6 sm:w-9 sm:h-9 rounded-md sm:rounded-lg bg-[#080A0A]/85 sm:bg-[#080A0A]/80 hover:bg-[#10B5A5] border border-white/10 hover:border-[#10B5A5] text-white hover:text-[#080A0A] flex items-center justify-center sm:backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-all cursor-pointer">' +
      svgIcon('download', 'w-3 h-3 sm:w-4 sm:h-4') +
      '      </button>' +
      '    </div>' +
      '  </div>' +
      '  <div class="pt-1.5 sm:pt-2.5 px-0.5 flex flex-col min-w-0">' +
      '    <button type="button" data-action="select-wallpaper" data-id="' +
      escapeHtml(item.id) +
      '" class="text-left text-[11px] sm:text-sm md:text-[15px] leading-snug font-medium text-slate-900 dark:text-white group-hover:text-[#0F9689] dark:group-hover:text-[#10B5A5] transition-colors truncate cursor-pointer">' +
      escapeHtml(item.title) +
      '    </button>' +
      '  </div>' +
      '</article>'
    );
  }

  function renderGalleryMoreHtml(hasMore) {
    return !state.infiniteScroll && hasMore
      ? '<div class="pt-2 sm:pt-4 flex justify-center">' +
        '  <button type="button" data-action="load-more" class="h-9 sm:h-10 px-5 sm:px-6 rounded-xl bg-white dark:bg-[#1D2024] hover:bg-slate-100 dark:hover:bg-[#2B2F36] border border-slate-200 dark:border-[#32373F] hover:border-[#10B5A5]/60 text-xs sm:text-sm font-medium text-slate-700 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 sm:gap-2 transition-colors cursor-pointer">' +
        '    <span>More</span>' +
        svgIcon('chevron-down', 'w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0F9689] dark:text-[#10B5A5]') +
        '  </button>' +
        '</div>'
      : state.infiniteScroll && hasMore
        ? '<div id="lw-infinite-sentinel" aria-hidden="true" class="h-4 w-full"></div>'
        : '';
  }

  function renderGallery() {
    var filtered = getFilteredWallpapers();
    var limit = state.pageSize * state.infiniteBatches;
    var items = filtered.slice(0, limit);
    var hasMore = filtered.length > items.length;

    var selectedTopic = getSelectedTopic();
    var sectionHeading = 'Recent Wallpapers';
    if (state.activeNav === 'collections') {
      sectionHeading = 'Saved Collections';
    } else if (selectedTopic) {
      sectionHeading = selectedTopic.label;
    } else if (state.activeNav === 'featured') {
      sectionHeading = (state.sectionsConfig.featured && state.sectionsConfig.featured.title) || 'Featured 4K Wallpapers';
    } else if (state.activeCategory !== 'All') {
      sectionHeading = state.activeCategory;
    } else if (state.activeNav === 'popular') {
      sectionHeading = (state.sectionsConfig.popular && state.sectionsConfig.popular.title) || 'Popular Wallpapers';
    } else if (state.sectionsConfig.recent && state.sectionsConfig.recent.title) {
      sectionHeading = state.sectionsConfig.recent.title;
    }

    var gridHtml;
    if (items.length === 0) {
      var emptyTitle =
        state.activeNav === 'collections'
          ? 'Your saved collection is empty'
          : state.catalogWallpapers.length === 0
            ? 'No wallpapers uploaded yet'
            : 'No matching wallpapers found';
      var emptySubtitle =
        state.activeNav === 'collections'
          ? 'Click the heart icon on any 4K wallpaper to save it here for quick access.'
          : state.catalogWallpapers.length === 0
            ? 'Upload wallpapers from your Admin Panel and they will appear here automatically in real time.'
            : 'Try adjusting your search query, visual tone, or category filter.';

      gridHtml =
        '<div class="rounded-2xl bg-white dark:bg-[#1D2024] border border-slate-200 dark:border-[#32373F] py-12 sm:py-16 px-4 sm:px-6 text-center flex flex-col items-center justify-center gap-3">' +
        '  <div class="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-slate-100 dark:bg-[#2B2F36] flex items-center justify-center text-[#0F9689] dark:text-[#10B5A5]">' +
        svgIcon('search-x', 'w-5 h-5 sm:w-6 sm:h-6') +
        '  </div>' +
        '  <h3 class="font-display text-base sm:text-lg font-semibold text-slate-900 dark:text-white">' +
        escapeHtml(emptyTitle) +
        '</h3>' +
        '  <p class="text-xs sm:text-sm text-slate-600 dark:text-[#AEB4B8] max-w-md">' +
        escapeHtml(emptySubtitle) +
        '</p>' +
        (state.catalogWallpapers.length > 0
          ? '  <button type="button" data-action="reset-filters" class="mt-2 h-9 sm:h-10 px-4 sm:px-5 rounded-xl bg-[#10B5A5] hover:bg-[#14CBB8] text-[#080A0A] text-xs sm:text-sm font-semibold flex items-center gap-2 transition-colors cursor-pointer">' +
            svgIcon('rotate-ccw', 'w-4 h-4') +
            '    <span>Show All Wallpapers</span>' +
            '  </button>'
          : '') +
        '</div>';
    } else {
      var favLookup = {};
      for (var fi = 0; fi < state.favorites.length; fi++) {
        favLookup[state.favorites[fi]] = true;
      }
      var cardsHtml = items
        .map(function (item, idx) {
          return buildGalleryCardHtml(item, idx, favLookup);
        })
        .join('');

      gridHtml =
        '<div id="lw-gallery-grid" data-rendered-count="' +
        items.length +
        '" class="grid grid-cols-3 lg:grid-cols-4 gap-2 sm:gap-4 lg:gap-5">' +
        cardsHtml +
        '</div>';
    }

    var moreHtml = '<div id="lw-gallery-more-wrap">' + renderGalleryMoreHtml(hasMore) + '</div>';

    var isFilteredSubView =
      state.activeNav !== 'recent' ||
      state.activeCategory !== 'All' ||
      state.activeQuickTopic !== null ||
      state.searchQuery.trim() !== '';

    var galleryBackBtnHtml =
      isFilteredSubView || state.historyDepth > 0
        ? '<button type="button" data-action="step-back" aria-label="Go back" class="h-7 sm:h-8 px-2 sm:px-2.5 rounded-md sm:rounded-lg bg-white dark:bg-[#1D2024] hover:bg-slate-100 dark:hover:bg-[#2B2F36] border border-slate-200 dark:border-[#32373F] text-slate-700 dark:text-white text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer shrink-0">' +
          svgIcon('arrow-left', 'w-3.5 h-3.5') +
          '<span>Back</span>' +
          '</button>'
        : '';

    refs.contentMount.innerHTML =
      '<section aria-label="Wallpaper Gallery" class="space-y-3 sm:space-y-6 scroll-mt-16 sm:scroll-mt-20">' +
      '  <div class="flex items-center justify-between gap-3 pt-0.5 sm:pt-2">' +
      '    <div class="flex items-center gap-2 sm:gap-3 min-w-0">' +
      galleryBackBtnHtml +
      '      <h1 class="inline-block max-w-full pb-1.5 font-display text-base sm:text-2xl font-extrabold tracking-tight truncate bg-gradient-to-r from-slate-950 via-[#0F9689] to-sky-700 dark:from-white dark:via-[#10B5A5] dark:to-cyan-200 bg-clip-text text-transparent animate-heading-premium heading-premium-underline drop-shadow-[0_1px_6px_rgba(15,150,137,0.12)] dark:drop-shadow-[0_0_14px_rgba(16,181,165,0.28)] cursor-default select-none">' +
      escapeHtml(sectionHeading) +
      '      </h1>' +
      '    </div>' +
      '  </div>' +
      gridHtml +
      moreHtml +
      '</section>';

    bindInfiniteObserver();
  }

  function appendGalleryBatch() {
    state.infiniteBatches += 1;
    var gridEl = document.getElementById('lw-gallery-grid');
    if (!gridEl) {
      renderGallery();
      return;
    }
    var filtered = getFilteredWallpapers();
    var renderedCount = parseInt(gridEl.getAttribute('data-rendered-count') || '0', 10) || 0;
    var nextLimit = state.pageSize * state.infiniteBatches;
    if (nextLimit <= renderedCount) return;

    var newSlice = filtered.slice(renderedCount, nextLimit);
    if (newSlice.length > 0) {
      var favLookup = {};
      for (var fi = 0; fi < state.favorites.length; fi++) {
        favLookup[state.favorites[fi]] = true;
      }
      var newHtml = newSlice
        .map(function (item, offset) {
          return buildGalleryCardHtml(item, renderedCount + offset, favLookup);
        })
        .join('');
      gridEl.insertAdjacentHTML('beforeend', newHtml);
      gridEl.setAttribute('data-rendered-count', String(renderedCount + newSlice.length));
    }

    var moreWrap = document.getElementById('lw-gallery-more-wrap');
    if (moreWrap) {
      moreWrap.innerHTML = renderGalleryMoreHtml(filtered.length > renderedCount + newSlice.length);
    }
    bindInfiniteObserver();
  }

  var sentinelObserver = null;
  function bindInfiniteObserver() {
    if (sentinelObserver) {
      sentinelObserver.disconnect();
      sentinelObserver = null;
    }
    if (!state.infiniteScroll) return;
    var sentinel = document.getElementById('lw-infinite-sentinel');
    if (!sentinel || typeof IntersectionObserver === 'undefined') return;
    sentinelObserver = new IntersectionObserver(
      function (entries) {
        if (
          entries.some(function (e) {
            return e.isIntersecting;
          })
        ) {
          appendGalleryBatch();
        }
      },
      { rootMargin: '800px 0px' }
    );
    sentinelObserver.observe(sentinel);
  }

  function renderDeviceIconHtml(deviceId) {
    if (deviceId === 'desktop') return svgIcon('monitor', 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0');
    if (deviceId === 'phone') return svgIcon('smartphone', 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0');
    if (deviceId === 'iphone') return svgIcon('iphone', 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0');
    if (deviceId === 'ipad') return svgIcon('ipad', 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0');
    return svgIcon('tablet', 'w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0 rotate-90');
  }

  function renderDownloadPage(item) {
    var baseId = getBaseId(item.id);
    var isFav = state.favorites.indexOf(baseId) !== -1;
    var displayUrl = item.imageUrl || '';
    var slideList = getFilteredWallpapers();
    if (!slideList.some(function (w) { return w.id === item.id; })) {
      slideList = state.catalogWallpapers;
    }
    var slideIdx = slideList.findIndex(function (w) { return w.id === item.id; });
    if (slideIdx > 0 && slideList[slideIdx - 1] && slideList[slideIdx - 1].imageUrl) {
      preloadImageUrl(slideList[slideIdx - 1].imageUrl);
    }
    if (slideIdx >= 0 && slideIdx < slideList.length - 1 && slideList[slideIdx + 1] && slideList[slideIdx + 1].imageUrl) {
      preloadImageUrl(slideList[slideIdx + 1].imageUrl);
    }
    var shareUrl =
      window.location.origin + window.location.pathname + '?wall=' + encodeURIComponent(item.id);
    var encodedShareUrl = encodeURIComponent(shareUrl);
    var encodedShareTitle = encodeURIComponent(item.title + ' — 4K Wallpaper on LITEWALLS');

    var activeDevicePreset = null;
    if (state.activeDevice) {
      for (var d = 0; d < DEVICE_DOWNLOAD_CATEGORIES.length; d++) {
        if (DEVICE_DOWNLOAD_CATEGORIES[d].id === state.activeDevice) {
          activeDevicePreset = DEVICE_DOWNLOAD_CATEGORIES[d];
          break;
        }
      }
    }
    var activeDeviceSize = null;
    if (activeDevicePreset) {
      var selId = state.selectedSizesByDevice[activeDevicePreset.id];
      for (var s = 0; s < activeDevicePreset.sizes.length; s++) {
        if (activeDevicePreset.sizes[s].id === selId) {
          activeDeviceSize = activeDevicePreset.sizes[s];
          break;
        }
      }
      if (!activeDeviceSize) activeDeviceSize = activeDevicePreset.sizes[0];
    }

    var savePreviewFx =
      state.modalHeartMode === 'like'
        ? '<div aria-hidden="true" class="pointer-events-none absolute inset-0 overflow-hidden">' +
          '  <div class="absolute inset-0 rounded-xl ring-2 ring-inset ring-red-500/70 shadow-[inset_0_0_40px_rgba(239,68,68,0.4),inset_0_0_32px_rgba(16,181,165,0.25)] animate-love-card-aura"></div>' +
          '  <div class="absolute inset-y-0 -left-1/3 w-1/2 bg-gradient-to-r from-transparent via-rose-400/30 via-50% to-[#10B5A5]/25 blur-[2px] animate-love-card-sheen"></div>' +
          '  <div class="absolute inset-0 flex items-center justify-center animate-love-card-aura">' +
          '    <span class="relative flex items-center justify-center">' +
          '      <span class="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full border-2 border-red-500 animate-heart-ring"></span>' +
          '      <span class="absolute w-14 h-14 sm:w-16 sm:h-16 rounded-full border border-[#10B5A5]/90 animate-heart-ring-outer"></span>' +
          svgIcon(
            'heart',
            'w-8 h-8 sm:w-10 sm:h-10 fill-red-500 text-red-500 drop-shadow-[0_0_16px_rgba(239,68,68,0.9)] animate-heart-pop'
          ) +
          '    </span>' +
          '  </div>' +
          '</div>'
        : '';

    var deviceButtonsHtml = DEVICE_DOWNLOAD_CATEGORIES.map(function (dev) {
      var isAct = state.activeDevice === dev.id;
      return (
        '<button type="button" data-action="toggle-device" data-device="' +
        dev.id +
        '" aria-expanded="' +
        (isAct ? 'true' : 'false') +
        '" class="h-7 sm:h-8 px-2 sm:px-2.5 rounded-md sm:rounded-lg border text-[10px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer ' +
        (isAct
          ? 'bg-[#10B5A5] border-[#10B5A5] text-[#080A0A] font-semibold'
          : 'bg-white dark:bg-[#15181C] hover:bg-slate-100 dark:hover:bg-[#1D2126] border-slate-200 dark:border-[#262B30] hover:border-[#10B5A5]/60 text-slate-800 dark:text-[#E2E8EC]') +
        '">' +
        '<span class="' +
        (isAct ? 'text-[#080A0A]' : 'text-[#0F9689] dark:text-[#10B5A5]') +
        '">' +
        renderDeviceIconHtml(dev.id) +
        '</span>' +
        '<span>' +
        escapeHtml(dev.label) +
        '</span></button>'
      );
    }).join('');

    var customSizePanelHtml = state.customSizeOpen
      ? '<form id="lw-custom-size-form" class="rounded-xl bg-white dark:bg-[#121518] border border-slate-200 dark:border-[#262B30] p-3 sm:p-4 space-y-3 shadow-sm">' +
        '  <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-[#202326]">' +
        '    <div class="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">' +
        svgIcon('sliders', 'w-4 h-4 text-[#0F9689] dark:text-[#10B5A5]') +
        '      <span>Custom Width × Height Download</span>' +
        '    </div>' +
        '    <button type="button" data-action="close-custom-size" aria-label="Close custom size" class="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-[#202326] text-slate-500 dark:text-[#AEB4B8] flex items-center justify-center cursor-pointer">' +
        svgIcon('x', 'w-3.5 h-3.5') +
        '    </button>' +
        '  </div>' +
        '  <div class="grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr_auto] items-end gap-2.5">' +
        '    <label class="space-y-1 text-[11px] font-medium text-slate-600 dark:text-[#AEB4B8]">' +
        '      <span>Width (px)</span>' +
        '      <input id="lw-custom-width" type="number" min="320" max="7680" step="1" value="' +
        escapeHtml(state.customWidth) +
        '" class="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#191D21] border border-slate-200 dark:border-[#2A3036] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#10B5A5]" />' +
        '    </label>' +
        '    <span class="hidden sm:flex h-9 items-center justify-center text-xs font-mono text-slate-400">×</span>' +
        '    <label class="space-y-1 text-[11px] font-medium text-slate-600 dark:text-[#AEB4B8]">' +
        '      <span>Height (px)</span>' +
        '      <input id="lw-custom-height" type="number" min="320" max="7680" step="1" value="' +
        escapeHtml(state.customHeight) +
        '" class="w-full h-9 px-3 rounded-lg bg-slate-50 dark:bg-[#191D21] border border-slate-200 dark:border-[#2A3036] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:border-[#10B5A5]" />' +
        '    </label>' +
        '    <button type="submit" class="h-9 px-4 rounded-lg bg-[#10B5A5] hover:bg-[#14CBB8] text-[#080A0A] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap">' +
        svgIcon('download', 'w-3.5 h-3.5') +
        '      <span>Download Size</span>' +
        '    </button>' +
        '  </div>' +
        '</form>'
      : '';

    var activeFmt =
      state.selectedFormat === 'PNG' || state.selectedFormat === 'WEBP' || state.selectedFormat === 'JPG'
        ? state.selectedFormat
        : item.format === 'PNG' || item.format === 'WEBP'
          ? item.format
          : 'JPG';

    var devicePickerHtml =
      activeDevicePreset && activeDeviceSize
        ? '<div class="rounded-xl bg-white dark:bg-[#121518] border border-slate-200 dark:border-[#262B30] p-3 sm:p-4 space-y-3 shadow-sm">' +
          '  <div class="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-[#202326]">' +
          '    <div class="flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-900 dark:text-white">' +
          '      <span class="text-[#0F9689] dark:text-[#10B5A5]">' +
          renderDeviceIconHtml(activeDevicePreset.id) +
          '</span>' +
          '      <span>' +
          escapeHtml(activeDevicePreset.label) +
          '</span>' +
          '      <span class="text-[11px] font-normal text-slate-500 dark:text-[#AEB4B8]">· ' +
          escapeHtml(activeDevicePreset.subtitle) +
          '</span>' +
          '    </div>' +
          '    <button type="button" data-action="close-device" aria-label="Close resolution selector" class="w-6 h-6 rounded-md hover:bg-slate-100 dark:hover:bg-[#202326] text-slate-500 dark:text-[#AEB4B8] flex items-center justify-center cursor-pointer">' +
          svgIcon('x', 'w-3.5 h-3.5') +
          '    </button>' +
          '  </div>' +
          '  <div class="grid grid-cols-1 md:grid-cols-2 gap-3">' +
          '    <div class="space-y-1.5">' +
          '      <div class="text-[11px] font-medium text-slate-500 dark:text-[#AEB4B8]">1. Select size</div>' +
          '      <div class="space-y-1.5 max-h-52 overflow-y-auto pr-0.5">' +
          activeDevicePreset.sizes
            .map(function (sp) {
              var isSel = activeDeviceSize.id === sp.id;
              return (
                '<button type="button" data-action="select-device-size" data-device="' +
                activeDevicePreset.id +
                '" data-size-id="' +
                sp.id +
                '" class="w-full px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ' +
                (isSel
                  ? 'bg-[#10B5A5]/15 border-[#10B5A5] text-[#0F9689] dark:text-[#10B5A5]'
                  : 'bg-slate-50 dark:bg-[#191D21] border-slate-200 dark:border-[#2A3036] text-slate-900 dark:text-white hover:border-[#10B5A5]/50') +
                '">' +
                '<div class="min-w-0"><div class="text-xs font-semibold truncate">' +
                escapeHtml(sp.name) +
                '</div><div class="text-[11px] text-slate-500 dark:text-[#AEB4B8] truncate">' +
                escapeHtml(sp.screenRange) +
                '</div></div><span class="text-[11px] font-mono font-semibold shrink-0">' +
                escapeHtml(sp.aspect) +
                '</span></button>'
              );
            })
            .join('') +
          '      </div>' +
          '    </div>' +
          '    <div class="space-y-1.5">' +
          '      <div class="text-[11px] font-medium text-slate-500 dark:text-[#AEB4B8]">2. Click resolution to download</div>' +
          '      <div class="space-y-1.5">' +
          activeDeviceSize.resolutions
            .map(function (res) {
              var exp = state.downloadingLabel === res.id;
              return (
                '<button type="button" data-action="download-custom" data-width="' +
                res.width +
                '" data-height="' +
                res.height +
                '" data-label="' +
                escapeHtml(res.id) +
                '" data-format="' +
                escapeHtml(activeFmt) +
                '" class="w-full h-10 px-3 rounded-lg bg-slate-50 dark:bg-[#191D21] border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5] hover:bg-[#10B5A5]/10 text-slate-900 dark:text-white flex items-center justify-between text-xs font-medium transition-colors cursor-pointer">' +
                '<span class="flex items-center gap-2">' +
                svgIcon('download', 'w-3.5 h-3.5 text-[#0F9689] dark:text-[#10B5A5] shrink-0') +
                '<span>' +
                escapeHtml(exp ? 'Exporting...' : res.label) +
                '</span></span>' +
                '<span class="font-mono text-[11px] tabular-nums text-slate-500 dark:text-[#AEB4B8]">' +
                res.width +
                ' × ' +
                res.height +
                '</span></button>'
              );
            })
            .join('') +
          '      </div>' +
          '    </div>' +
          '  </div>' +
          '</div>'
        : '';

    var formatSelectorHtml =
      '<div class="flex items-center justify-between gap-2">' +
      '  <span class="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#7F878E]">File Format</span>' +
      '  <div class="flex items-center gap-1" role="radiogroup" aria-label="Select file format">' +
      ['JPG', 'PNG', 'WEBP']
        .map(function (fmt) {
          var isFmtAct = activeFmt === fmt;
          return (
            '<button type="button" role="radio" aria-checked="' +
            (isFmtAct ? 'true' : 'false') +
            '" data-action="set-format" data-format="' +
            fmt +
            '" class="h-6 sm:h-7 px-2.5 rounded-md text-[10px] sm:text-[11px] font-bold tracking-wide border transition-colors cursor-pointer ' +
            (isFmtAct
              ? 'bg-[#10B5A5] border-[#10B5A5] text-[#080A0A] shadow-xs'
              : 'bg-slate-100 dark:bg-[#191D21] border-slate-200 dark:border-[#2C3136] text-slate-600 dark:text-[#AEB4B8] hover:border-[#10B5A5]/60 hover:text-slate-900 dark:hover:text-white') +
            '">' +
            fmt +
            '</button>'
          );
        })
        .join('') +
      '  </div>' +
      '</div>';

    var downloadButtonsHtml = '';
    if (item.downloadSizes && item.downloadSizes.length > 0) {
      var primary = null;
      for (var pi = 0; pi < item.downloadSizes.length; pi++) {
        if (item.downloadSizes[pi].format === activeFmt) {
          primary = item.downloadSizes[pi];
          break;
        }
      }
      if (!primary) primary = item.downloadSizes[0];

      downloadButtonsHtml +=
        '<button type="button" data-action="download-custom" data-width="' +
        primary.width +
        '" data-height="' +
        primary.height +
        '" data-label="ds-' +
        escapeHtml(primary.id) +
        '" data-url="' +
        escapeHtml(primary.url || '') +
        '" data-format="' +
        escapeHtml(activeFmt) +
        '" class="w-full h-9 sm:h-10 px-3 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#10B5A5] hover:bg-[#14CBB8] text-[#080A0A] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-[#10B5A5]/20">' +
        svgIcon('download', 'w-3.5 h-3.5 shrink-0') +
        '<span class="truncate">' +
        escapeHtml(
          state.downloadingLabel === 'ds-' + primary.id
            ? 'Exporting ' + activeFmt + '...'
            : 'Download ' + primary.label + ' · ' + activeFmt + ' (' + primary.width + '×' + primary.height + ')'
        ) +
        '</span></button>';

      if (item.downloadSizes.length > 1) {
        var fmtSeenMap = {};
        var fmtSeenCount = 0;
        item.downloadSizes.forEach(function (sz) {
          if (sz.format && !fmtSeenMap[sz.format]) {
            fmtSeenMap[sz.format] = true;
            fmtSeenCount += 1;
          }
        });
        var hasMultiNativeFmts = fmtSeenCount > 1;

        downloadButtonsHtml +=
          '<div class="space-y-1 pt-0.5">' +
          '<div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#7F878E]">' +
          (hasMultiNativeFmts ? 'Available Sizes & Formats' : 'Available Sizes (' + activeFmt + ')') +
          '</div>' +
          '<div class="grid grid-cols-2 sm:grid-cols-1 gap-1 max-h-36 overflow-y-auto pr-0.5">' +
          item.downloadSizes
            .map(function (sz) {
              var k = 'ds-' + sz.id;
              var matchedUrl = sz.url || '';
              for (var mi = 0; mi < item.downloadSizes.length; mi++) {
                var cand = item.downloadSizes[mi];
                if (cand.width === sz.width && cand.height === sz.height && cand.format === activeFmt) {
                  matchedUrl = cand.url || '';
                  break;
                }
              }
              var effectiveFmt = hasMultiNativeFmts ? (sz.format || activeFmt) : activeFmt;
              return (
                '<button type="button" data-action="download-custom" data-width="' +
                sz.width +
                '" data-height="' +
                sz.height +
                '" data-label="' +
                escapeHtml(k) +
                '" data-url="' +
                escapeHtml(matchedUrl) +
                '" data-format="' +
                escapeHtml(effectiveFmt) +
                '" class="w-full h-7 sm:h-8 px-2 sm:px-2.5 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#191D21] hover:bg-[#10B5A5]/15 border border-slate-200 dark:border-[#2C3136] hover:border-[#10B5A5]/60 text-slate-900 dark:text-white text-[10px] sm:text-xs font-medium flex items-center justify-between gap-1.5 transition-colors cursor-pointer">' +
                '<span class="flex items-center gap-1 sm:gap-1.5 min-w-0 truncate">' +
                svgIcon('download', 'w-3 h-3 text-[#0F9689] dark:text-[#10B5A5] shrink-0') +
                '<span class="truncate">' +
                escapeHtml(state.downloadingLabel === k ? 'Exporting...' : sz.label) +
                '</span></span>' +
                '<span class="flex items-center gap-1 shrink-0">' +
                '<span class="px-1 py-0.5 rounded bg-[#10B5A5]/15 text-[#0F9689] dark:text-[#10B5A5] text-[8.5px] font-bold">' +
                escapeHtml(effectiveFmt) +
                '</span>' +
                '<span class="font-mono text-[9px] sm:text-[10px] tabular-nums text-slate-500 dark:text-[#AEB4B8]">' +
                sz.width +
                '×' +
                sz.height +
                '</span></span></button>'
              );
            })
            .join('') +
          '</div></div>';
      }
    } else {
      downloadButtonsHtml =
        '<button type="button" data-action="download-res" data-res="4K" data-format="' +
        escapeHtml(activeFmt) +
        '" class="w-full h-9 sm:h-10 px-3 sm:px-3.5 rounded-lg sm:rounded-xl bg-[#10B5A5] hover:bg-[#14CBB8] text-[#080A0A] text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-sm shadow-[#10B5A5]/20">' +
        svgIcon('download', 'w-3.5 h-3.5 shrink-0') +
        '<span>' +
        (state.downloadingKey === '4K'
          ? 'Exporting ' + activeFmt + '...'
          : 'Download 4K · ' + activeFmt + ' (3840×2160)') +
        '</span></button>' +
        '<button type="button" data-action="download-custom" data-width="5120" data-height="2880" data-label="orig-5k" data-format="' +
        escapeHtml(activeFmt) +
        '" class="w-full h-8 sm:h-9 px-3 rounded-lg bg-slate-100 dark:bg-[#191D21] hover:bg-slate-200/80 dark:hover:bg-[#22272C] border border-slate-200 dark:border-[#2C3136] hover:border-[#10B5A5]/60 text-slate-900 dark:text-white text-[11px] sm:text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer">' +
        svgIcon('download', 'w-3.5 h-3.5 text-[#0F9689] dark:text-[#10B5A5] shrink-0') +
        '<span>' +
        (state.downloadingLabel === 'orig-5k'
          ? 'Exporting ' + activeFmt + '...'
          : 'Download Original · ' + activeFmt + ' (5120×2880)') +
        '</span></button>';
    }

    var sidebarCategories = [item.category];
    if (item.tone === 'amoled' && item.category !== 'AMOLED') sidebarCategories.push('AMOLED');

    var tagsBlock =
      item.tags && item.tags.length > 0
        ? '<div class="space-y-1">' +
          '  <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#7F878E]">Tags</div>' +
          '  <div class="flex flex-wrap gap-1">' +
          item.tags
            .slice(0, 8)
            .map(function (t) {
              return (
                '<button type="button" data-action="search-tag" data-tag="' +
                escapeHtml(t) +
                '" class="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1C2024] hover:bg-[#10B5A5]/15 border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-[10px] sm:text-[11px] text-slate-700 dark:text-[#CBD2D6] hover:text-[#0F9689] dark:hover:text-[#10B5A5] transition-colors cursor-pointer capitalize">' +
                escapeHtml(t) +
                '</button>'
              );
            })
            .join('') +
          '  </div>' +
          '</div>'
        : '';

    var similar = state.catalogWallpapers
      .filter(function (w) {
        return w.id !== baseId;
      })
      .sort(function (a, b) {
        var aCat = a.category === item.category ? 10 : 0;
        var bCat = b.category === item.category ? 10 : 0;
        return bCat - aCat;
      });
    if (!state.infiniteScroll) similar = similar.slice(0, 4);

    var similarHtml =
      similar.length > 0
        ? '<div class="border-t border-slate-200 dark:border-[#2C3138] bg-slate-50/80 dark:bg-[#1F2227] p-2.5 sm:p-6 space-y-2 sm:space-y-4">' +
          '  <div class="flex items-center justify-end">' +
          '    <button type="button" data-action="browse-category" data-category="' +
          escapeHtml(item.category) +
          '" class="text-[11px] sm:text-sm font-medium text-[#0F9689] dark:text-[#10B5A5] hover:underline whitespace-nowrap cursor-pointer">View all</button>' +
          '  </div>' +
          '  <div class="grid grid-cols-3 sm:grid-cols-4 gap-2 sm:gap-4">' +
          similar
            .map(function (sim) {
              return (
                '<button type="button" data-action="select-wallpaper" data-id="' +
                escapeHtml(sim.id) +
                '" class="group text-left flex flex-col gap-1 sm:gap-1.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10B5A5] rounded-lg sm:rounded-xl">' +
                '  <div class="relative aspect-[9/16] sm:aspect-video w-full rounded-lg sm:rounded-xl overflow-hidden bg-slate-200 dark:bg-[#1D2024] border border-slate-200 dark:border-[#32373F] group-hover:border-[#10B5A5]/60 transition-colors">' +
                (sim.imageUrl
                  ? '<img src="' +
                    escapeHtml(sim.imageUrl) +
                    '" alt="' +
                    escapeHtml(sim.title) +
                    '" loading="lazy" decoding="async" referrerpolicy="no-referrer" class="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-105" />'
                  : '<div class="absolute inset-0 flex items-center justify-center">' +
                    svgIcon('image', 'w-5 h-5 text-[#10B5A5]/60') +
                    '</div>') +
                '  </div>' +
                '  <div class="px-0.5 min-w-0"><div class="text-[11px] sm:text-sm font-medium text-slate-900 dark:text-white group-hover:text-[#0F9689] dark:group-hover:text-[#10B5A5] transition-colors truncate">' +
                escapeHtml(sim.title) +
                '  </div></div>' +
                '</button>'
              );
            })
            .join('') +
          '  </div>' +
          '</div>'
        : '';

    var modalHeartBurst =
      state.modalHeartMode === 'like'
        ? '<span aria-hidden="true" class="pointer-events-none absolute inset-0 flex items-center justify-center">' +
          '  <span class="absolute w-5 h-5 rounded-full border-2 border-red-500 animate-heart-ring"></span>' +
          '  <span class="absolute w-5 h-5 rounded-full border border-[#10B5A5]/90 animate-heart-ring-outer"></span>' +
          [
            { tx: '0px', ty: '-16px', cls: 'bg-red-500' },
            { tx: '11px', ty: '-11px', cls: 'bg-[#10B5A5]' },
            { tx: '16px', ty: '0px', cls: 'bg-rose-400' },
            { tx: '11px', ty: '11px', cls: 'bg-[#10B5A5]' },
            { tx: '0px', ty: '16px', cls: 'bg-red-500' },
            { tx: '-11px', ty: '11px', cls: 'bg-[#10B5A5]' },
            { tx: '-16px', ty: '0px', cls: 'bg-rose-400' },
            { tx: '-11px', ty: '-11px', cls: 'bg-[#10B5A5]' },
          ]
            .map(function (sp) {
              return (
                '<span style="--tx:' +
                sp.tx +
                ';--ty:' +
                sp.ty +
                '" class="absolute w-1 h-1 rounded-full animate-heart-spark ' +
                sp.cls +
                '"></span>'
              );
            })
            .join('') +
          '</span>'
        : '';

    refs.contentMount.innerHTML =
      '<div aria-label="' +
      escapeHtml(item.title) +
      '" class="w-full">' +
      '  <div class="w-full rounded-xl sm:rounded-2xl bg-white dark:bg-[#1D2024] border border-slate-200 dark:border-[#32373F] shadow-lg shadow-black/5 dark:shadow-black/40 overflow-hidden">' +
      '    <div class="px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-slate-200 dark:border-[#2C3138] flex items-center justify-between gap-2 sm:gap-4">' +
      '      <div class="min-w-0 flex items-center gap-2 sm:gap-3">' +
      '        <button type="button" data-action="close-modal" aria-label="Go back" class="h-7 sm:h-8 px-2 sm:px-2.5 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#2B2F36] hover:bg-slate-200 dark:hover:bg-[#343942] text-slate-700 dark:text-white text-[11px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer shrink-0">' +
      svgIcon('arrow-left', 'w-3.5 h-3.5') +
      '          <span>Back</span>' +
      '        </button>' +
      '        <div class="min-w-0 flex items-center">' +
      '          <span class="inline-block max-w-full truncate font-display text-sm sm:text-base font-extrabold tracking-tight bg-gradient-to-r from-slate-900 via-[#0F9689] to-slate-900 dark:from-white dark:via-[#10B5A5] dark:to-white bg-clip-text text-transparent animate-title-theme-shimmer">' +
      escapeHtml(item.title) +
      '          </span>' +
      '        </div>' +
      '      </div>' +
      '      <div class="flex items-center gap-1 sm:gap-2 shrink-0">' +
      '        <button type="button" data-action="close-modal" aria-label="Minimize to gallery" title="Minimize to gallery" class="w-7 h-7 sm:w-9 sm:h-9 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#2B2F36] hover:bg-slate-200 dark:hover:bg-[#343942] text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer">' +
      svgIcon('minimize', 'w-3.5 h-3.5 sm:w-4 sm:h-4') +
      '        </button>' +
      '        <button type="button" data-action="close-modal" aria-label="Close download page" class="w-7 h-7 sm:w-9 sm:h-9 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#2B2F36] hover:bg-[#10B5A5] text-slate-600 dark:text-[#AEB4B8] hover:text-[#080A0A] flex items-center justify-center transition-colors cursor-pointer">' +
      svgIcon('x', 'w-3.5 h-3.5 sm:w-4 sm:h-4') +
      '        </button>' +
      '      </div>' +
      '    </div>' +
      '    <div class="p-2.5 sm:p-5 bg-slate-50/70 dark:bg-[#25282D] grid grid-cols-1 lg:grid-cols-12 gap-3 sm:gap-5 items-start">' +
      '      <div class="lg:col-span-8 flex flex-col gap-2.5 sm:gap-4 min-w-0">' +
      '        <div class="relative w-full max-w-[230px] sm:max-w-none mx-auto sm:mx-0 aspect-[9/16] sm:aspect-video rounded-xl overflow-hidden bg-slate-200 dark:bg-[#1D2024] border transition-[border-color,box-shadow] duration-300 group ' +
      (isFav
        ? 'border-red-500/85 dark:border-red-500/80 shadow-[0_0_26px_2px_rgba(239,68,68,0.58),0_0_52px_-4px_rgba(239,68,68,0.42)]'
        : 'border-slate-200 dark:border-[#32373F]') +
      '">' +
      (displayUrl
        ? '<img src="' +
          escapeHtml(displayUrl) +
          '" alt="' +
          escapeHtml(item.title) +
          '" referrerpolicy="no-referrer" class="w-full h-full object-cover ' +
          (state.modalHeartMode === 'like' ? 'animate-image-save-pop' : '') +
          '" />'
        : '<div class="absolute inset-0 flex items-center justify-center">' +
          svgIcon('image', 'w-10 h-10 text-[#10B5A5]/60') +
          '</div>') +
      (isFav
        ? '<div aria-hidden="true" class="pointer-events-none absolute inset-0 rounded-xl ring-2 ring-inset ring-red-500/45 shadow-[inset_0_0_24px_rgba(239,68,68,0.28)] transition-opacity duration-300"></div>'
        : '') +
      savePreviewFx +
      '          <button type="button" data-action="enter-fullscreen" class="absolute bottom-2 right-2 sm:bottom-3 sm:right-3 h-7 sm:h-9 px-2.5 sm:px-3.5 rounded-md sm:rounded-lg bg-[#080A0A]/80 hover:bg-[#10B5A5] text-white hover:text-[#080A0A] border border-white/15 text-[10px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 backdrop-blur-md transition-colors cursor-pointer">' +
      svgIcon('maximize', 'w-3 h-3 sm:w-3.5 sm:h-3.5') +
      '            <span>Full Screen</span>' +
      '          </button>' +
      '        </div>' +
      '        <div class="flex flex-wrap items-center gap-1 sm:gap-1.5">' +
      '          <span class="text-[10px] sm:text-xs font-medium text-slate-500 dark:text-[#AEB4B8] mr-0.5 sm:mr-1">More Resolutions:</span>' +
      deviceButtonsHtml +
      '          <button type="button" data-action="toggle-custom-size" aria-expanded="' +
      (state.customSizeOpen ? 'true' : 'false') +
      '" class="h-7 sm:h-8 px-2 sm:px-2.5 rounded-md sm:rounded-lg border text-[10px] sm:text-xs font-medium flex items-center gap-1 sm:gap-1.5 transition-colors cursor-pointer ' +
      (state.customSizeOpen
        ? 'bg-[#10B5A5] border-[#10B5A5] text-[#080A0A] font-semibold'
        : 'bg-white dark:bg-[#15181C] hover:bg-slate-100 dark:hover:bg-[#1D2126] border-slate-200 dark:border-[#262B30] hover:border-[#10B5A5]/60 text-slate-800 dark:text-[#E2E8EC]') +
      '">' +
      svgIcon(
        'sliders',
        'w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0 ' +
          (state.customSizeOpen ? 'text-[#080A0A]' : 'text-[#0F9689] dark:text-[#10B5A5]')
      ) +
      '            <span>Custom Size</span>' +
      '          </button>' +
      '        </div>' +
      customSizePanelHtml +
      devicePickerHtml +
      '      </div>' +
      '      <div class="lg:col-span-4 rounded-xl bg-white dark:bg-[#1D2024] border border-slate-200 dark:border-[#32373F] p-3 sm:p-4 space-y-3 sm:space-y-3.5">' +
      formatSelectorHtml +
      '        <div class="space-y-1.5 sm:space-y-2">' +
      downloadButtonsHtml +
      '        </div>' +
      '        <div class="space-y-1">' +
      '          <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#7F878E]">Categories</div>' +
      '          <div class="flex flex-wrap gap-1">' +
      sidebarCategories
        .map(function (cat) {
          return (
            '<button type="button" data-action="browse-category" data-category="' +
            escapeHtml(cat) +
            '" class="px-2 py-0.5 rounded bg-slate-100 dark:bg-[#1C2024] hover:bg-[#10B5A5]/15 border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-[11px] font-medium text-slate-700 dark:text-[#CBD2D6] hover:text-[#0F9689] dark:hover:text-[#10B5A5] transition-colors cursor-pointer">' +
            escapeHtml(cat) +
            '</button>'
          );
        })
        .join('') +
      '          </div>' +
      '        </div>' +
      tagsBlock +
      '        <div class="space-y-1">' +
      '          <div class="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-[#7F878E]">Share</div>' +
      '          <div class="flex flex-wrap items-center gap-1 sm:gap-1.5">' +
      '            <a href="https://pinterest.com/pin/create/button/?url=' +
      encodedShareUrl +
      '&description=' +
      encodedShareTitle +
      '" target="_blank" rel="noopener noreferrer" aria-label="Share on Pinterest" title="Pinterest" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"><svg viewBox="0 0 24 24" class="w-3.5 h-3.5 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.64 19.31c-.05-.83-.09-2.1.02-3 .1-.82.65-2.75.65-2.75s-.17-.33-.17-.82c0-.77.45-1.34 1-1.34.47 0 .7.35.7.78 0 .48-.3 1.19-.46 1.85-.13.55.28 1 .82 1 .99 0 1.75-1.04 1.75-2.55 0-1.33-.96-2.26-2.32-2.26-1.58 0-2.51 1.19-2.51 2.41 0 .48.18.99.41 1.27.05.05.05.1.04.16l-.15.63c-.02.1-.08.12-.18.07-.68-.32-1.11-1.31-1.11-2.11 0-1.72 1.25-3.3 3.61-3.3 1.89 0 3.37 1.35 3.37 3.15 0 1.88-1.19 3.4-2.83 3.4-.55 0-1.07-.29-1.25-.63l-.34 1.29c-.12.47-.45 1.07-.68 1.43A10 10 0 1 0 12 2z"></path></svg></a>' +
      '            <a href="https://www.facebook.com/sharer/sharer.php?u=' +
      encodedShareUrl +
      '" target="_blank" rel="noopener noreferrer" aria-label="Share on Facebook" title="Facebook" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"><svg viewBox="0 0 24 24" class="w-3.5 h-3.5 fill-current" aria-hidden="true"><path d="M13.5 22v-8.2h2.75l.41-3.2H13.5V8.55c0-.93.26-1.56 1.59-1.56h1.7V4.13c-.29-.04-1.3-.13-2.48-.13-2.45 0-4.13 1.5-4.13 4.25v2.35H7.4v3.2h2.78V22h3.32z"></path></svg></a>' +
      '            <a href="https://twitter.com/intent/tweet?url=' +
      encodedShareUrl +
      '&text=' +
      encodedShareTitle +
      '" target="_blank" rel="noopener noreferrer" aria-label="Share on X" title="X" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"><svg viewBox="0 0 24 24" class="w-3 h-3 fill-current" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"></path></svg></a>' +
      '            <a href="https://www.reddit.com/submit?url=' +
      encodedShareUrl +
      '&title=' +
      encodedShareTitle +
      '" target="_blank" rel="noopener noreferrer" aria-label="Share on Reddit" title="Reddit" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"><svg viewBox="0 0 24 24" class="w-3.5 h-3.5 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2zm5.7 11.4c.03.18.05.36.05.55 0 2.79-3.25 5.05-7.25 5.05S3.25 16.74 3.25 13.95c0-.19.02-.37.05-.55a1.55 1.55 0 0 1 1.98-2.34 8.38 8.38 0 0 1 4.82-1.57l.91-4.29a.4.4 0 0 1 .48-.3l3 .64a1.1 1.1 0 1 1-.17.8l-2.66-.56-.79 3.74a8.35 8.35 0 0 1 4.74 1.56 1.55 1.55 0 0 1 2.09 2.32zM9.2 13a1.05 1.05 0 1 0 1.05 1.05A1.05 1.05 0 0 0 9.2 13zm5.6 0a1.05 1.05 0 1 0 1.05 1.05A1.05 1.05 0 0 0 14.8 13zm-5.15 3.1a.35.35 0 0 0-.48.5 3.9 3.9 0 0 0 5.66 0 .35.35 0 0 0-.49-.5 3.2 3.2 0 0 1-4.69 0z"></path></svg></a>' +
      '            <a href="https://wa.me/?text=' +
      encodedShareTitle +
      '%20' +
      encodedShareUrl +
      '" target="_blank" rel="noopener noreferrer" aria-label="Share on WhatsApp" title="WhatsApp" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] border border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white flex items-center justify-center transition-colors"><svg viewBox="0 0 24 24" class="w-3.5 h-3.5 fill-current" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.66 15l-1.3 4.75 4.86-1.27A10 10 0 1 0 12 2zm5.84 14.12c-.24.68-1.41 1.3-1.95 1.38-.52.08-1.18.11-1.9-.12a17.2 17.2 0 0 1-1.72-.63c-3.03-1.31-5-4.37-5.15-4.57-.15-.2-1.23-1.64-1.23-3.13s.78-2.22 1.05-2.52c.28-.3.61-.38.81-.38h.58c.19 0 .44-.07.69.53.25.61.86 2.1.94 2.25.08.15.13.33.03.53-.1.2-.15.33-.3.5-.15.18-.32.4-.45.54-.15.15-.31.31-.13.62.18.3.8 1.32 1.72 2.14 1.18 1.05 2.18 1.38 2.49 1.53.3.15.48.13.66-.08.18-.2.76-.88.96-1.18.2-.3.4-.25.68-.15.28.1 1.77.84 2.07.99.3.15.5.23.58.35.07.13.07.73-.17 1.41z"></path></svg></a>' +
      '            <button type="button" data-action="copy-link" aria-label="Copy link" title="' +
      (state.copiedLink ? 'Link Copied' : 'Copy Link') +
      '" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md sm:rounded-lg border flex items-center justify-center transition-colors cursor-pointer ' +
      (state.copiedLink
        ? 'bg-[#10B5A5]/15 border-[#10B5A5] text-[#0F9689] dark:text-[#10B5A5]'
        : 'bg-slate-100 dark:bg-[#1C2024] hover:bg-slate-200 dark:hover:bg-[#252A30] border-slate-200 dark:border-[#2A3036] hover:border-[#10B5A5]/60 text-slate-600 dark:text-[#AEB4B8] hover:text-slate-900 dark:hover:text-white') +
      '">' +
      (state.copiedLink ? svgIcon('check', 'w-3.5 h-3.5') : svgIcon('link', 'w-3.5 h-3.5')) +
      '            </button>' +
      '          </div>' +
      '        </div>' +
      '        <div class="pt-2.5 border-t border-slate-200 dark:border-[#202326] flex items-center justify-between gap-2">' +
      '          <button type="button" data-action="toggle-modal-favorite" data-id="' +
      escapeHtml(item.id) +
      '" class="relative overflow-visible h-7 sm:h-8 px-2.5 rounded-lg text-[11px] sm:text-xs font-medium flex items-center gap-1.5 border transition-all cursor-pointer active:scale-95 ' +
      (isFav
        ? 'bg-red-500/12 border-red-500/60 text-red-500 dark:text-red-400 shadow-[0_0_16px_-4px_rgba(239,68,68,0.45)]'
        : 'bg-slate-100 dark:bg-[#1C2024] border-slate-200 dark:border-[#2A3036] text-slate-700 dark:text-[#CBD2D6] hover:border-red-500/50') +
      '">' +
      '            <span class="relative flex items-center justify-center">' +
      modalHeartBurst +
      svgIcon(
        'heart',
        'w-3.5 h-3.5 ' +
          (isFav ? 'fill-red-500 text-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.55)] ' : '') +
          (state.modalHeartMode === 'like'
            ? 'animate-heart-pop'
            : state.modalHeartMode === 'unlike'
              ? 'animate-heart-unpop'
              : '')
      ) +
      '            </span>' +
      '            <span>' +
      (isFav ? 'Saved' : 'Save') +
      '</span>' +
      '          </button>' +
      '          <span class="text-[11px] font-mono text-slate-500 dark:text-[#7F878E]">' +
      escapeHtml(activeFmt + ' · ' + (item.fileSize || '4.8 MB')) +
      '          </span>' +
      '        </div>' +
      '      </div>' +
      '    </div>' +
      similarHtml +
      '  </div>' +
      '</div>';

    var customForm = document.getElementById('lw-custom-size-form');
    if (customForm) {
      customForm.addEventListener('submit', function (e) {
        e.preventDefault();
        var wEl = document.getElementById('lw-custom-width');
        var hEl = document.getElementById('lw-custom-height');
        var w = Math.min(7680, Math.max(320, parseInt(wEl ? wEl.value : '3840', 10) || 3840));
        var h = Math.min(7680, Math.max(320, parseInt(hEl ? hEl.value : '2160', 10) || 2160));
        state.customWidth = String(w);
        state.customHeight = String(h);
        var match =
          item.downloadSizes &&
          item.downloadSizes.find(function (s) {
            return s.width === w && s.height === h && s.format === activeFmt;
          });
        handleCustomDownload(
          item,
          w,
          h,
          'custom-' + w + 'x' + h + '-' + activeFmt,
          match && match.url,
          activeFmt
        );
      });
    }
  }

  function renderMainContent() {
    var selected = state.selectedWallpaperId ? resolveWallpaperById(state.selectedWallpaperId) : null;
    if (selected) {
      renderDownloadPage(selected);
    } else {
      renderGallery();
      if (state.pendingScrollRestore) {
        state.pendingScrollRestore = false;
        var restoreY = state.savedScrollY || 0;
        window.requestAnimationFrame(function () {
          window.scrollTo({ top: restoreY, behavior: 'auto' });
        });
      }
    }
    renderFullscreen();
  }

  function renderFullscreen() {
    var selected = state.selectedWallpaperId ? resolveWallpaperById(state.selectedWallpaperId) : null;
    if (!state.isFullscreen || !selected) {
      document.body.style.overflow = '';
      refs.fullscreenMount.innerHTML = '';
      return;
    }

    document.body.style.overflow = 'hidden';
    var list = getFilteredWallpapers();
    if (
      !list.some(function (w) {
        return w.id === selected.id;
      })
    ) {
      list = state.catalogWallpapers;
    }
    var idx = list.findIndex(function (w) {
      return w.id === selected.id;
    });
    var hasPrev = idx > 0;
    var hasNext = idx >= 0 && idx < list.length - 1;

    if (hasPrev && list[idx - 1] && list[idx - 1].imageUrl) {
      var prevPreload = new Image();
      prevPreload.referrerPolicy = 'no-referrer';
      prevPreload.decoding = 'async';
      prevPreload.src = list[idx - 1].imageUrl;
    }
    if (hasNext && list[idx + 1] && list[idx + 1].imageUrl) {
      var nextPreload = new Image();
      nextPreload.referrerPolicy = 'no-referrer';
      nextPreload.decoding = 'async';
      nextPreload.src = list[idx + 1].imageUrl;
    }

    refs.fullscreenMount.innerHTML =
      '<div role="dialog" aria-modal="true" aria-label="Fullscreen preview of ' +
      escapeHtml(selected.title) +
      '" class="fixed inset-0 z-50 bg-[#050606] flex flex-col items-center justify-center overscroll-contain">' +
      (selected.imageUrl
        ? '<img src="' +
          escapeHtml(selected.imageUrl) +
          '" alt="' +
          escapeHtml(selected.title) +
          '" decoding="async" referrerpolicy="no-referrer" class="w-full max-w-[calc(100dvh*0.5625)] max-h-[100dvh] aspect-[9/16] object-cover sm:max-w-none sm:max-h-none sm:w-full sm:h-full sm:aspect-auto sm:object-contain select-none" />'
        : '') +
      '  <button type="button" data-action="exit-fullscreen" aria-label="Exit fullscreen" class="fixed top-3 right-3 sm:top-4 sm:right-4 z-10 w-9 h-9 sm:w-10 sm:h-10 rounded-full sm:rounded-xl bg-[#080A0A]/80 hover:bg-[#10B5A5] text-white hover:text-[#080A0A] border border-white/15 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer">' +
      svgIcon('x', 'w-4 h-4 sm:w-5 sm:h-5') +
      '  </button>' +
      (hasPrev
        ? '<button type="button" data-action="prev-wallpaper" aria-label="Previous wallpaper" class="fixed left-3 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#080A0A]/80 hover:bg-[#10B5A5] text-white hover:text-[#080A0A] border border-white/15 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer">' +
          svgIcon('chevron-left', 'w-4 h-4 sm:w-5 sm:h-5') +
          '</button>'
        : '') +
      (hasNext
        ? '<button type="button" data-action="next-wallpaper" aria-label="Next wallpaper" class="fixed right-3 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-[#080A0A]/80 hover:bg-[#10B5A5] text-white hover:text-[#080A0A] border border-white/15 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer">' +
          svgIcon('chevron-right', 'w-4 h-4 sm:w-5 sm:h-5') +
          '</button>'
        : '') +
      '</div>';
  }

  function renderFooter() {
    refs.footerMount.innerHTML =
      '<footer class="mt-12 sm:mt-20 border-t border-slate-200 dark:border-[#2C3138] bg-white dark:bg-[#1D2024] transition-colors">' +
      '  <div class="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-8 flex flex-col items-center justify-center gap-1.5 text-center">' +
      '    <div class="text-[11px] sm:text-xs text-slate-500 dark:text-[#AEB4B8]/80">' +
      '      Copyright © 2026 LITEWALLS. All rights reserved.' +
      '    </div>' +
      '    <div class="text-[11px] sm:text-xs text-slate-500 dark:text-[#AEB4B8]/80">' +
      '      Developed by ' +
      '<a href="https://www.facebook.com/tapu.sarkar.243" target="_blank" rel="noopener noreferrer" class="font-semibold text-[#0F9689] dark:text-[#10B5A5] hover:underline transition-colors">Tapu Sarkar</a>' +
      '    </div>' +
      '  </div>' +
      '</footer>';
  }

  function renderToast() {
    refs.toastMount.innerHTML = state.toastMessage
      ? '<div role="status" aria-live="polite" class="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 z-50 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-white dark:bg-[#1D2024] border border-[#10B5A5]/60 shadow-xl shadow-black/20 dark:shadow-black/70 text-xs sm:text-sm text-slate-900 dark:text-white flex items-center gap-1.5 sm:gap-2">' +
        svgIcon('check', 'w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#0F9689] dark:text-[#10B5A5] shrink-0') +
        '<span>' +
        escapeHtml(state.toastMessage) +
        '</span></div>'
      : '';
  }

  function renderAll() {
    syncThemeDom();
    renderHeader();
    renderCategoryBar();
    renderMainContent();
    renderFooter();
    renderToast();
  }

  /* ============================================================================
   * 6. INTERACTION HANDLERS
   * ============================================================================ */
  function handleCustomDownload(item, width, height, label, directUrl, format) {
    if (state.downloadingKey || state.downloadingLabel) return;
    state.downloadingLabel = label;
    renderMainContent();
    downloadWallpaperAtDimensions(item, width, height, directUrl, format)
      .then(function () {
        showToast('Downloaded ' + item.title + ' (' + width + '×' + height + ')');
      })
      .catch(function () {
        showToast('Unable to export wallpaper right now');
      })
      .finally(function () {
        state.downloadingLabel = null;
        renderMainContent();
      });
  }

  function handleResolutionDownload(item, resKey, format) {
    if (state.downloadingKey || state.downloadingLabel) return;
    var spec = RESOLUTION_SPECS[resKey] || RESOLUTION_SPECS['4K'];
    var fmt = format || state.selectedFormat || item.format || 'JPG';
    state.downloadingKey = resKey;
    renderMainContent();
    downloadWallpaperAtDimensions(item, spec.width, spec.height, null, fmt)
      .then(function () {
        showToast('Downloaded ' + item.title + ' (' + resKey + ' · ' + fmt + ')');
      })
      .catch(function () {
        showToast('Unable to export wallpaper right now');
      })
      .finally(function () {
        state.downloadingKey = null;
        renderMainContent();
      });
  }

  function updateCardInPlace(baseId) {
    var allCards = document.querySelectorAll('#lw-gallery-grid > article[data-card-base-id]');
    if (!allCards || allCards.length === 0) return false;
    var item = resolveWallpaperById(baseId);
    if (!item) return false;
    var favLookup = {};
    for (var fi = 0; fi < state.favorites.length; fi++) {
      favLookup[state.favorites[fi]] = true;
    }
    var updated = false;
    for (var i = 0; i < allCards.length; i++) {
      if (allCards[i].getAttribute('data-card-base-id') === baseId) {
        allCards[i].outerHTML = buildGalleryCardHtml(item, i, favLookup);
        updated = true;
      }
    }
    return updated;
  }

  function triggerFavoriteToggle(id, isFromModal) {
    var baseId = getBaseId(id);
    var idx = state.favorites.indexOf(baseId);
    var exists = idx !== -1;
    if (exists) {
      state.favorites.splice(idx, 1);
    } else {
      state.favorites.push(baseId);
    }
    saveFavorites();
    showToast(exists ? 'Removed from Favorites' : 'Saved to Favorites');

    var mode = exists ? 'unlike' : 'like';
    if (isFromModal) {
      if (state.modalHeartTimer) clearTimeout(state.modalHeartTimer);
      state.modalHeartCount += 1;
      state.modalHeartMode = mode;
      state.modalHeartTimer = setTimeout(
        function () {
          state.modalHeartMode = 'none';
          renderMainContent();
        },
        mode === 'like' ? 840 : 300
      );
      if (state.mobileMenuOpen) renderHeader();
      renderCategoryBar();
      renderMainContent();
    } else {
      if (state.cardHeartTimers[baseId]) clearTimeout(state.cardHeartTimers[baseId]);
      state.cardHeartModes[baseId] = mode;
      state.cardHeartTimers[baseId] = setTimeout(
        function () {
          delete state.cardHeartModes[baseId];
          if (state.activeNav === 'collections' || !updateCardInPlace(baseId)) {
            renderMainContent();
          }
        },
        mode === 'like' ? 840 : 300
      );
      if (state.mobileMenuOpen) renderHeader();
      renderCategoryBar();
      if (state.activeNav === 'collections' || !updateCardInPlace(baseId)) {
        renderMainContent();
      }
    }
  }

  function bindGlobalEvents() {
    var searchRafId = null;
    rootEl.addEventListener('focusin', function (e) {
      var target = e.target;
      if (target && target.id === 'lw-search-desktop') {
        state.activeSearchField = 'desktop';
        state.suggestionsDismissed = false;
        updateSearchSuggestionsOnly();
      } else if (target && target.id === 'lw-search-mobile') {
        state.activeSearchField = 'mobile';
        state.suggestionsDismissed = false;
        updateSearchSuggestionsOnly();
      }
    });

    rootEl.addEventListener('mousedown', function (e) {
      var sugBtn = e.target.closest('[data-action="select-suggestion"]');
      if (sugBtn) {
        e.preventDefault();
      }
    });

    rootEl.addEventListener('input', function (e) {
      var target = e.target;
      if (target && (target.id === 'lw-search-desktop' || target.id === 'lw-search-mobile')) {
        var prevQuery = state.searchQuery;
        var nextQuery = target.value;
        var hadWallpaper = Boolean(state.selectedWallpaperId);
        var shouldPush = hadWallpaper || (!prevQuery && nextQuery.trim().length > 0);
        state.activeSearchField = target.id === 'lw-search-desktop' ? 'desktop' : 'mobile';
        state.suggestionsDismissed = false;
        state.activeSuggestionIdx = -1;
        state.searchQuery = nextQuery;
        updateSearchIconsOnly();
        if (searchRafId !== null) {
          cancelAnimationFrame(searchRafId);
        }
        searchRafId = requestAnimationFrame(function () {
          searchRafId = null;
          commitGalleryNavigation(
            {
              nav: state.activeNav,
              category: state.activeCategory,
              topic: state.activeQuickTopic,
              query: nextQuery,
            },
            shouldPush ? 'push' : 'replace',
            true
          );
        });
      }
    });

    rootEl.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-action');

      switch (action) {
        case 'reset-home': {
          state.activeSearchField = null;
          state.suggestionsDismissed = true;
          state.activeSuggestionIdx = -1;
          var isAlreadyHome =
            !state.selectedWallpaperId &&
            state.activeNav === 'recent' &&
            state.activeCategory === 'All' &&
            state.activeQuickTopic === null &&
            state.searchQuery === '';
          commitGalleryNavigation(
            { nav: 'recent', category: 'All', topic: null, query: '' },
            isAlreadyHome ? 'replace' : 'push'
          );
          window.scrollTo({ top: 0, behavior: 'smooth' });
          break;
        }

        case 'clear-search':
          state.suggestionsDismissed = true;
          state.activeSuggestionIdx = -1;
          commitGalleryNavigation(
            {
              nav: state.activeNav,
              category: state.activeCategory,
              topic: state.activeQuickTopic,
              query: '',
            },
            state.selectedWallpaperId ? 'push' : 'replace'
          );
          break;

        case 'select-suggestion': {
          var sugTitle = btn.getAttribute('data-title') || '';
          state.suggestionsDismissed = true;
          state.activeSearchField = null;
          state.activeSuggestionIdx = -1;
          commitGalleryNavigation(
            {
              nav: state.activeNav,
              category: state.activeCategory,
              topic: state.activeQuickTopic,
              query: sugTitle,
            },
            state.selectedWallpaperId || state.searchQuery !== sugTitle ? 'push' : 'replace'
          );
          break;
        }

        case 'toggle-infinite':
          state.infiniteScroll = !state.infiniteScroll;
          state.infiniteBatches = state.infiniteScroll ? 2 : 1;
          showToast(
            state.infiniteScroll ? 'Infinity Scroll enabled' : 'Infinity Scroll turned off'
          );
          renderHeader();
          renderMainContent();
          break;

        case 'toggle-categories':
          setCategoriesOpenWithHistory(!state.categoriesOpen);
          break;

        case 'close-categories':
          setCategoriesOpenWithHistory(false);
          break;

        case 'select-category': {
          var nextCat = btn.getAttribute('data-category') || 'All';
          var catNav = state.activeNav === 'collections' ? 'recent' : state.activeNav;
          var isSameCat =
            !state.selectedWallpaperId &&
            state.activeCategory === nextCat &&
            state.activeQuickTopic === null &&
            catNav === state.activeNav;
          commitGalleryNavigation(
            {
              nav: catNav,
              category: nextCat,
              topic: null,
              query: state.searchQuery,
            },
            isSameCat ? 'replace' : 'push'
          );
          break;
        }

        case 'toggle-theme':
          state.theme = state.theme === 'dark' ? 'light' : 'dark';
          syncThemeDom();
          renderHeader();
          renderMainContent();
          break;

        case 'open-mobile-menu':
          setMobileMenuOpenWithHistory(true);
          break;

        case 'close-mobile-menu':
          setMobileMenuOpenWithHistory(false);
          break;

        case 'select-nav': {
          var nav = btn.getAttribute('data-nav') || 'recent';
          if (nav === 'popular') {
            if (state.fireTimer) clearTimeout(state.fireTimer);
            state.fireBurstCount += 1;
            state.isFireBursting = true;
            state.fireTimer = setTimeout(function () {
              state.isFireBursting = false;
              renderCategoryBar();
            }, 520);
          } else if (nav === 'featured') {
            if (state.starTimer) clearTimeout(state.starTimer);
            state.starBurstCount += 1;
            state.isStarBursting = true;
            state.starTimer = setTimeout(function () {
              state.isStarBursting = false;
              renderCategoryBar();
            }, 560);
          }
          var isSameNav =
            !state.selectedWallpaperId &&
            state.activeNav === nav &&
            state.activeQuickTopic === null;
          commitGalleryNavigation(
            {
              nav: nav,
              category: state.activeCategory,
              topic: null,
              query: state.searchQuery,
            },
            isSameNav ? 'replace' : 'push'
          );
          break;
        }

        case 'select-topic': {
          if (stripDrag.moved) {
            e.preventDefault();
            return;
          }
          var topicId = btn.getAttribute('data-topic');
          if (state.topicTimer) clearTimeout(state.topicTimer);
          state.topicBurst = { id: topicId, count: (state.topicBurst ? state.topicBurst.count : 0) + 1 };
          state.topicTimer = setTimeout(function () {
            state.topicBurst = null;
            renderCategoryBar();
          }, 660);

          var nextTopic = state.activeQuickTopic === topicId ? null : topicId;
          var topicNav = state.activeNav === 'collections' ? 'recent' : state.activeNav;
          commitGalleryNavigation(
            {
              nav: topicNav,
              category: 'All',
              topic: nextTopic,
              query: state.searchQuery,
            },
            'push'
          );
          var activeBtn = document.querySelector('[data-action="select-topic"][data-topic="' + topicId + '"]');
          if (activeBtn && activeBtn.scrollIntoView) {
            activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
          }
          break;
        }

        case 'reset-filters': {
          var alreadyClean =
            !state.selectedWallpaperId &&
            state.activeNav === 'recent' &&
            state.activeCategory === 'All' &&
            state.activeQuickTopic === null &&
            state.searchQuery === '';
          commitGalleryNavigation(
            { nav: 'recent', category: 'All', topic: null, query: '' },
            alreadyClean ? 'replace' : 'push'
          );
          break;
        }

        case 'load-more':
          appendGalleryBatch();
          break;

        case 'select-wallpaper': {
          var wallId = btn.getAttribute('data-id');
          var item = resolveWallpaperById(wallId);
          if (item) {
            selectWallpaperWithHistory(item);
            renderMainContent();
          }
          break;
        }

        case 'toggle-favorite':
          e.stopPropagation();
          triggerFavoriteToggle(btn.getAttribute('data-id'), false);
          break;

        case 'toggle-modal-favorite':
          triggerFavoriteToggle(btn.getAttribute('data-id'), true);
          break;

        case 'step-back':
        case 'close-modal':
          stepBackWithHistory();
          break;

        case 'enter-fullscreen':
          enterFullscreenWithHistory();
          break;

        case 'exit-fullscreen':
          exitFullscreenWithHistory();
          break;

        case 'prev-wallpaper':
        case 'next-wallpaper': {
          var sel = state.selectedWallpaperId ? resolveWallpaperById(state.selectedWallpaperId) : null;
          if (!sel) break;
          var list = getFilteredWallpapers();
          if (
            !list.some(function (w) {
              return w.id === sel.id;
            })
          ) {
            list = state.catalogWallpapers;
          }
          var idx = list.findIndex(function (w) {
            return w.id === sel.id;
          });
          var nextIdx = action === 'prev-wallpaper' ? idx - 1 : idx + 1;
          if (nextIdx >= 0 && nextIdx < list.length) {
            selectWallpaperWithHistory(list[nextIdx], { replaceHistory: state.isFullscreen });
            renderMainContent();
          }
          break;
        }

        case 'set-format': {
          var fmtPick = btn.getAttribute('data-format');
          if (fmtPick === 'JPG' || fmtPick === 'PNG' || fmtPick === 'WEBP') {
            state.selectedFormat = fmtPick;
            renderMainContent();
          }
          break;
        }

        case 'toggle-device': {
          var devId = btn.getAttribute('data-device');
          state.customSizeOpen = false;
          state.activeDevice = state.activeDevice === devId ? null : devId;
          renderMainContent();
          break;
        }

        case 'close-device':
          state.activeDevice = null;
          renderMainContent();
          break;

        case 'select-device-size': {
          var dId = btn.getAttribute('data-device');
          var sId = btn.getAttribute('data-size-id');
          if (dId && sId) {
            state.selectedSizesByDevice[dId] = sId;
            renderMainContent();
          }
          break;
        }

        case 'toggle-custom-size':
          state.activeDevice = null;
          state.customSizeOpen = !state.customSizeOpen;
          renderMainContent();
          break;

        case 'close-custom-size':
          state.customSizeOpen = false;
          renderMainContent();
          break;

        case 'download-res': {
          var curItem = state.selectedWallpaperId
            ? resolveWallpaperById(state.selectedWallpaperId)
            : null;
          if (curItem) {
            handleResolutionDownload(
              curItem,
              btn.getAttribute('data-res') || '4K',
              btn.getAttribute('data-format') || state.selectedFormat
            );
          }
          break;
        }

        case 'download-custom': {
          var mItem = state.selectedWallpaperId
            ? resolveWallpaperById(state.selectedWallpaperId)
            : null;
          if (mItem) {
            var w = parseInt(btn.getAttribute('data-width') || '3840', 10);
            var h = parseInt(btn.getAttribute('data-height') || '2160', 10);
            var lbl = btn.getAttribute('data-label') || 'custom';
            var u = btn.getAttribute('data-url') || '';
            var fmt = btn.getAttribute('data-format') || state.selectedFormat;
            handleCustomDownload(mItem, w, h, lbl, u || undefined, fmt || undefined);
          }
          break;
        }

        case 'browse-category': {
          var browseCat = btn.getAttribute('data-category') || 'All';
          var browseNav = state.activeNav === 'collections' ? 'recent' : state.activeNav;
          commitGalleryNavigation(
            {
              nav: browseNav,
              category: browseCat,
              topic: null,
              query: state.searchQuery,
            },
            'push'
          );
          break;
        }

        case 'search-tag':
          commitGalleryNavigation(
            {
              nav: state.activeNav,
              category: state.activeCategory,
              topic: state.activeQuickTopic,
              query: btn.getAttribute('data-tag') || '',
            },
            'push'
          );
          break;

        case 'copy-link': {
          var sItem = state.selectedWallpaperId
            ? resolveWallpaperById(state.selectedWallpaperId)
            : null;
          var copyTarget = sItem
            ? window.location.origin + window.location.pathname + '?wall=' + encodeURIComponent(sItem.id)
            : window.location.href;
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(copyTarget).catch(function () {});
          }
          state.copiedLink = true;
          renderMainContent();
          setTimeout(function () {
            state.copiedLink = false;
            renderMainContent();
          }, 2000);
          break;
        }
      }
    });

    rootEl.addEventListener('keydown', function (e) {
      var target = e.target;
      if (target && (target.id === 'lw-search-desktop' || target.id === 'lw-search-mobile')) {
        var sugs = !state.suggestionsDismissed ? getSearchSuggestions(state.searchQuery) : [];
        if (e.key === 'ArrowDown' && sugs.length > 0) {
          e.preventDefault();
          state.activeSuggestionIdx = (state.activeSuggestionIdx + 1) % sugs.length;
          updateSearchSuggestionsOnly();
          return;
        }
        if (e.key === 'ArrowUp' && sugs.length > 0) {
          e.preventDefault();
          state.activeSuggestionIdx =
            state.activeSuggestionIdx <= 0 ? sugs.length - 1 : state.activeSuggestionIdx - 1;
          updateSearchSuggestionsOnly();
          return;
        }
        if (e.key === 'Enter') {
          if (state.activeSuggestionIdx >= 0 && state.activeSuggestionIdx < sugs.length) {
            e.preventDefault();
            var pickedTitle = sugs[state.activeSuggestionIdx].title;
            state.suggestionsDismissed = true;
            state.activeSearchField = null;
            state.activeSuggestionIdx = -1;
            commitGalleryNavigation(
              {
                nav: state.activeNav,
                category: state.activeCategory,
                topic: state.activeQuickTopic,
                query: pickedTitle,
              },
              'push'
            );
            return;
          }
          state.suggestionsDismissed = true;
          state.activeSearchField = null;
          updateSearchSuggestionsOnly();
          return;
        }
        if (e.key === 'Escape') {
          state.suggestionsDismissed = true;
          state.activeSearchField = null;
          state.activeSuggestionIdx = -1;
          updateSearchSuggestionsOnly();
          return;
        }
      }

      if (e.key === 'Enter' || e.key === ' ') {
        var card = e.target.closest('[role="button"][data-action="select-wallpaper"]');
        if (card) {
          e.preventDefault();
          card.click();
        }
      }
    });

    document.addEventListener('click', function (e) {
      if (state.categoriesOpen) {
        var wrap = document.getElementById('lw-categories-dropdown-wrap');
        if (wrap && !wrap.contains(e.target)) {
          setCategoriesOpenWithHistory(false);
        }
      }
      if (state.activeSearchField) {
        var deskWrap = document.getElementById('lw-search-desktop-wrap');
        var mobWrap = document.getElementById('lw-search-mobile-wrap');
        if (
          (!deskWrap || !deskWrap.contains(e.target)) &&
          (!mobWrap || !mobWrap.contains(e.target))
        ) {
          state.activeSearchField = null;
          updateSearchSuggestionsOnly();
        }
      }
    });

    window.addEventListener('keydown', function (e) {
      var tagName = document.activeElement && document.activeElement.tagName;
      if (e.key === '/' && tagName !== 'INPUT' && tagName !== 'TEXTAREA') {
        e.preventDefault();
        var deskSearch = document.getElementById('lw-search-desktop');
        if (deskSearch) deskSearch.focus();
      } else if (e.key === 'Escape') {
        if (state.activeSearchField && !state.suggestionsDismissed) {
          state.activeSearchField = null;
          state.suggestionsDismissed = true;
          state.activeSuggestionIdx = -1;
          updateSearchSuggestionsOnly();
        } else if (state.categoriesOpen) {
          setCategoriesOpenWithHistory(false);
        } else if (state.mobileMenuOpen) {
          setMobileMenuOpenWithHistory(false);
        } else if (state.isFullscreen) {
          exitFullscreenWithHistory();
        } else if (state.selectedWallpaperId) {
          stepBackWithHistory();
        }
      } else if (state.selectedWallpaperId && (e.key === 'ArrowLeft' || e.key === 'ArrowRight')) {
        var sel = resolveWallpaperById(state.selectedWallpaperId);
        if (!sel) return;
        var list = getFilteredWallpapers();
        var idx = list.findIndex(function (w) {
          return w.id === sel.id;
        });
        var nextIdx = e.key === 'ArrowLeft' ? idx - 1 : idx + 1;
        if (nextIdx >= 0 && nextIdx < list.length) {
          selectWallpaperWithHistory(list[nextIdx], { replaceHistory: state.isFullscreen });
          renderMainContent();
        }
      }
    });

    window.addEventListener('popstate', function (event) {
      var nextState = event.state;
      var wasFullscreen = state.isFullscreen;
      var prevWallId = state.selectedWallpaperId;

      if (state.routeStack.length > 0) state.routeStack.pop();
      state.historyDepth = Math.max(0, state.historyDepth - 1);

      if (nextState) {
        applySnapshotState(nextState);
      }

      if (nextState && nextState.lwView === 'drawer') {
        state.categoriesOpen = false;
        state.mobileMenuOpen = true;
        state.isFullscreen = false;
        state.selectedWallpaperId = null;
        renderAll();
        return;
      }

      if (nextState && nextState.lwView === 'categories') {
        state.mobileMenuOpen = false;
        state.categoriesOpen = true;
        state.isFullscreen = false;
        state.selectedWallpaperId = null;
        renderAll();
        return;
      }

      state.mobileMenuOpen = false;
      state.categoriesOpen = false;

      if (nextState && nextState.lwView === 'fullscreen' && nextState.wallId) {
        var fsMatch = resolveWallpaperById(nextState.wallId);
        if (fsMatch) {
          state.selectedWallpaperId = fsMatch.id;
          state.isFullscreen = true;
          renderAll();
          return;
        }
      } else if (nextState && nextState.lwView === 'wallpaper' && nextState.wallId) {
        if (wasFullscreen && prevWallId) {
          state.isFullscreen = false;
          if (prevWallId !== nextState.wallId) {
            safeReplaceHistory(
              getCurrentSnapshot({ lwView: 'wallpaper', wallId: prevWallId }),
              getWallpaperUrl(prevWallId)
            );
          }
          renderAll();
          return;
        }

        var wallMatch = resolveWallpaperById(nextState.wallId);
        if (wallMatch) {
          var stackIdx = state.wallpaperStack ? state.wallpaperStack.indexOf(wallMatch.id) : -1;
          if (stackIdx >= 0) {
            state.wallpaperStack = state.wallpaperStack.slice(0, stackIdx);
          }
          state.selectedWallpaperId = wallMatch.id;
          state.selectedFormat =
            wallMatch.format === 'PNG' || wallMatch.format === 'WEBP' || wallMatch.format === 'JPG'
              ? wallMatch.format
              : 'JPG';
          state.isFullscreen = false;
          state.activeDevice = null;
          state.customSizeOpen = false;
          renderAll();
          return;
        }

        state.wallpaperStack = [];
        state.isFullscreen = false;
        state.selectedWallpaperId = null;
        safeReplaceHistory(
          getCurrentSnapshot({ lwView: 'home', wallId: undefined }),
          getHomeUrl()
        );
        renderAll();
        return;
      }

      if (prevWallId) {
        state.pendingScrollRestore = true;
      }
      state.wallpaperStack = [];
      state.isFullscreen = false;
      state.selectedWallpaperId = null;
      renderAll();
    });
  }

  /* ============================================================================
   * 7. BOOTSTRAP
   * ============================================================================ */
  function init() {
    try {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
    } catch (e) {}

    var cachedFeed = loadCleanFeedCache();
    if (cachedFeed) {
      normalizeAdminFeed(cachedFeed, { fromCache: true, skipRender: true });
    }

    var params = new URLSearchParams(window.location.search);
    var wallId = params.get('wall');
    if (wallId) {
      var found = resolveWallpaperById(wallId);
      if (found) {
        state.savedScrollY = 0;
        var homeSnap = { lwView: 'home', nav: 'recent', category: 'All', topic: null, query: '' };
        safeReplaceHistory(homeSnap, getHomeUrl());
        state.routeStack = [homeSnap];
        state.historyDepth = 1;
        safePushHistory(
          { lwView: 'wallpaper', wallId: found.id, nav: 'recent', category: 'All', topic: null, query: '' },
          getWallpaperUrl(found.id)
        );
        state.selectedWallpaperId = found.id;
        state.selectedFormat =
          found.format === 'PNG' || found.format === 'WEBP' || found.format === 'JPG'
            ? found.format
            : 'JPG';
      } else {
        state.pendingDeepLinkWallId = wallId;
      }
    } else if (!window.history.state || !window.history.state.lwView) {
      safeReplaceHistory(
        { lwView: 'home', nav: 'recent', category: 'All', topic: null, query: '' },
        getHomeUrl()
      );
    }

    buildAppShell();
    bindGlobalEvents();
    renderAll();
    initOptionalAdminSync();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
