(() => {
  'use strict';

  const SELF_WIN = typeof window !== 'undefined' ? window : globalThis;
  const WIN = (() => {
    try {
      if (SELF_WIN.parent && SELF_WIN.parent !== SELF_WIN && SELF_WIN.parent.document) {
        return SELF_WIN.parent;
      }
    } catch {
      // cross-origin fallback
    }
    return SELF_WIN;
  })();
  const DOC = WIN.document;
  if (!DOC) return;
  const HOST_FETCH = typeof WIN.fetch === 'function' ? WIN.fetch.bind(WIN) : (typeof fetch === 'function' ? fetch : null);
  const HOST_CUSTOM_EVENT = WIN.CustomEvent || CustomEvent;
  const HOST_URL = WIN.URL || URL;
  const HOST_BLOB = WIN.Blob || Blob;

  try {
    if (typeof WIN.__NNCH_CLEANUP__ === 'function') {
      WIN.__NNCH_CLEANUP__();
    }
  } catch (e) {
    console.warn('[nnch] previous cleanup failed:', e);
  }

  const VERSION = '1.2.1';
  const CHANGELOG = [
    {
      version: '1.2.1',
      date: '2027-01-02',
      items: [
        '🔤 字体独立隔离修复：聊天管家改为独立记忆本插件字体（store.settings.fontId），新增「🔗 联动全家桶字体」开关（默认关闭），不再与其他插件互相覆盖字体',
        '🛡️ 动态 @font-face 家族名（NNCH_SharedFont_N）：彻底根治手机浏览器切换本地字体时同名缓存串字问题'
      ]
    },
    {
      version: '1.2.0',
      date: '2027-01-02',
      items: [
        '彻底消灭设置页与飞船总控舱所有原生 <select>，全面改用手机一键点选胶囊，根治下拉框弹到毛玻璃背后点不到问题',
        '🛸 外星飞船升级「7px 极细边条模式」（含 36×70px 隐形触控热区 + 14px 防误触阈值）、2×3 六件套快开网格（新增自设管家 / 摸鱼小窗）与独立 nnch-ufo-style 样式隔离',
        '📦 6 件套 0-Key 合体备份同步纳入 nnus_manager_store_v1 与 nnbx_chatbox_store_v1（自动剥离 messages 与一切 API Key）',
        '🔎 当前角色存档页新增「搜台词 / 搜剧情」：异步只读跨档扫描、进度条 + 随时停止、按存档分组高亮上下文，点击直切该存档'
      ]
    },
    {
      version: '1.1.2',
      date: '2027-01-01',
      items: [
        '修复「🌐 全部角色」分组卡片被压成细横线的布局 Bug（补齐 flex-shrink: 0）',
        '修复顶栏版本号与「☑️ 批量」重叠，点击版本号可直接查看更新日志',
        '修复同一聊天内重复触发 CHAT_CHANGED 不停弹窗提示「检测到本聊专属配置」',
        '聊天卡片操作栏减负为清爽单行，新增 1 键「🔄 覆盖 / 🔗 绑当前」，次要按钮收进「⋯ 更多」'
      ]
    },
    {
      version: '1.1.1',
      date: '2026-12-30',
      items: [
        '修复受保护项点「🔓 解锁」无法解锁的 Bug 及大体积备份防卡死',
        '存储透视新增「🧹 一键安全清理垃圾」与自定义常清前缀',
        '主面板新增 ≥85% 浏览器存储满载提醒条'
      ]
    },
    {
      version: '1.1.0',
      date: '2026-12-29',
      items: [
        '绑定预设与世界书详情改为默认折叠摘要卡片',
        '新增「📌 常用聊天置顶」功能与「📌 已置顶」快捷筛选'
      ]
    },
    {
      version: '1.0.6',
      date: '2026-12-29',
      items: [
        '弹窗与悬浮球改为 documentElement 挂载并适配手机防切顶视口规范'
      ]
    }
  ];
  const SUITE_PLUGIN_ID = 'nnch';
  const UFO_OWNER_ID = 'nnch';
  const STORAGE_KEY = 'nnch_manager_store_v1';
  const LEGACY_NNPS_KEY = 'nnps_studio_store_v1';

  const SHARED_APPEARANCE_KEY = 'ning_shared_appearance_v1';
  const SHARED_UFO_KEY = 'ning_shared_ufo_v1';
  const SHARED_FAB_SLOTS_KEY = 'ning_shared_fab_slots_v1';
  const SHARED_SNIPPETS_KEY = 'ning_shared_snippets_v1';
  const SHARED_SUITE_EVENT = 'ning:shared-suite-changed';
  const SHARED_FONT_DB = 'ning_shared_fonts_db';
  const SHARED_FONT_STORE = 'fonts';
  const SHARED_FONT_ACTIVE_KEY = 'ning_shared_font_active_v1';
  const SHARED_FONT_EVENT = 'ning:shared-font-changed';

  const ROOT_ID = 'nnch-root';
  const STYLE_ID = 'nnch-style';
  const UFO_STYLE_ID = 'nnch-ufo-style';
  const FAB_ID = 'nnch-standalone-fab';
  const UFO_FAB_ID = 'ning-shared-ufo-fab';
  const FONT_STYLE_ID = 'nnch-shared-font-style';
  const EXT_MENU_ITEM_ID = 'nnch-ext-menu-item';
  const SUITE_PLUGINS = [
    { id: 'nnwb', icon: '📚', label: '世界书', full: '📚 世界书' },
    { id: 'nnpr', icon: '🧩', label: '预设', full: '🧩 预设' },
    { id: 'nnps', icon: '✨', label: '人设工坊', full: '✨ 人设工坊' },
    { id: 'nnch', icon: '💬', label: '聊天管家', full: '💬 聊天管家' },
    { id: 'nnus', icon: '🪪', label: '自设管家', full: '🪪 自设管家' },
    { id: 'nnbx', icon: '💭', label: '摸鱼小窗', full: '💭 摸鱼小窗' }
  ];
  const SUITE_PLUGIN_IDS = SUITE_PLUGINS.map(p => p.id);
  const SUITE_BUNDLE_KEYS = [
    'nnwb_manager_store_v2',
    'nnpr_manager_store_v1',
    'nnps_studio_store_v1',
    'nnch_manager_store_v1',
    'nnus_manager_store_v1',
    'nnbx_chatbox_store_v1',
    'nnps_bubble_sessions_v1',
    'nnpr_xiantuan_sessions_v1',
    'ning_shared_snippets_v1',
    'ning_shared_appearance_v1',
    'ning_shared_banned_v1',
    'ning_shared_ufo_v1',
    'ning_shared_scenes_v1'
  ];
  const DEFAULT_PROTECTED_PREFIXES = ['bsa_stamp_album'];
  const DEFAULT_SAFE_JUNK_PREFIXES = [
    'online-content-floating',
    'izumi_floating',
    'twintail-plugin:run-history',
    'puppyThinkLess.stats',
    'nnps_studio_history_v1',
    'nnpr_ai_history_v1',
    'nnwb_manager_store_v2_autobak',
    'nnpr_manager_store_v1_autobak'
  ];
  const SYSTEM_LOCKED_EXACT_KEYS = new Set([
    'nnwb_manager_store_v2',
    'nnpr_manager_store_v1',
    'nnps_studio_store_v1',
    'nnch_manager_store_v1',
    'nnus_manager_store_v1',
    'nnbx_chatbox_store_v1'
  ]);
  const SYSTEM_LOCKED_KEY_RE = /(?:^ning_shared_|secret|token|password|credential|sillytavern|power_user|account|auth|_api|api_)/i;
  const SENSITIVE_PREVIEW_KEY_RE = /(?:^ning_shared_apis|secret|token|password|credential|auth|_api|api_)/i;

  const PAGE_SIZE_PREVIEW = 40;
  const ALL_CHARS_PAGE_SIZE = 30;
  const FAB_SIZE = 44;
  const FAB_STAGGER = 56;

  const TAG_PALETTE = [
    { id: 'pink', label: '樱粉', bg: 'rgba(244, 114, 182, 0.22)', bd: 'rgba(244, 114, 182, 0.55)', fg: '#f472b6', fgLight: '#be185d' },
    { id: 'purple', label: '星紫', bg: 'rgba(167, 139, 250, 0.22)', bd: 'rgba(167, 139, 250, 0.55)', fg: '#c4b5fd', fgLight: '#6d28d9' },
    { id: 'blue', label: '晴蓝', bg: 'rgba(96, 165, 250, 0.22)', bd: 'rgba(96, 165, 250, 0.55)', fg: '#93c5fd', fgLight: '#1d4ed8' },
    { id: 'cyan', label: '薄荷', bg: 'rgba(45, 212, 191, 0.22)', bd: 'rgba(45, 212, 191, 0.55)', fg: '#5eead4', fgLight: '#0f766e' },
    { id: 'gold', label: '鎏金', bg: 'rgba(251, 191, 36, 0.22)', bd: 'rgba(251, 191, 36, 0.55)', fg: '#fcd34d', fgLight: '#b45309' },
    { id: 'red', label: '绯红', bg: 'rgba(248, 113, 113, 0.22)', bd: 'rgba(248, 113, 113, 0.55)', fg: '#fca5a5', fgLight: '#b91c1c' },
    { id: 'green', label: '森绿', bg: 'rgba(74, 222, 128, 0.22)', bd: 'rgba(74, 222, 128, 0.55)', fg: '#86efac', fgLight: '#15803d' },
    { id: 'orange', label: '暖橘', bg: 'rgba(251, 146, 60, 0.22)', bd: 'rgba(251, 146, 60, 0.55)', fg: '#fdba74', fgLight: '#c2410c' },
    { id: 'gray', label: '雾灰', bg: 'rgba(148, 163, 184, 0.22)', bd: 'rgba(148, 163, 184, 0.50)', fg: '#cbd5e1', fgLight: '#475569' }
  ];

  const DEFAULT_TAGS = [
    { id: 'tag_sweet', name: '甜宠', color: 'pink' },
    { id: 'tag_reunion', name: '破镜重圆', color: 'purple' },
    { id: 'tag_campus', name: '校园', color: 'blue' },
    { id: 'tag_modern', name: '现代AU', color: 'cyan' },
    { id: 'tag_fantasy', name: '古风/西幻', color: 'gold' },
    { id: 'tag_intimate', name: '车/亲密', color: 'red' },
    { id: 'tag_main', name: '长线主档', color: 'green' },
    { id: 'tag_if', name: 'IF平行线', color: 'orange' },
    { id: 'tag_done', name: '已完结', color: 'gray' },
    { id: 'tag_test', name: '测试档', color: 'gray' }
  ];

  const DEFAULT_STORE = () => ({
    version: VERSION,
    tagLibrary: DEFAULT_TAGS.map(t => ({ ...t })),
    chatMeta: {},
    chatProfiles: {},
    settings: {
      restoreMode: 'banner',
      showStandaloneFab: false,
      hideStandaloneFab: false,
      exportSkipSystem: true,
      exportStripThink: true,
      exportWithFloor: true,
      fontId: '',
      syncSharedFont: false,
      protectedStoragePrefixes: [...DEFAULT_PROTECTED_PREFIXES],
      customJunkPrefixes: []
    }
  });

  const DEFAULT_APPEARANCE = () => ({
    theme: 'glass-dark',
    glassOpacity: 0.72,
    glassBlur: 18
  });

  const DEFAULT_UFO = () => ({
    enabled: false,
    hideSingleFabs: true,
    fabStyle: 'ufo',
    clickMode: 'menu',
    side: 'right',
    top: null,
    x: null,
    y: null,
    quickTarget: 'nnch'
  });

  const state = {
    isOpen: false,
    activeTab: 'current',
    filterTag: '__all__',
    searchQuery: '',
    searchComposing: false,
    batchMode: false,
    selectedChats: new Set(),
    expandedChars: new Set(),
    expandedCardMore: new Set(),
    lastHandledChatSig: '',
    charChatsCache: new Map(),
    loadingChars: new Set(),
    allCharsPage: 1,
    busy: false,
    restoreBusy: false,
    bannerProfile: null,
    activeModal: null,
    activeUfoCloser: null,
    toastTimer: null,
    ufoInitTimer: null,
    ufoIdleTimer: null,
    plotSearchRunId: 0,
    searchDebounceTimer: null,
    previewSearchTimer: null,
    listeners: [],
    stEventSource: null,
    stChatChangedEv: null,
    stChatChangedHandler: null,
    fontObjectUrls: [],
    fontSeq: 0,
    availableFonts: [],
    activeFontId: '',
    activeFontName: '',
    destroyed: false
  };

  let store = loadStore();
  let appearance = loadSharedAppearance();
  let ufoConfig = loadSharedUfo();

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripJsonlExt(name) {
    return String(name || '').trim().replace(/\.jsonl$/i, '');
  }

  function sanitizeChatFileName(raw) {
    let s = String(raw || '');
    s = s.replace(/\{\{[\s\S]*?\}\}/g, '');
    s = s.replace(/[\\/:*?"<>|{}\r\n\t=]+/g, ' ');
    s = s.replace(/\s+/g, ' ').replace(/-{2,}/g, '-').trim();
    if (s.length > 80) s = s.slice(0, 80);
    s = s.replace(/^[.\-\s]+|[.\-\s]+$/g, '');
    return s;
  }

  function parseSTDateMs(val) {
    if (val === null || val === undefined || val === '') return 0;
    if (typeof val === 'number') {
      if (!Number.isFinite(val) || val <= 0) return 0;
      return val > 1e12 ? val : val * 1000;
    }
    const raw = String(val).trim();
    if (!raw) return 0;

    if (/^\d{10,13}$/.test(raw)) {
      const n = Number(raw);
      return n > 1e12 ? n : n * 1000;
    }

    const stAtMatch = raw.match(/^(\d{4})-(\d{1,2})-(\d{1,2})\s*@\s*(\d{1,2})h\s*(\d{1,2})m\s*(\d{1,2})s/i);
    if (stAtMatch) {
      const d = new Date(
        Number(stAtMatch[1]),
        Number(stAtMatch[2]) - 1,
        Number(stAtMatch[3]),
        Number(stAtMatch[4]),
        Number(stAtMatch[5]),
        Number(stAtMatch[6])
      );
      if (!Number.isNaN(d.getTime())) return d.getTime();
    }

    const spacedAmPm = raw.replace(/(\d)(am|pm)\b/gi, '$1 $2');
    const parsed = Date.parse(spacedAmPm);
    if (!Number.isNaN(parsed)) return parsed;

    const direct = Date.parse(raw);
    if (!Number.isNaN(direct)) return direct;

    return 0;
  }

  function formatTimeShort(val) {
    if (!val) return '';
    const ms = parseSTDateMs(val);
    if (ms > 0) {
      const d = new Date(ms);
      const now = new Date();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const mi = String(d.getMinutes()).padStart(2, '0');
      if (d.getFullYear() === now.getFullYear()) return `${mm}-${dd} ${hh}:${mi}`;
      return `${d.getFullYear()}-${mm}-${dd}`;
    }
    const s = String(val).trim();
    const m = s.match(/(\d{4})[-/](\d{1,2})[-/](\d{1,2})/);
    if (m) return `${m[2].padStart(2, '0')}-${m[3].padStart(2, '0')}`;
    return s.slice(0, 16);
  }

  function formatBytes(bytes) {
    const n = Number(bytes);
    if (!Number.isFinite(n) || n <= 0) return '';
    if (n < 1024) return `${n}B`;
    if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)}KB`;
    return `${(n / (1024 * 1024)).toFixed(2)}MB`;
  }

  function clampNum(v, min, max, fallback) {
    const n = Number(v);
    if (!Number.isFinite(n)) return fallback;
    return Math.min(max, Math.max(min, n));
  }

  function readSharedJson(key, fallback) {
    try {
      const raw = WIN.localStorage ? WIN.localStorage.getItem(key) : null;
      if (!raw) return typeof fallback === 'function' ? fallback() : fallback;
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : (typeof fallback === 'function' ? fallback() : fallback);
    } catch {
      return typeof fallback === 'function' ? fallback() : fallback;
    }
  }

  function writeSharedJson(key, value) {
    try {
      if (WIN.localStorage) {
        WIN.localStorage.setItem(key, JSON.stringify(value));
      }
    } catch (e) {
      console.warn('[nnch] writeSharedJson failed:', key, e);
    }
  }

  function broadcastSuiteSync(section) {
    try {
      const evt = new HOST_CUSTOM_EVENT(SHARED_SUITE_EVENT, {
        detail: { source: SUITE_PLUGIN_ID, section: section || 'all', ts: Date.now() }
      });
      WIN.dispatchEvent(evt);
    } catch {
      // ignore
    }
  }

  function normalizeStore(raw) {
    const base = DEFAULT_STORE();
    if (!raw || typeof raw !== 'object') return base;
    if (Array.isArray(raw.tagLibrary) && raw.tagLibrary.length > 0) {
      const seen = new Set();
      base.tagLibrary = raw.tagLibrary
        .filter(t => t && typeof t === 'object' && String(t.name || '').trim())
        .map((t, idx) => {
          const name = String(t.name).trim().slice(0, 24);
          const color = TAG_PALETTE.some(p => p.id === t.color) ? t.color : 'blue';
          const id = String(t.id || `tag_${idx}_${Date.now()}`);
          return { id, name, color };
        })
        .filter(t => {
          const k = t.name.toLowerCase();
          if (seen.has(k)) return false;
          seen.add(k);
          return true;
        });
    }
    if (raw.chatMeta && typeof raw.chatMeta === 'object') {
      base.chatMeta = {};
      for (const [ck, cmap] of Object.entries(raw.chatMeta)) {
        if (!cmap || typeof cmap !== 'object') continue;
        base.chatMeta[ck] = {};
        for (const [cid, entry] of Object.entries(cmap)) {
          if (!entry || typeof entry !== 'object') continue;
          const normCid = stripJsonlExt(cid);
          if (!normCid) continue;
          const tags = Array.isArray(entry.tags)
            ? Array.from(new Set(entry.tags.map(x => String(x || '').trim()).filter(Boolean)))
            : [];
          const note = String(entry.note || '').trim().slice(0, 500);
          const pinned = Boolean(entry.pinned);
          if (tags.length === 0 && !note && !pinned) continue;
          base.chatMeta[ck][normCid] = {
            tags,
            note,
            pinned,
            updatedAt: Number(entry.updatedAt) || Date.now()
          };
        }
        if (Object.keys(base.chatMeta[ck]).length === 0) delete base.chatMeta[ck];
      }
    }
    if (raw.chatProfiles && typeof raw.chatProfiles === 'object') {
      base.chatProfiles = {};
      for (const [ck, pmap] of Object.entries(raw.chatProfiles)) {
        if (!pmap || typeof pmap !== 'object') continue;
        base.chatProfiles[ck] = {};
        for (const [cid, prof] of Object.entries(pmap)) {
          if (!prof || typeof prof !== 'object') continue;
          const normCid = stripJsonlExt(cid);
          if (!normCid) continue;
          base.chatProfiles[ck][normCid] = {
            name: String(prof.name || '未命名配置').slice(0, 60),
            savedAt: Number(prof.savedAt) || Date.now(),
            presetSnap: prof.presetSnap || null,
            wbSnap: prof.wbSnap || null
          };
        }
        if (Object.keys(base.chatProfiles[ck]).length === 0) delete base.chatProfiles[ck];
      }
    }
    if (raw.settings && typeof raw.settings === 'object') {
      const rm = raw.settings.restoreMode;
      base.settings.restoreMode = ['banner', 'auto', 'off'].includes(rm) ? rm : 'banner';
      base.settings.showStandaloneFab = Boolean(raw.settings.showStandaloneFab);
      base.settings.hideStandaloneFab = Boolean(raw.settings.hideStandaloneFab);
      base.settings.exportSkipSystem = raw.settings.exportSkipSystem !== false;
      base.settings.exportStripThink = raw.settings.exportStripThink !== false;
      base.settings.exportWithFloor = raw.settings.exportWithFloor !== false;
      base.settings.fontId = typeof raw.settings.fontId === 'string' ? raw.settings.fontId.trim() : '';
      base.settings.syncSharedFont = Boolean(raw.settings.syncSharedFont);
      if (Array.isArray(raw.settings.protectedStoragePrefixes)) {
        base.settings.protectedStoragePrefixes = Array.from(
          new Set(raw.settings.protectedStoragePrefixes.map(x => String(x || '').trim()).filter(Boolean))
        );
      }
      if (Array.isArray(raw.settings.customJunkPrefixes)) {
        base.settings.customJunkPrefixes = Array.from(
          new Set(raw.settings.customJunkPrefixes.map(x => String(x || '').trim()).filter(Boolean))
        );
      }
    }
    return base;
  }

  function loadStore() {
    const raw = readSharedJson(STORAGE_KEY, null);
    return normalizeStore(raw);
  }

  function saveStore() {
    store.version = VERSION;
    writeSharedJson(STORAGE_KEY, store);
  }

  function loadSharedAppearance() {
    const raw = readSharedJson(SHARED_APPEARANCE_KEY, DEFAULT_APPEARANCE);
    const validThemes = ['glass-dark', 'glass-ice', 'glass-ios26', 'dark', 'light'];
    const theme = validThemes.includes(raw.theme) ? raw.theme : 'glass-dark';
    const rawOp = raw.glassOpacity !== undefined ? raw.glassOpacity : raw.opacity;
    let glassOpacity = Number(rawOp);
    if (!Number.isFinite(glassOpacity)) glassOpacity = 0.72;
    if (glassOpacity > 1) glassOpacity = glassOpacity / 100;
    glassOpacity = clampNum(glassOpacity, 0.15, 0.90, 0.72);
    const glassBlur = clampNum(raw.glassBlur !== undefined ? raw.glassBlur : raw.blur, 0, 40, 18);
    return { theme, glassOpacity, glassBlur };
  }

  function saveSharedAppearance() {
    const existing = readSharedJson(SHARED_APPEARANCE_KEY, {});
    const next = {
      ...existing,
      theme: appearance.theme,
      glassOpacity: appearance.glassOpacity,
      glassBlur: appearance.glassBlur
    };
    writeSharedJson(SHARED_APPEARANCE_KEY, next);
    applyAppearanceVars();
    broadcastSuiteSync('appearance');
  }

  function normalizeSuiteTargetId(rawId) {
    const id = rawId === 'nnpreset' ? 'nnpr' : String(rawId || '');
    return SUITE_PLUGIN_IDS.includes(id) ? id : 'nnch';
  }

  function loadSharedUfo() {
    const raw = readSharedJson(SHARED_UFO_KEY, DEFAULT_UFO);
    return {
      enabled: Boolean(raw.enabled),
      hideSingleFabs: raw.hideSingleFabs !== false,
      fabStyle: raw.fabStyle === 'strip' ? 'strip' : 'ufo',
      clickMode: ['menu', 'mini', 'quick'].includes(raw.clickMode) ? raw.clickMode : 'menu',
      side: raw.side === 'left' ? 'left' : 'right',
      top: typeof raw.top === 'number' ? raw.top : null,
      x: typeof raw.x === 'number' ? raw.x : null,
      y: typeof raw.y === 'number' ? raw.y : null,
      quickTarget: normalizeSuiteTargetId(raw.quickTarget)
    };
  }

  function saveSharedUfo() {
    const existing = readSharedJson(SHARED_UFO_KEY, {});
    writeSharedJson(SHARED_UFO_KEY, {
      ...existing,
      enabled: ufoConfig.enabled,
      hideSingleFabs: ufoConfig.hideSingleFabs,
      fabStyle: ufoConfig.fabStyle,
      clickMode: ufoConfig.clickMode,
      side: ufoConfig.side,
      top: ufoConfig.top,
      x: ufoConfig.x,
      y: ufoConfig.y,
      quickTarget: ufoConfig.quickTarget
    });
    broadcastSuiteSync('ufo');
  }

  function getSTContext() {
    try {
      const st = WIN.SillyTavern || SELF_WIN.SillyTavern;
      if (st && typeof st.getContext === 'function') {
        return st.getContext();
      }
    } catch {
      // ignore
    }
    return null;
  }

  function getRequestHeaders() {
    const ctx = getSTContext();
    if (ctx && typeof ctx.getRequestHeaders === 'function') {
      try {
        return ctx.getRequestHeaders();
      } catch {
        // ignore
      }
    }
    return { 'Content-Type': 'application/json' };
  }

  function getCurrentTargetInfo() {
    const ctx = getSTContext();
    if (!ctx) return null;
    const groupId = ctx.groupId;
    if (groupId && Array.isArray(ctx.groups)) {
      const grp = ctx.groups.find(g => String(g.id) === String(groupId));
      if (grp) {
        return {
          isGroup: true,
          charKey: `group:${grp.id}`,
          groupId: String(grp.id),
          name: grp.name || '未命名群聊',
          avatar: grp.avatar_url || '',
          currentChatId: stripJsonlExt(grp.chat_id || ctx.chatId || ''),
          groupObj: grp
        };
      }
    }
    const charId = ctx.characterId;
    if (charId !== undefined && charId !== null && Array.isArray(ctx.characters)) {
      const ch = ctx.characters[Number(charId)];
      if (ch) {
        return {
          isGroup: false,
          charKey: `char:${ch.avatar}`,
          charIndex: Number(charId),
          name: ch.name || '未命名角色',
          avatar: ch.avatar || '',
          currentChatId: stripJsonlExt(ch.chat || ctx.chatId || ''),
          charObj: ch
        };
      }
    }
    return null;
  }

  function getAllTargetsList() {
    const ctx = getSTContext();
    if (!ctx) return [];
    const list = [];
    if (Array.isArray(ctx.characters)) {
      ctx.characters.forEach((ch, idx) => {
        if (!ch || !ch.avatar) return;
        list.push({
          isGroup: false,
          charKey: `char:${ch.avatar}`,
          charIndex: idx,
          name: ch.name || '未命名角色',
          avatar: ch.avatar,
          currentChatId: stripJsonlExt(ch.chat || ''),
          dateLastChat: parseSTDateMs(ch.date_last_chat),
          charObj: ch
        });
      });
    }
    if (Array.isArray(ctx.groups)) {
      ctx.groups.forEach(grp => {
        if (!grp || !grp.id) return;
        list.push({
          isGroup: true,
          charKey: `group:${grp.id}`,
          groupId: String(grp.id),
          name: grp.name || '未命名群聊',
          avatar: grp.avatar_url || '',
          currentChatId: stripJsonlExt(grp.chat_id || ''),
          dateLastChat: parseSTDateMs(grp.date_last_chat),
          groupObj: grp
        });
      });
    }
    list.sort((a, b) => (b.dateLastChat || 0) - (a.dateLastChat || 0));
    return list;
  }

  function cleanMessageText(rawText, options) {
    const opts = options || {};
    const stripThink = opts.stripThink !== false;
    let s = String(rawText || '');
    if (!s) return '';

    if (stripThink) {
      s = s.replace(/<think\b[^>]*>[\s\S]*?<\/think>/gi, '');
      s = s.replace(/<thinking\b[^>]*>[\s\S]*?<\/thinking>/gi, '');
      s = s.replace(/<thought\b[^>]*>[\s\S]*?<\/thought>/gi, '');
      s = s.replace(/<details\b[^>]*>[\s\S]*?<\/details>/gi, '');
    }

    if (typeof WIN.DOMParser === 'function') {
      try {
        const parser = new WIN.DOMParser();
        const doc = parser.parseFromString(s, 'text/html');
        if (doc && doc.body) {
          const removeSelectors = stripThink
            ? 'script, style, think, thinking, thought, details, summary, svg, canvas, iframe, object, embed'
            : 'script, style, svg, canvas, iframe, object, embed';
          const nodes = doc.body.querySelectorAll(removeSelectors);
          nodes.forEach(n => n.remove());
          doc.body.querySelectorAll('br').forEach(br => br.replaceWith('\n'));
          doc.body.querySelectorAll('p, div, li, blockquote, h1, h2, h3, h4, h5, h6, tr').forEach(el => {
            el.append('\n');
          });
          s = doc.body.textContent || '';
        }
      } catch {
        s = s.replace(/<[^>]+>/g, '');
      }
    } else {
      s = s.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '');
      s = s.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '');
      s = s.replace(/<[^>]+>/g, '');
    }

    s = s
      .replace(/\r\n/g, '\n')
      .replace(/\r/g, '\n')
      .replace(/[ \t]+\n/g, '\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    return s;
  }

  function getChatMeta(charKey, chatId) {
    const cid = stripJsonlExt(chatId);
    const rec = store.chatMeta[charKey]?.[cid];
    if (!rec) return { tags: [], note: '', pinned: false, updatedAt: 0 };
    return {
      tags: Array.isArray(rec.tags) ? rec.tags : [],
      note: String(rec.note || ''),
      pinned: Boolean(rec.pinned),
      updatedAt: Number(rec.updatedAt) || 0
    };
  }

  function setChatMeta(charKey, chatId, nextMeta) {
    const cid = stripJsonlExt(chatId);
    if (!charKey || !cid) return;
    if (!store.chatMeta[charKey]) store.chatMeta[charKey] = {};
    const prev = store.chatMeta[charKey][cid];
    const tags = Array.isArray(nextMeta.tags)
      ? Array.from(new Set(nextMeta.tags.map(x => String(x || '').trim()).filter(Boolean)))
      : [];
    const note = String(nextMeta.note || '').trim().slice(0, 500);
    const pinned = nextMeta.pinned !== undefined ? Boolean(nextMeta.pinned) : Boolean(prev?.pinned);
    if (tags.length === 0 && !note && !pinned) {
      delete store.chatMeta[charKey][cid];
      if (Object.keys(store.chatMeta[charKey]).length === 0) delete store.chatMeta[charKey];
    } else {
      store.chatMeta[charKey][cid] = { tags, note, pinned, updatedAt: Date.now() };
    }
    saveStore();
  }

  function toggleChatPin(charKey, chatId) {
    const meta = getChatMeta(charKey, chatId);
    const nextPinned = !meta.pinned;
    setChatMeta(charKey, chatId, { tags: meta.tags, note: meta.note, pinned: nextPinned });
    return nextPinned;
  }

  function sortChatItemsForDisplay(charKey, items) {
    if (!Array.isArray(items) || items.length <= 1) return Array.isArray(items) ? items.slice() : [];
    return items.slice().sort((a, b) => {
      const aPinned = getChatMeta(charKey, a.chatId).pinned ? 1 : 0;
      const bPinned = getChatMeta(charKey, b.chatId).pinned ? 1 : 0;
      return bPinned - aPinned;
    });
  }

  function getChatProfile(charKey, chatId) {
    const cid = stripJsonlExt(chatId);
    return store.chatProfiles[charKey]?.[cid] || null;
  }

  function setChatProfile(charKey, chatId, profile) {
    const cid = stripJsonlExt(chatId);
    if (!charKey || !cid) return;
    if (!profile) {
      if (store.chatProfiles[charKey]) {
        delete store.chatProfiles[charKey][cid];
        if (Object.keys(store.chatProfiles[charKey]).length === 0) delete store.chatProfiles[charKey];
      }
    } else {
      if (!store.chatProfiles[charKey]) store.chatProfiles[charKey] = {};
      store.chatProfiles[charKey][cid] = profile;
    }
    saveStore();
  }

  function migrateChatRecords(charKey, oldChatId, newChatId) {
    const oldId = stripJsonlExt(oldChatId);
    const newId = stripJsonlExt(newChatId);
    if (!charKey || !oldId || !newId || oldId === newId) return;
    if (store.chatMeta[charKey]?.[oldId]) {
      store.chatMeta[charKey][newId] = {
        ...store.chatMeta[charKey][oldId],
        updatedAt: Date.now()
      };
      delete store.chatMeta[charKey][oldId];
    }
    if (store.chatProfiles[charKey]?.[oldId]) {
      store.chatProfiles[charKey][newId] = {
        ...store.chatProfiles[charKey][oldId]
      };
      delete store.chatProfiles[charKey][oldId];
    }
    const oldSelKey = `${charKey}|||${oldId}`;
    const newSelKey = `${charKey}|||${newId}`;
    if (state.selectedChats.has(oldSelKey)) {
      state.selectedChats.delete(oldSelKey);
      state.selectedChats.add(newSelKey);
    }
    saveStore();
  }

  function getTagColorObj(tagName) {
    const found = store.tagLibrary.find(t => t.name === tagName);
    const colorId = found ? found.color : 'gray';
    return TAG_PALETTE.find(p => p.id === colorId) || TAG_PALETTE[TAG_PALETTE.length - 1];
  }

  function isLightTheme() {
    return appearance.theme === 'light' || appearance.theme === 'glass-ice' || appearance.theme === 'glass-ios26';
  }

  function renderTagPillHtml(tagName, extraAttrs) {
    const pal = getTagColorObj(tagName);
    const fg = isLightTheme() ? pal.fgLight : pal.fg;
    return `<span class="nnch-tag-pill" style="background:${pal.bg};border-color:${pal.bd};color:${fg};"${extraAttrs ? ' ' + extraAttrs : ''}>${escapeHtml(tagName)}</span>`;
  }

  async function fetchChatsForTarget(target, forceRefresh) {
    if (!target) return [];
    if (!forceRefresh && state.charChatsCache.has(target.charKey)) {
      return state.charChatsCache.get(target.charKey);
    }
    if (state.loadingChars.has(target.charKey)) {
      return state.charChatsCache.get(target.charKey) || [];
    }

    state.loadingChars.add(target.charKey);
    try {
      let items = [];
      if (target.isGroup) {
        const grp = target.groupObj;
        const chatIds = Array.isArray(grp?.chats) ? grp.chats : [];
        items = chatIds.map(id => {
          const cid = stripJsonlExt(id);
          return {
            chatId: cid,
            fileName: `${cid}.jsonl`,
            lastMes: stripJsonlExt(id) === stripJsonlExt(grp.chat_id) ? (grp.date_last_chat || '') : '',
            chatItems: null,
            fileSize: 0,
            previewMes: ''
          };
        });
      } else {
        const resp = await HOST_FETCH('/api/characters/chats', {
          method: 'POST',
          headers: getRequestHeaders(),
          body: JSON.stringify({ avatar_url: target.avatar })
        });
        if (resp.ok) {
          const data = await resp.json();
          const arr = Array.isArray(data) ? data : (data && typeof data === 'object' ? Object.values(data) : []);
          items = arr
            .filter(x => x && (x.file_name || x.file_id))
            .map(x => {
              const cid = stripJsonlExt(x.file_name || x.file_id);
              return {
                chatId: cid,
                fileName: x.file_name || `${cid}.jsonl`,
                lastMes: x.last_mes || '',
                chatItems: x.chat_items !== undefined ? Number(x.chat_items) : null,
                fileSize: Number(x.file_size) || 0,
                previewMes: String(x.mes || '')
              };
            });
        }
      }

      if (target.currentChatId && !items.some(i => i.chatId === target.currentChatId)) {
        const ctx = getSTContext();
        const isCurrentActive = getCurrentTargetInfo()?.charKey === target.charKey;
        const activeChat = isCurrentActive && Array.isArray(ctx?.chat) ? ctx.chat : null;
        items.unshift({
          chatId: target.currentChatId,
          fileName: `${target.currentChatId}.jsonl`,
          lastMes: activeChat && activeChat.length ? (activeChat[activeChat.length - 1]?.send_date || '') : '',
          chatItems: activeChat ? activeChat.length : null,
          fileSize: 0,
          previewMes: activeChat && activeChat.length ? (activeChat[activeChat.length - 1]?.mes || '') : ''
        });
      }

      const activeId = target.currentChatId;
      items.sort((a, b) => {
        if (a.chatId === activeId && b.chatId !== activeId) return -1;
        if (b.chatId === activeId && a.chatId !== activeId) return 1;
        const ta = parseSTDateMs(a.lastMes);
        const tb = parseSTDateMs(b.lastMes);
        return tb - ta;
      });

      state.charChatsCache.set(target.charKey, items);
      return items;
    } catch (e) {
      console.warn('[nnch] fetchChatsForTarget error:', e);
      return state.charChatsCache.get(target.charKey) || [];
    } finally {
      state.loadingChars.delete(target.charKey);
    }
  }

  function isChatHeaderObject(obj) {
    if (!obj || typeof obj !== 'object' || obj.mes !== undefined) return false;
    return (
      obj.chat_metadata !== undefined ||
      obj.user_name !== undefined ||
      obj.character_name !== undefined ||
      obj.create_date !== undefined
    );
  }

  function splitChatHeaderAndMessages(rawData) {
    if (!Array.isArray(rawData)) return { header: null, messages: [] };
    if (rawData.length > 0 && isChatHeaderObject(rawData[0])) {
      return { header: rawData[0], messages: rawData.slice(1) };
    }
    return { header: null, messages: rawData };
  }

  async function fetchFullChatData(target, chatId) {
    const cid = stripJsonlExt(chatId);
    const ctx = getSTContext();
    const cur = getCurrentTargetInfo();
    if (cur && cur.charKey === target.charKey && cur.currentChatId === cid && Array.isArray(ctx?.chat)) {
      const { header, messages } = splitChatHeaderAndMessages(ctx.chat);
      return { header, messages: messages.map(m => ({ ...m })) };
    }

    if (target.isGroup) {
      const resp = await HOST_FETCH('/api/chats/group/get', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({ id: cid })
      });
      if (!resp.ok) throw new Error(`读取群聊存档失败 (${resp.status})`);
      const data = await resp.json();
      return splitChatHeaderAndMessages(data);
    }

    const resp = await HOST_FETCH('/api/chats/get', {
      method: 'POST',
      headers: getRequestHeaders(),
      body: JSON.stringify({
        ch_name: target.name,
        file_name: cid,
        avatar_url: target.avatar
      })
    });
    if (!resp.ok) throw new Error(`读取聊天存档失败 (${resp.status})`);
    const data = await resp.json();
    return splitChatHeaderAndMessages(data);
  }

  async function fetchFullChatMessages(target, chatId) {
    const { messages } = await fetchFullChatData(target, chatId);
    return messages;
  }

  async function openTargetChat(target, chatId) {
    if (state.busy) return;
    const cid = stripJsonlExt(chatId);
    const ctx = getSTContext();
    if (!ctx) {
      showToast('未检测到 SillyTavern 上下文', 'err');
      return;
    }
    const cur = getCurrentTargetInfo();
    if (cur && cur.charKey === target.charKey && cur.currentChatId === cid) {
      showToast(`当前已经在「${cid}」中啦`, 'ok');
      return;
    }

    state.busy = true;
    try {
      if (target.isGroup) {
        const fn = ctx.openGroupChat || WIN.openGroupChat;
        if (typeof fn !== 'function') {
          showToast('当前酒馆版本未暴露群聊切换接口，请在原生列表中切换', 'warn');
          return;
        }
        await fn(target.groupId, cid);
      } else {
        if (!cur || cur.charKey !== target.charKey) {
          const selFn = ctx.selectCharacterById || WIN.selectCharacterById;
          if (typeof selFn !== 'function' || typeof target.charIndex !== 'number') {
            showToast('当前酒馆版本不支持跨角色直切，请先手动切换到该角色再打开存档', 'warn');
            return;
          }
          await selFn(target.charIndex);
          const afterChar = getCurrentTargetInfo();
          if (!afterChar || afterChar.charKey !== target.charKey) {
            showToast('角色切换未生效，已中止切换以免误开存档', 'warn');
            return;
          }
        }
        const openFn = ctx.openCharacterChat || WIN.openCharacterChat;
        if (typeof openFn !== 'function') {
          showToast('当前酒馆版本未暴露切存档接口，请在原生聊天记录中打开', 'warn');
          return;
        }
        await openFn(cid);
      }
      showToast(`已切换到「${cid}」`, 'ok');
      state.charChatsCache.delete(target.charKey);
      setTimeout(() => {
        if (!state.destroyed && state.isOpen) refresh();
      }, 350);
    } catch (e) {
      console.warn('[nnch] openTargetChat failed:', e);
      showToast(`切换失败：${e?.message || '请稍后重试'}`, 'err');
    } finally {
      state.busy = false;
    }
  }

  async function renameTargetChat(target, oldChatId, rawNewName) {
    if (state.busy) return { ok: false, reason: '正在执行其他操作，请稍候' };
    const oldId = stripJsonlExt(oldChatId);
    const safeName = sanitizeChatFileName(rawNewName);
    if (!safeName) return { ok: false, reason: '新存档名不能为空（已过滤非法字符）' };
    if (safeName === oldId) return { ok: false, reason: '名称未变化' };

    state.busy = true;
    try {
      const existingList = await fetchChatsForTarget(target, true);
      if (existingList.some(c => c.chatId.toLowerCase() === safeName.toLowerCase() && c.chatId !== oldId)) {
        return { ok: false, reason: `已存在同名存档「${safeName}」` };
      }

      const cur = getCurrentTargetInfo();
      const isActive = Boolean(cur && cur.charKey === target.charKey && cur.currentChatId === oldId);

      if (isActive) {
        const ctx = getSTContext();
        const cmd = `/renamechat ${safeName}`;
        let ran = false;
        if (ctx && typeof ctx.executeSlashCommandsWithOptions === 'function') {
          await ctx.executeSlashCommandsWithOptions(cmd);
          ran = true;
        } else if ((WIN.TavernHelper || SELF_WIN.TavernHelper) && typeof (WIN.TavernHelper || SELF_WIN.TavernHelper).triggerSlash === 'function') {
          await (WIN.TavernHelper || SELF_WIN.TavernHelper).triggerSlash(cmd);
          ran = true;
        }
        if (!ran) {
          return {
            ok: false,
            fallbackCopy: safeName,
            reason: '未找到 /renamechat 执行接口，可复制新文件名后去酒馆原生铅笔粘贴'
          };
        }

        await new Promise(r => setTimeout(r, 260));
        const after = getCurrentTargetInfo();
        const actualNewId = stripJsonlExt(after?.currentChatId || '');
        if (!actualNewId || actualNewId === oldId) {
          return {
            ok: false,
            fallbackCopy: safeName,
            reason: '未确认到酒馆完成改名（标签未迁移），可重试或复制新文件名去原生铅笔粘贴'
          };
        }

        migrateChatRecords(target.charKey, oldId, actualNewId);
        state.charChatsCache.delete(target.charKey);
        return { ok: true, newName: actualNewId, isActive: true };
      }

      const resp = await HOST_FETCH('/api/chats/rename', {
        method: 'POST',
        headers: getRequestHeaders(),
        body: JSON.stringify({
          is_group: Boolean(target.isGroup),
          avatar_url: target.avatar || '',
          original_file: `${oldId}.jsonl`,
          renamed_file: `${safeName}.jsonl`
        })
      });
      if (!resp.ok) {
        let errMsg = `接口返回 ${resp.status}`;
        try {
          const txt = await resp.text();
          if (txt) errMsg = txt.slice(0, 100);
        } catch {
          // ignore
        }
        return {
          ok: false,
          fallbackCopy: safeName,
          reason: `后台改名未成功（${errMsg}）。请先点「↗ 打开」进入该聊天后再改名，或复制新文件名去原生铅笔粘贴`
        };
      }

      if (target.isGroup && Array.isArray(target.groupObj?.chats)) {
        target.groupObj.chats = target.groupObj.chats.map(x => (stripJsonlExt(x) === oldId ? safeName : x));
      }

      migrateChatRecords(target.charKey, oldId, safeName);
      state.charChatsCache.delete(target.charKey);
      return { ok: true, newName: safeName, isActive: false };
    } catch (e) {
      return {
        ok: false,
        fallbackCopy: safeName,
        reason: `改名异常（${e?.message || '网络错误'}）。请先点「↗ 打开」进入该聊天后再改名，或复制新文件名`
      };
    } finally {
      state.busy = false;
    }
  }

  function summarizePresetSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return null;
    const presetName = snap.presetName || snap.name || snap.activePreset || snap.preset || '当前预设';
    let entries = [];
    if (Array.isArray(snap.enabledNames) && snap.enabledNames.length > 0) {
      entries = snap.enabledNames.map(String);
    } else if (Array.isArray(snap.enabledEntries) && snap.enabledEntries.length > 0) {
      entries = snap.enabledEntries.map(x => (typeof x === 'string' ? x : (x.name || x.title || x.identifier || '未命名条目')));
    } else if (Array.isArray(snap.enabledPrompts) && snap.enabledPrompts.length > 0) {
      entries = snap.enabledPrompts.map(x => (typeof x === 'string' ? x : (x.name || x.title || x.identifier || '未命名条目')));
    } else if (Array.isArray(snap.prompts) && snap.prompts.length > 0) {
      entries = snap.prompts
        .filter(x => x && (x.enabled === true || x.enabled === undefined))
        .map(x => x.name || x.title || x.identifier || '未命名条目');
    } else if (Array.isArray(snap.enabledIds)) {
      entries = snap.enabledIds.map(String);
    }
    const total = Number.isFinite(Number(snap.total)) ? Number(snap.total) : null;
    return { presetName: String(presetName), entries, count: entries.length, total };
  }

  function summarizeWbSnapshot(snap) {
    if (!snap || typeof snap !== 'object') return null;
    const globalBooks = Array.isArray(snap.globalBooks)
      ? snap.globalBooks.map(String)
      : (Array.isArray(snap.selectedWorldInfo) ? snap.selectedWorldInfo.map(String) : []);
    const booksDetail = [];
    const rawBooks = snap.books || snap.worldbooks || snap.activeBooks || null;

    const extractEntryNames = bVal => {
      if (!bVal) return [];
      if (Array.isArray(bVal.enabledNames) && bVal.enabledNames.length > 0) {
        return bVal.enabledNames.map(String);
      }
      if (Array.isArray(bVal.enabledEntries) && bVal.enabledEntries.length > 0) {
        return bVal.enabledEntries
          .filter(e => typeof e === 'string' || (e && e.disable !== true && e.enabled !== false))
          .map(e => (typeof e === 'string' ? e : (e.comment || e.title || e.name || `条目#${e.uid ?? ''}`)));
      }
      if (Array.isArray(bVal.entries) && bVal.entries.length > 0) {
        return bVal.entries
          .filter(e => typeof e === 'string' || (e && e.disable !== true && e.enabled !== false))
          .map(e => (typeof e === 'string' ? e : (e.comment || e.title || e.name || `条目#${e.uid ?? ''}`)));
      }
      if (Array.isArray(bVal.enabledUids)) {
        return bVal.enabledUids.map(uid => `条目#${uid}`);
      }
      if (Array.isArray(bVal)) {
        return bVal
          .filter(e => typeof e === 'string' || (e && e.disable !== true && e.enabled !== false))
          .map(e => (typeof e === 'string' ? e : (e.comment || e.title || e.name || `条目#${e.uid ?? ''}`)));
      }
      return [];
    };

    if (Array.isArray(rawBooks)) {
      rawBooks.forEach(b => {
        if (!b) return;
        const bName = b.name || b.bookName || '未命名世界书';
        const names = extractEntryNames(b);
        const total = Number.isFinite(Number(b.total)) ? Number(b.total) : null;
        booksDetail.push({ name: String(bName), entries: names, count: names.length, total });
      });
    } else if (rawBooks && typeof rawBooks === 'object') {
      for (const [bName, bVal] of Object.entries(rawBooks)) {
        const names = extractEntryNames(bVal);
        const total = Number.isFinite(Number(bVal?.total)) ? Number(bVal.total) : null;
        booksDetail.push({ name: String(bName), entries: names, count: names.length, total });
      }
    }
    return { globalBooks, booksDetail };
  }

  async function captureCurrentSuiteProfile(includePreset, includeWb) {
    let presetSnap = null;
    let wbSnap = null;
    const notes = [];

    if (includePreset) {
      const pr = WIN.__NNPR_BRIDGE__;
      if (pr && typeof pr.captureChatStateSnapshot === 'function') {
        presetSnap = await pr.captureChatStateSnapshot();
      } else {
        notes.push('未检测到宁宁预设助手（nnpr）或版本未提供快照接口');
      }
    }

    if (includeWb) {
      const wb = WIN.__NNWB_BRIDGE__;
      if (wb && typeof wb.captureChatStateSnapshot === 'function') {
        wbSnap = await wb.captureChatStateSnapshot();
      } else {
        notes.push('未检测到宁宁世界书管家（nnwb）或版本未提供快照接口');
      }
    }

    return { presetSnap, wbSnap, notes };
  }

  async function applyChatProfileSnapshot(profile) {
    if (!profile) return { ok: false, msg: '没有可还原的配置' };
    if (state.restoreBusy) return { ok: false, msg: '正在还原配置，请稍候' };
    state.restoreBusy = true;
    const done = [];
    const notices = [];
    try {
      if (profile.presetSnap) {
        const pr = WIN.__NNPR_BRIDGE__;
        if (pr && typeof pr.applyChatStateSnapshot === 'function') {
          const prRes = await pr.applyChatStateSnapshot(profile.presetSnap);
          if (prRes && prRes.missingPreset) {
            const missName = typeof prRes.missingPreset === 'string'
              ? prRes.missingPreset
              : (prRes.presetName || profile.presetSnap?.presetName || '目标预设');
            notices.push(`预设「${missName}」不存在`);
          } else if (prRes && prRes.ok === false) {
            notices.push(prRes.reason || prRes.message || '预设还原未完成');
          } else {
            done.push('预设');
          }
        } else {
          notices.push('预设助手未安装或不支持快照还原');
        }
      }
      if (profile.wbSnap) {
        const wb = WIN.__NNWB_BRIDGE__;
        if (wb && typeof wb.applyChatStateSnapshot === 'function') {
          const wbRes = await wb.applyChatStateSnapshot(profile.wbSnap);
          if (wbRes && wbRes.ok === false) {
            notices.push(wbRes.reason || wbRes.message || '世界书还原未完成');
          } else if (
            wbRes &&
            wbRes.restoredGlobal === false &&
            Number(wbRes.restoredBooks || 0) === 0 &&
            (!Array.isArray(wbRes.skippedBooks) || wbRes.skippedBooks.length === 0)
          ) {
            notices.push('未还原到可用世界书');
          } else {
            done.push('世界书');
            if (wbRes && Array.isArray(wbRes.skippedBooks) && wbRes.skippedBooks.length > 0) {
              notices.push(`跳过缺失世界书：${wbRes.skippedBooks.join('、')}`);
            }
          }
        } else {
          notices.push('世界书管家未安装或不支持快照还原');
        }
      }
      if (done.length === 0) {
        return { ok: false, msg: notices.join('；') || '配置内容为空' };
      }
      const msg = `已一键还原：${done.join(' + ')}` + (notices.length ? `（注意：${notices.join('；')}）` : '');
      return { ok: true, msg };
    } catch (e) {
      return { ok: false, msg: `还原失败：${e?.message || '未知错误'}` };
    } finally {
      state.restoreBusy = false;
    }
  }

  function buildExportTxt(chatTitle, messages, opts) {
    const skipSystem = opts.skipSystem !== false;
    const stripThink = opts.stripThink !== false;
    const withFloor = opts.withFloor !== false;
    const lines = [`======== ${chatTitle} ========`, ''];
    messages.forEach((m, idx) => {
      if (!m || typeof m !== 'object') return;
      if (skipSystem && (m.is_system === true || m.extra?.type === 'system')) return;
      const speaker = m.name || (m.is_user ? '我' : '角色');
      const cleaned = cleanMessageText(m.mes || '', { stripThink });
      if (!cleaned) return;
      const header = withFloor ? `[#${idx + 1}] ${speaker}` : speaker;
      lines.push(header);
      lines.push(cleaned);
      lines.push('');
    });
    return lines.join('\n').trim() + '\n';
  }

  function buildExportJsonl(target, messages, existingHeader) {
    const headerObj = existingHeader || {
      user_name: 'You',
      character_name: target?.name || 'Character',
      create_date: new Date().toISOString()
    };
    const headerLine = JSON.stringify(headerObj);
    const bodyLines = messages.map(m => JSON.stringify(m));
    return [headerLine, ...bodyLines].join('\n') + '\n';
  }

  function triggerDownloadFile(filename, content, mime) {
    const blob = new HOST_BLOB([content], { type: mime || 'text/plain;charset=utf-8' });
    const url = HOST_URL.createObjectURL(blob);
    const a = DOC.createElement('a');
    a.href = url;
    a.download = filename;
    a.style.display = 'none';
    DOC.body.appendChild(a);
    a.click();
    setTimeout(() => {
      try {
        a.remove();
        HOST_URL.revokeObjectURL(url);
      } catch {
        // ignore
      }
    }, 1000);
  }

  async function copyTextToClipboard(text) {
    try {
      if (WIN.navigator?.clipboard?.writeText) {
        await WIN.navigator.clipboard.writeText(text);
        return true;
      }
    } catch {
      // fallback below
    }
    try {
      const ta = DOC.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      DOC.body.appendChild(ta);
      ta.select();
      const ok = DOC.execCommand('copy');
      ta.remove();
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function detectLegacyNnpsTagBook() {
    const raw = readSharedJson(LEGACY_NNPS_KEY, null);
    if (!raw || typeof raw !== 'object') return null;
    const tb = raw.chatTagBook;
    if (!tb || typeof tb !== 'object' || Object.keys(tb).length === 0) return null;
    return tb;
  }

  function importLegacyNnpsTagBook() {
    const tb = detectLegacyNnpsTagBook();
    if (!tb) return 0;
    let importedCount = 0;
    for (const [rawCharKey, chatsMap] of Object.entries(tb)) {
      if (!chatsMap || typeof chatsMap !== 'object') continue;
      const charKey = rawCharKey.startsWith('char:') || rawCharKey.startsWith('group:')
        ? rawCharKey
        : `char:${rawCharKey}`;
      if (!store.chatMeta[charKey]) store.chatMeta[charKey] = {};
      for (const [rawChatId, info] of Object.entries(chatsMap)) {
        if (!info || typeof info !== 'object') continue;
        const cid = stripJsonlExt(rawChatId);
        if (!cid) continue;
        const incomingTags = Array.isArray(info.tags)
          ? info.tags.map(x => String(x || '').trim()).filter(Boolean)
          : [];
        const rawTitle = String(info.title || '').trim();
        const rawNote = String(info.note || info.summary || '').trim();
        const combinedNote = rawTitle && rawNote
          ? `【${rawTitle}】${rawNote}`
          : (rawTitle || rawNote);
        const incomingNote = combinedNote.slice(0, 500);
        if (incomingTags.length === 0 && !incomingNote) continue;
        incomingTags.forEach(tName => {
          if (!store.tagLibrary.some(t => t.name.toLowerCase() === tName.toLowerCase())) {
            store.tagLibrary.push({ id: `tag_imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, name: tName, color: 'blue' });
          }
        });
        const existing = store.chatMeta[charKey][cid] || { tags: [], note: '', pinned: false, updatedAt: Date.now() };
        const mergedTags = Array.from(new Set([...(Array.isArray(existing.tags) ? existing.tags : []), ...incomingTags]));
        const mergedNote = existing.note || incomingNote;
        store.chatMeta[charKey][cid] = { tags: mergedTags, note: mergedNote, pinned: Boolean(existing.pinned), updatedAt: Date.now() };
        importedCount += 1;
      }
    }
    if (importedCount > 0) saveStore();
    return importedCount;
  }

  function stripSecretsDeep(val, keyName) {
    if (val === null || val === undefined) return val;
    if (typeof val === 'string') {
      if (keyName && /(?:api[_-]?key|secret|password|token|authorization|credential)/i.test(keyName)) {
        return '';
      }
      return val;
    }
    if (Array.isArray(val)) {
      return val.map(item => stripSecretsDeep(item, ''));
    }
    if (typeof val === 'object') {
      const out = {};
      for (const [k, v] of Object.entries(val)) {
        if (/^(?:apiKey|api_key|apiKeys|apis|apiProfiles|subApis|secret|password|token|authToken|authorization|bearer)$/i.test(k)) {
          continue;
        }
        out[k] = stripSecretsDeep(v, k);
      }
      return out;
    }
    return val;
  }

  function sanitizeSuiteKeyForBundle(key, rawVal) {
    let cloned = stripSecretsDeep(rawVal, '');
    if (key === 'nnbx_chatbox_store_v1' && cloned && typeof cloned === 'object') {
      delete cloned.messages;
      if (Array.isArray(cloned.sessions)) {
        cloned.sessions = cloned.sessions.map(s => {
          if (!s || typeof s !== 'object') return s;
          const copy = { ...s };
          delete copy.messages;
          return copy;
        });
      }
      if (Array.isArray(cloned.threads)) {
        cloned.threads = cloned.threads.map(t => {
          if (!t || typeof t !== 'object') return t;
          const copy = { ...t };
          delete copy.messages;
          return copy;
        });
      }
    }
    return cloned;
  }

  function buildSuiteBundleV2() {
    const data = {};
    for (const key of SUITE_BUNDLE_KEYS) {
      if (key === STORAGE_KEY) {
        data[key] = sanitizeSuiteKeyForBundle(key, store);
        continue;
      }
      const raw = readSharedJson(key, null);
      if (raw !== null && raw !== undefined) {
        data[key] = sanitizeSuiteKeyForBundle(key, raw);
      }
    }
    return {
      _app: 'ning-suite-bundle-v2',
      _version: 2,
      _exportedAt: new Date().toISOString(),
      _PRIVACY_WARNING: '0-Key 安全合体备份（6件套对齐）：本文件绝不包含任何 API Key 与摸鱼小窗聊天记录。',
      source: SUITE_PLUGIN_ID,
      version: VERSION,
      zeroKey: true,
      data
    };
  }

  function importBackupPayload(obj) {
    if (!obj || typeof obj !== 'object') throw new Error('无效的备份 JSON');
    const isSuiteBundle = obj._app === 'ning-suite-bundle-v2' || obj.format === 'ning-suite-bundle-v2';
    const payloadData = obj.data || obj.keys;
    if (isSuiteBundle && payloadData && typeof payloadData === 'object') {
      const restored = [];
      if (payloadData[STORAGE_KEY]) {
        const rawStore = typeof payloadData[STORAGE_KEY] === 'string'
          ? JSON.parse(payloadData[STORAGE_KEY])
          : payloadData[STORAGE_KEY];
        store = normalizeStore(rawStore);
        saveStore();
        restored.push('聊天管家数据');
      }
      if (payloadData[SHARED_SNIPPETS_KEY]) {
        const rawSnip = typeof payloadData[SHARED_SNIPPETS_KEY] === 'string'
          ? JSON.parse(payloadData[SHARED_SNIPPETS_KEY])
          : payloadData[SHARED_SNIPPETS_KEY];
        writeSharedJson(SHARED_SNIPPETS_KEY, rawSnip);
        restored.push('共享片段');
      }
      if (restored.length === 0) throw new Error('合体备份中未包含聊天管家数据');
      broadcastSuiteSync('all');
      return `已恢复：${restored.join(' + ')}`;
    }
    if (obj.tagLibrary || obj.chatMeta || obj.chatProfiles) {
      store = normalizeStore(obj);
      saveStore();
      return '已恢复宁宁聊天管家备份';
    }
    throw new Error('未识别的备份格式');
  }

  function openSharedFontDb() {
    if (!WIN.indexedDB) return Promise.resolve(null);
    return new Promise((resolve, reject) => {
      const req = WIN.indexedDB.open(SHARED_FONT_DB, 1);
      req.onupgradeneeded = e => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains(SHARED_FONT_STORE)) {
          db.createObjectStore(SHARED_FONT_STORE, { keyPath: 'id' });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function loadSharedFontsList(shouldApply = true) {
    if (!WIN.indexedDB) return;
    let db = null;
    try {
      db = await openSharedFontDb();
      if (!db || !db.objectStoreNames.contains(SHARED_FONT_STORE)) return;
      const items = [];
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE, 'readonly');
        const os = tx.objectStore(SHARED_FONT_STORE);
        const curReq = os.openCursor();
        curReq.onsuccess = e => {
          const cursor = e.target.result;
          if (cursor) {
            const val = cursor.value;
            const id = String((val && val.id) || cursor.key || '');
            const name = String((val && (val.name || val.fontName || val.id)) || cursor.key || '');
            const size = Number(val?.size || val?.buffer?.byteLength || 0);
            if (id && name) items.push({ id, name, size });
            cursor.continue();
          } else {
            resolve();
          }
        };
        curReq.onerror = () => reject(curReq.error);
      });
      state.availableFonts = items;
      if (shouldApply) await applyActiveSharedFont();
    } catch {
      // ignore font db errors
    } finally {
      try { db?.close(); } catch { /* ignore */ }
    }
  }

  async function applyActiveSharedFont() {
    const activeId = String(store.settings.fontId || '').trim();
    const matchedMeta = activeId ? state.availableFonts.find(f => f.id === activeId) : null;
    const activeName = matchedMeta ? matchedMeta.name : '';
    state.activeFontId = activeId;
    state.activeFontName = activeName;

    const oldStyle = DOC.getElementById(FONT_STYLE_ID);
    if (oldStyle) oldStyle.remove();
    state.fontObjectUrls.forEach(u => {
      try { HOST_URL.revokeObjectURL(u); } catch { /* ignore */ }
    });
    state.fontObjectUrls = [];

    if (!activeId || !WIN.indexedDB) {
      const root = DOC.getElementById(ROOT_ID);
      if (root) root.style.removeProperty('--nn-font-family');
      return;
    }

    let db = null;
    try {
      db = await openSharedFontDb();
      if (!db || !db.objectStoreNames.contains(SHARED_FONT_STORE)) return;
      let matched = null;
      await new Promise((resolve, reject) => {
        const tx = db.transaction(SHARED_FONT_STORE, 'readonly');
        const os = tx.objectStore(SHARED_FONT_STORE);
        const curReq = os.openCursor();
        curReq.onsuccess = e => {
          const cursor = e.target.result;
          if (!cursor) { resolve(); return; }
          const val = cursor.value;
          const fid = String((val && val.id) || cursor.key || '');
          const fname = String((val && (val.name || val.fontName || val.id)) || cursor.key || '');
          if (fid === activeId) {
            matched = val;
            resolve();
            return;
          }
          if (!matched && activeName && fname === activeName) {
            matched = val;
          }
          cursor.continue();
        };
        curReq.onerror = () => reject(curReq.error);
      });

      if (matched) {
        let srcUrl = '';
        const mime = matched.mime || 'font/woff2';
        const isBufLike = v => Boolean(
          v && (
            v instanceof ArrayBuffer ||
            (WIN.ArrayBuffer && v instanceof WIN.ArrayBuffer) ||
            ArrayBuffer.isView(v) ||
            (WIN.ArrayBuffer && WIN.ArrayBuffer.isView(v)) ||
            Object.prototype.toString.call(v) === '[object ArrayBuffer]'
          )
        );
        const isBlobLike = v => Boolean(
          v && (
            v instanceof HOST_BLOB ||
            (typeof Blob !== 'undefined' && v instanceof Blob) ||
            Object.prototype.toString.call(v) === '[object Blob]'
          )
        );
        if (isBufLike(matched.buffer)) {
          srcUrl = HOST_URL.createObjectURL(new HOST_BLOB([matched.buffer], { type: mime }));
          state.fontObjectUrls.push(srcUrl);
        } else if (isBlobLike(matched.blob)) {
          srcUrl = HOST_URL.createObjectURL(matched.blob);
          state.fontObjectUrls.push(srcUrl);
        } else if (isBufLike(matched.data)) {
          srcUrl = HOST_URL.createObjectURL(new HOST_BLOB([matched.data], { type: mime }));
          state.fontObjectUrls.push(srcUrl);
        } else if (typeof matched.dataUrl === 'string' && matched.dataUrl.startsWith('data:')) {
          srcUrl = matched.dataUrl;
        }
        if (srcUrl) {
          const safeFamily = 'NNCH_SharedFont_' + (++state.fontSeq);
          const st = DOC.createElement('style');
          st.id = FONT_STYLE_ID;
          st.textContent = `@font-face { font-family: "${safeFamily}"; src: url("${srcUrl}"); font-display: swap; }`;
          DOC.head.appendChild(st);
          const root = DOC.getElementById(ROOT_ID);
          if (root) root.style.setProperty('--nn-font-family', `"${safeFamily}", -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif`);
        }
      } else {
        const root = DOC.getElementById(ROOT_ID);
        if (root) root.style.removeProperty('--nn-font-family');
      }
    } catch {
      // ignore font errors
    } finally {
      try { db?.close(); } catch { /* ignore */ }
    }
  }

  function applyAppearanceVars() {
    const root = DOC.getElementById(ROOT_ID);
    if (!root) return;
    root.setAttribute('data-theme', appearance.theme);
    const op = clampNum(appearance.glassOpacity, 0.15, 0.90, 0.72);
    const blur = clampNum(appearance.glassBlur, 0, 40, 18);
    root.style.setProperty('--nn-glass-opacity', String(op));
    root.style.setProperty('--nn-blur', `${blur}px`);

    if (appearance.theme === 'glass-dark') {
      root.style.setProperty('--nn-bg', `rgba(18, 20, 28, ${op})`);
      root.style.setProperty('--nn-card-bg', `rgba(30, 34, 48, ${Math.min(0.92, op + 0.08)})`);
      root.style.setProperty('--nn-submodal-bg', `rgba(20, 23, 34, ${Math.max(0.88, op)})`);
      root.style.setProperty('--nn-submodal-blur', `${blur}px`);
      root.style.setProperty('--nn-fg', '#f1f5f9');
      root.style.setProperty('--nn-fg-muted', '#94a3b8');
      root.style.setProperty('--nn-border', 'rgba(255, 255, 255, 0.12)');
      root.style.setProperty('--nn-accent', '#818cf8');
      root.style.setProperty('--nn-accent-bg', 'rgba(129, 140, 248, 0.20)');
      root.style.setProperty('--nn-input-bg', 'rgba(15, 17, 25, 0.65)');
    } else if (appearance.theme === 'glass-ice') {
      root.style.setProperty('--nn-bg', `rgba(236, 244, 255, ${Math.max(0.68, op)})`);
      root.style.setProperty('--nn-card-bg', `rgba(255, 255, 255, ${Math.max(0.76, op)})`);
      root.style.setProperty('--nn-submodal-bg', 'rgba(244, 248, 255, 0.90)');
      root.style.setProperty('--nn-submodal-blur', `${blur}px`);
      root.style.setProperty('--nn-fg', '#1e293b');
      root.style.setProperty('--nn-fg-muted', '#64748b');
      root.style.setProperty('--nn-border', 'rgba(148, 163, 184, 0.32)');
      root.style.setProperty('--nn-accent', '#4f46e5');
      root.style.setProperty('--nn-accent-bg', 'rgba(79, 70, 229, 0.14)');
      root.style.setProperty('--nn-input-bg', 'rgba(255, 255, 255, 0.85)');
    } else if (appearance.theme === 'glass-ios26') {
      root.style.setProperty('--nn-bg', `rgba(246, 247, 251, ${Math.max(0.72, op)})`);
      root.style.setProperty('--nn-card-bg', `rgba(255, 255, 255, ${Math.max(0.80, op)})`);
      root.style.setProperty('--nn-submodal-bg', 'rgba(250, 251, 254, 0.90)');
      root.style.setProperty('--nn-submodal-blur', `${blur}px`);
      root.style.setProperty('--nn-fg', '#0f172a');
      root.style.setProperty('--nn-fg-muted', '#64748b');
      root.style.setProperty('--nn-border', 'rgba(15, 23, 42, 0.11)');
      root.style.setProperty('--nn-accent', '#2563eb');
      root.style.setProperty('--nn-accent-bg', 'rgba(37, 99, 235, 0.13)');
      root.style.setProperty('--nn-input-bg', 'rgba(255, 255, 255, 0.90)');
    } else if (appearance.theme === 'dark') {
      root.style.setProperty('--nn-bg', '#14161f');
      root.style.setProperty('--nn-card-bg', '#1e2230');
      root.style.setProperty('--nn-submodal-bg', '#181b26');
      root.style.setProperty('--nn-submodal-blur', '0px');
      root.style.setProperty('--nn-fg', '#f1f5f9');
      root.style.setProperty('--nn-fg-muted', '#94a3b8');
      root.style.setProperty('--nn-border', 'rgba(255, 255, 255, 0.10)');
      root.style.setProperty('--nn-accent', '#818cf8');
      root.style.setProperty('--nn-accent-bg', 'rgba(129, 140, 248, 0.20)');
      root.style.setProperty('--nn-input-bg', '#10121a');
    } else {
      root.style.setProperty('--nn-bg', '#f8fafc');
      root.style.setProperty('--nn-card-bg', '#ffffff');
      root.style.setProperty('--nn-submodal-bg', '#ffffff');
      root.style.setProperty('--nn-submodal-blur', '0px');
      root.style.setProperty('--nn-fg', '#0f172a');
      root.style.setProperty('--nn-fg-muted', '#64748b');
      root.style.setProperty('--nn-border', 'rgba(15, 23, 42, 0.12)');
      root.style.setProperty('--nn-accent', '#4f46e5');
      root.style.setProperty('--nn-accent-bg', 'rgba(79, 70, 229, 0.12)');
      root.style.setProperty('--nn-input-bg', '#f1f5f9');
    }
  }

  function injectStyles() {
    const old = DOC.getElementById(STYLE_ID);
    if (old) old.remove();
    const st = DOC.createElement('style');
    st.id = STYLE_ID;
    st.textContent = `
      #${ROOT_ID} {
        --nn-font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", "Helvetica Neue", sans-serif;
        --nn-bg: rgba(18, 20, 28, 0.78);
        --nn-card-bg: rgba(30, 34, 48, 0.85);
        --nn-submodal-bg: rgba(20, 23, 34, 0.90);
        --nn-submodal-blur: 18px;
        --nn-blur: 18px;
        --nn-fg: #f1f5f9;
        --nn-fg-muted: #94a3b8;
        --nn-border: rgba(255, 255, 255, 0.12);
        --nn-accent: #818cf8;
        --nn-accent-bg: rgba(129, 140, 248, 0.20);
        --nn-input-bg: rgba(15, 17, 25, 0.65);
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99980;
        display: none;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
        background: rgba(0, 0, 0, 0.45);
        font-family: var(--nn-font-family);
        color: var(--nn-fg);
        box-sizing: border-box !important;
      }
      #${ROOT_ID}.open { display: flex !important; }
      #${ROOT_ID} * { box-sizing: border-box; }
      .nnch-shell {
        width: 100%;
        max-width: 540px;
        height: calc(100% - 24px);
        max-height: calc(100% - 24px) !important;
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        display: flex;
        flex-direction: column;
        background: var(--nn-bg);
        backdrop-filter: blur(var(--nn-blur));
        -webkit-backdrop-filter: blur(var(--nn-blur));
        border: 1px solid var(--nn-border);
        border-radius: 18px;
        overflow: hidden;
        box-shadow: 0 -8px 36px rgba(0, 0, 0, 0.35);
      }
      @media (max-width: 767px) {
        #${ROOT_ID} {
          padding: 0 !important;
          align-items: stretch !important;
          overflow: hidden !important;
        }
        .nnch-shell {
          width: 100% !important;
          max-width: 100% !important;
          height: 100% !important;
          max-height: 100% !important;
          margin: 0 !important;
          border-radius: 0 !important;
          border: none !important;
        }
        .nnch-header {
          padding-top: max(10px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) !important;
        }
      }
      .nnch-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 10px 12px 9px;
        border-bottom: 1px solid var(--nn-border);
        gap: 6px;
        flex-shrink: 0;
      }
      .nnch-title-wrap { display: flex; align-items: center; gap: 6px; min-width: 0; flex: 1; overflow: hidden; }
      .nnch-title { font-size: 14.5px; font-weight: 700; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
      .nnch-ver {
        flex-shrink: 0;
        font-size: 11px;
        padding: 2px 7px;
        border-radius: 99px;
        border: 1px solid var(--nn-accent);
        background: var(--nn-accent-bg);
        color: var(--nn-accent);
        font-weight: 600;
        font-family: inherit;
        cursor: pointer;
        line-height: 1.3;
        -webkit-tap-highlight-color: transparent;
      }
      .nnch-ver:active { transform: scale(0.95); }
      .nnch-header-actions { display: flex; align-items: center; gap: 4px; flex-shrink: 0; }
      .nnch-header-actions .nnch-btn {
        min-height: 30px;
        padding: 5px 7px;
        font-size: 12px;
      }
      @media (max-width: 480px) {
        .nnch-batch-label { display: none; }
      }
      .nnch-btn {
        min-height: 34px;
        padding: 0 10px;
        border-radius: 10px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card-bg);
        color: var(--nn-fg);
        font-size: 13px;
        font-weight: 500;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        cursor: pointer;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .nnch-btn:active { transform: scale(0.97); }
      .nnch-btn.primary {
        background: var(--nn-accent);
        border-color: transparent;
        color: #ffffff;
      }
      .nnch-btn.soft {
        background: var(--nn-accent-bg);
        border-color: var(--nn-accent);
        color: var(--nn-accent);
      }
      .nnch-btn.danger {
        background: rgba(239, 68, 68, 0.16);
        border-color: rgba(239, 68, 68, 0.45);
        color: #f87171;
      }
      .nnch-btn.sm { min-height: 34px; padding: 0 8px; font-size: 12px; border-radius: 8px; }
      .nnch-btn[disabled] { opacity: 0.5; pointer-events: none; }

      .nnch-tabs {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        padding: 8px 12px 6px;
        flex-shrink: 0;
      }
      .nnch-tab {
        min-height: 36px;
        border-radius: 10px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card-bg);
        color: var(--nn-fg-muted);
        font-size: 13px;
        font-weight: 600;
        cursor: pointer;
      }
      .nnch-tab.active {
        background: var(--nn-accent-bg);
        border-color: var(--nn-accent);
        color: var(--nn-accent);
      }

      .nnch-toolbar {
        padding: 4px 12px 8px;
        display: flex;
        flex-direction: column;
        gap: 8px;
        border-bottom: 1px solid var(--nn-border);
        flex-shrink: 0;
      }
      .nnch-search-row { display: flex; gap: 6px; align-items: center; }
      .nnch-input {
        width: 100%;
        min-height: 36px;
        padding: 6px 10px;
        border-radius: 10px;
        border: 1px solid var(--nn-border);
        background: var(--nn-input-bg);
        color: var(--nn-fg);
        font-size: 13px;
        font-family: inherit;
        outline: none;
      }
      .nnch-input:focus { border-color: var(--nn-accent); }
      .nnch-textarea {
        width: 100%;
        min-height: 76px;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid var(--nn-border);
        background: var(--nn-input-bg);
        color: var(--nn-fg);
        font-size: 13px;
        font-family: inherit;
        resize: vertical;
        outline: none;
      }
      .nnch-filter-strip {
        display: flex;
        align-items: center;
        gap: 6px;
        overflow-x: auto;
        padding-bottom: 2px;
        -webkit-overflow-scrolling: touch;
        scrollbar-width: none;
      }
      .nnch-filter-strip::-webkit-scrollbar { display: none; }
      .nnch-filter-chip {
        flex-shrink: 0;
        min-height: 30px;
        padding: 0 10px;
        border-radius: 99px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card-bg);
        color: var(--nn-fg-muted);
        font-size: 12px;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        gap: 4px;
      }
      .nnch-filter-chip.active {
        background: var(--nn-accent);
        border-color: var(--nn-accent);
        color: #ffffff;
        font-weight: 600;
      }

      .nnch-banner {
        margin: 8px 12px 0;
        padding: 7px 10px;
        border-radius: 12px;
        border: 1px solid var(--nn-accent);
        background: var(--nn-accent-bg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: nowrap;
        gap: 8px;
        font-size: 12px;
        flex-shrink: 0;
      }
      .nnch-banner > span {
        flex: 1;
        min-width: 0;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nnch-banner .nnch-row,
      .nnch-banner > button {
        flex-shrink: 0;
        white-space: nowrap;
      }
      .nnch-quick-profile-bar {
        margin: 8px 12px 0;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card-bg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-size: 12px;
        flex-shrink: 0;
      }
      .nnch-batch-bar {
        margin: 8px 12px 0;
        padding: 8px 10px;
        border-radius: 12px;
        border: 1px solid var(--nn-accent);
        background: var(--nn-card-bg);
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        flex-shrink: 0;
      }

      .nnch-body {
        flex: 1;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        padding: 10px 12px 24px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .nnch-card {
        background: var(--nn-card-bg);
        border: 1px solid var(--nn-border);
        border-radius: 14px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 7px;
        flex-shrink: 0;
      }
      .nnch-card.is-current {
        border-color: rgba(74, 222, 128, 0.55);
      }
      .nnch-card-row1 {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
      }
      .nnch-card-name-wrap {
        display: flex;
        align-items: center;
        gap: 6px;
        min-width: 0;
        flex: 1;
      }
      .nnch-card-name {
        font-size: 14px;
        font-weight: 700;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .nnch-cur-badge {
        flex-shrink: 0;
        font-size: 11px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 99px;
        background: rgba(34, 197, 94, 0.18);
        color: #22c55e;
        border: 1px solid rgba(34, 197, 94, 0.45);
      }
      .nnch-pin-badge {
        flex-shrink: 0;
        font-size: 11px;
        font-weight: 700;
        padding: 1px 6px;
        border-radius: 99px;
        background: rgba(245, 158, 11, 0.18);
        color: #f59e0b;
        border: 1px solid rgba(245, 158, 11, 0.42);
      }
      .nnch-card.is-pinned {
        border-color: rgba(245, 158, 11, 0.42);
      }
      .nnch-prof-details {
        border: 1px solid var(--nn-border);
        border-radius: 10px;
        background: rgba(128, 128, 128, 0.06);
        overflow: hidden;
        margin-top: 6px;
      }
      .nnch-prof-summary {
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 8px 10px;
        min-height: 36px;
        font-size: 12.5px;
        font-weight: 600;
        color: var(--nn-fg);
        cursor: pointer;
        list-style: none;
        user-select: none;
        -webkit-tap-highlight-color: transparent;
      }
      .nnch-prof-summary::-webkit-details-marker {
        display: none;
      }
      .nnch-prof-arrow {
        display: inline-block;
        flex-shrink: 0;
        font-size: 11px;
        color: var(--nn-fg-muted);
        transition: transform 0.16s ease;
      }
      .nnch-prof-details[open] > .nnch-prof-summary .nnch-prof-arrow {
        transform: rotate(90deg);
      }
      .nnch-prof-summary-text {
        min-width: 0;
        flex: 1;
        word-break: break-word;
      }
      .nnch-prof-entry-list {
        padding: 6px 10px 8px;
        border-top: 1px solid var(--nn-border);
        font-size: 11.5px;
        color: var(--nn-fg-muted);
        line-height: 1.55;
        max-height: 180px;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
      }
      .nnch-prof-entry-list.wb {
        max-height: 160px;
      }
      .nnch-card-stats {
        flex-shrink: 0;
        font-size: 11px;
        color: var(--nn-fg-muted);
        white-space: nowrap;
      }
      .nnch-card-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 5px;
        align-items: center;
      }
      .nnch-tag-pill {
        display: inline-flex;
        align-items: center;
        padding: 2px 8px;
        border-radius: 99px;
        border: 1px solid transparent;
        font-size: 11px;
        font-weight: 600;
        line-height: 1.4;
      }
      .nnch-prof-badge {
        display: inline-flex;
        align-items: center;
        gap: 3px;
        padding: 2px 8px;
        border-radius: 99px;
        border: 1px solid var(--nn-accent);
        background: var(--nn-accent-bg);
        color: var(--nn-accent);
        font-size: 11px;
        font-weight: 600;
      }
      .nnch-card-preview {
        font-size: 12px;
        color: var(--nn-fg-muted);
        line-height: 1.45;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        word-break: break-word;
      }
      .nnch-card-note {
        font-size: 12px;
        color: var(--nn-fg);
        background: var(--nn-input-bg);
        border-radius: 8px;
        padding: 5px 8px;
        line-height: 1.45;
        word-break: break-word;
      }
      .nnch-card-actions {
        display: grid;
        grid-template-columns: repeat(4, 1fr);
        gap: 5px;
        padding-top: 2px;
      }
      .nnch-card-actions .nnch-btn.sm {
        padding: 0 4px;
        font-size: 11.5px;
        white-space: nowrap;
      }
      .nnch-card-more-actions {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 5px;
        padding-top: 6px;
        margin-top: 2px;
        border-top: 1px dashed var(--nn-border);
      }
      .nnch-card-more-actions .nnch-btn.sm {
        padding: 0 6px;
        font-size: 11.5px;
        white-space: nowrap;
      }

      .nnch-char-group {
        border: 1px solid var(--nn-border);
        border-radius: 14px;
        background: var(--nn-card-bg);
        overflow: hidden;
        flex-shrink: 0;
      }
      .nnch-char-head {
        width: 100%;
        min-height: 44px;
        padding: 10px 12px;
        background: transparent;
        border: none;
        color: var(--nn-fg);
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        cursor: pointer;
        text-align: left;
        font-size: 14px;
        font-weight: 700;
      }
      .nnch-char-list {
        padding: 0 10px 10px;
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .nnch-submodal-backdrop {
        position: fixed !important;
        top: 0 !important;
        left: 0 !important;
        right: 0 !important;
        bottom: 0 !important;
        width: 100vw !important;
        height: var(--tt-base-viewport-height, 100dvh) !important;
        max-height: 100vh !important;
        z-index: 99990;
        background: rgba(0, 0, 0, 0.50);
        display: flex !important;
        align-items: flex-start !important;
        justify-content: center !important;
        overflow-y: auto !important;
        -webkit-overflow-scrolling: touch;
        padding: max(16px, var(--tt-inset-top, env(safe-area-inset-top, 0px))) 12px max(16px, var(--tt-inset-bottom, env(safe-area-inset-bottom, 0px))) !important;
        box-sizing: border-box !important;
      }
      .nnch-submodal {
        width: 100%;
        max-width: 500px;
        max-height: calc(100% - 16px) !important;
        margin: auto 0 !important;
        flex-shrink: 0 !important;
        overflow-y: auto;
        -webkit-overflow-scrolling: touch;
        background: var(--nn-submodal-bg);
        backdrop-filter: blur(var(--nn-submodal-blur, var(--nn-blur)));
        -webkit-backdrop-filter: blur(var(--nn-submodal-blur, var(--nn-blur)));
        border: 1px solid var(--nn-border);
        border-radius: 16px;
        padding: 14px;
        color: var(--nn-fg);
        display: flex;
        flex-direction: column;
        gap: 12px;
        box-shadow: 0 14px 40px rgba(0, 0, 0, 0.38);
      }
      .nnch-submodal-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        border-bottom: 1px solid var(--nn-border);
        padding-bottom: 8px;
      }
      .nnch-submodal-title { font-size: 15px; font-weight: 700; }
      .nnch-submodal-foot {
        display: flex;
        justify-content: flex-end;
        gap: 8px;
        padding-top: 6px;
        border-top: 1px solid var(--nn-border);
      }

      .nnch-preview-msg {
        padding: 10px 12px;
        border-radius: 12px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card-bg);
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      .nnch-preview-msg.is-user { border-left: 3px solid var(--nn-accent); }
      .nnch-preview-meta {
        display: flex;
        justify-content: space-between;
        font-size: 11px;
        color: var(--nn-fg-muted);
      }
      .nnch-preview-text {
        font-size: 13.5px;
        line-height: 1.65;
        white-space: pre-wrap;
        word-break: break-word;
      }

      .nnch-tag-pick-grid { display: flex; flex-wrap: wrap; gap: 7px; }
      .nnch-tag-pick-btn {
        min-height: 34px;
        padding: 0 11px;
        border-radius: 99px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card-bg);
        color: var(--nn-fg-muted);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
      }
      .nnch-tag-pick-btn.selected {
        box-shadow: 0 0 0 2px var(--nn-accent);
      }

      .nnch-empty {
        text-align: center;
        padding: 28px 16px;
        color: var(--nn-fg-muted);
        font-size: 13px;
        line-height: 1.6;
      }
      .nnch-row { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .nnch-row-between { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
      .nnch-label { font-size: 12px; font-weight: 600; color: var(--nn-fg-muted); }
      .nnch-check-label {
        display: flex;
        align-items: center;
        gap: 8px;
        min-height: 34px;
        font-size: 13px;
        cursor: pointer;
      }
      .nnch-toast {
        position: fixed;
        top: 16px;
        left: 50%;
        transform: translateX(-50%);
        z-index: 99999;
        max-width: 88vw;
        padding: 9px 14px;
        border-radius: 12px;
        font-size: 13px;
        font-weight: 600;
        color: #fff;
        background: rgba(30, 41, 59, 0.94);
        box-shadow: 0 8px 24px rgba(0, 0, 0, 0.3);
        pointer-events: none;
        text-align: center;
      }
      .nnch-toast.ok { background: rgba(22, 163, 74, 0.94); }
      .nnch-toast.warn { background: rgba(217, 119, 6, 0.94); }
      .nnch-toast.err { background: rgba(220, 38, 38, 0.94); }

      .nnch-pill-group {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .nnch-pill-btn {
        min-height: 34px;
        padding: 5px 11px;
        border-radius: 999px;
        border: 1px solid var(--nn-border);
        background: var(--nn-surface);
        color: var(--nn-fg);
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
        transition: background 0.15s ease, border-color 0.15s ease, color 0.15s ease;
        flex-shrink: 0;
      }
      .nnch-pill-btn.active {
        background: var(--nn-accent);
        border-color: var(--nn-accent);
        color: #fff;
        box-shadow: 0 2px 10px rgba(124, 92, 255, 0.28);
      }
      .nnch-plot-progress-wrap {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 10px;
        background: var(--nn-surface);
        border: 1px solid var(--nn-border);
        flex-shrink: 0;
      }
      .nnch-plot-bar-track {
        width: 100%;
        height: 6px;
        border-radius: 999px;
        background: rgba(148, 163, 184, 0.22);
        overflow: hidden;
      }
      .nnch-plot-bar-fill {
        height: 100%;
        width: 0%;
        border-radius: 999px;
        background: var(--nn-accent);
        transition: width 0.16s ease;
      }
      .nnch-plot-results {
        display: flex;
        flex-direction: column;
        gap: 10px;
        max-height: 52dvh;
        overflow-y: auto;
        padding-right: 2px;
      }
      .nnch-plot-group {
        border: 1px solid var(--nn-border);
        border-radius: 12px;
        background: var(--nn-surface);
        overflow: hidden;
        flex-shrink: 0;
      }
      .nnch-plot-group-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        padding: 8px 10px;
        border-bottom: 1px solid var(--nn-border);
        background: rgba(124, 92, 255, 0.08);
        font-size: 12px;
        font-weight: 700;
      }
      .nnch-plot-hit-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px;
      }
      .nnch-plot-hit {
        display: flex;
        flex-direction: column;
        gap: 5px;
        padding: 8px 10px;
        border-radius: 10px;
        border: 1px solid var(--nn-border);
        background: var(--nn-card, rgba(255, 255, 255, 0.04));
        flex-shrink: 0;
      }
      .nnch-plot-hit-meta {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 6px;
        font-size: 11px;
        color: var(--nn-fg-muted);
      }
      .nnch-plot-snippet {
        font-size: 12.5px;
        line-height: 1.55;
        color: var(--nn-fg);
        word-break: break-word;
      }
      .nnch-hl {
        background: rgba(250, 204, 21, 0.34);
        color: inherit;
        padding: 0 3px;
        border-radius: 4px;
        font-weight: 700;
      }
      #${FAB_ID} {
        position: fixed;
        z-index: 99960;
        width: ${FAB_SIZE}px;
        height: ${FAB_SIZE}px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(30, 34, 52, 0.85);
        color: #fff;
        font-size: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.35);
        user-select: none;
        touch-action: none;
      }
    `;
    DOC.head.appendChild(st);
    injectUfoStyles();
  }

  function injectUfoStyles() {
    let ust = DOC.getElementById(UFO_STYLE_ID);
    if (ust) ust.remove();
    ust = DOC.createElement('style');
    ust.id = UFO_STYLE_ID;
    ust.textContent = `
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"] {
        position: fixed;
        z-index: 999990;
        width: ${FAB_SIZE}px;
        height: ${FAB_SIZE}px;
        border-radius: 50%;
        border: 1px solid rgba(255, 255, 255, 0.25);
        background: rgba(24, 28, 44, 0.86);
        backdrop-filter: blur(12px);
        -webkit-backdrop-filter: blur(12px);
        color: #fff;
        font-size: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        box-shadow: 0 6px 20px rgba(0, 0, 0, 0.36);
        user-select: none;
        touch-action: none;
        transition: width 0.2s ease, height 0.2s ease, opacity 0.2s ease, border-radius 0.2s ease, left 0.2s ease, right 0.2s ease, transform 0.2s ease;
      }
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnch-ufo-strip {
        width: 14px;
        height: 52px;
        border-radius: 8px;
        font-size: 0;
        background: rgba(124, 92, 255, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.36);
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.32);
      }
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnch-ufo-strip.nnch-ufo-side-right {
        border-radius: 8px 0 0 8px;
        border-right: none;
      }
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnch-ufo-strip.nnch-ufo-side-left {
        border-radius: 0 8px 8px 0;
        border-left: none;
      }
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnch-ufo-strip.nnch-ufo-idle {
        width: 7px;
        height: 48px;
        opacity: 0.62;
      }
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnch-ufo-strip::after {
        content: '';
        position: absolute;
        width: 36px;
        height: 70px;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: transparent;
      }
      #${UFO_FAB_ID}[data-owner="${UFO_OWNER_ID}"].nnch-ufo-ufo.nnch-ufo-idle {
        opacity: 0.68;
      }
      .nnch-ufo-menu[data-owner="${UFO_OWNER_ID}"] {
        position: fixed;
        z-index: 999994;
        background: rgba(20, 23, 34, 0.94);
        backdrop-filter: blur(16px);
        -webkit-backdrop-filter: blur(16px);
        border: 1px solid rgba(255, 255, 255, 0.16);
        border-radius: 14px;
        padding: 8px;
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.44);
      }
      .nnch-ufo-menu[data-owner="${UFO_OWNER_ID}"] .nnch-ufo-menu-btn {
        min-height: 36px;
        padding: 0 10px;
        border-radius: 10px;
        border: 1px solid rgba(255, 255, 255, 0.14);
        background: rgba(255, 255, 255, 0.08);
        color: #f8fafc;
        font-size: 12px;
        font-weight: 600;
        cursor: pointer;
        white-space: nowrap;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        gap: 4px;
      }
      .nnch-ufo-grid-6 {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .nnch-ufo-grid-6 .nnch-btn {
        min-height: 38px;
        justify-content: center;
      }
    `;
    DOC.head.appendChild(ust);
  }

  function showToast(msg, type) {
    const old = DOC.querySelector('.nnch-toast');
    if (old) old.remove();
    if (state.toastTimer) clearTimeout(state.toastTimer);
    const el = DOC.createElement('div');
    el.className = `nnch-toast ${type || ''}`;
    el.textContent = String(msg || '');
    (DOC.documentElement || DOC.body).appendChild(el);
    state.toastTimer = setTimeout(() => {
      try { el.remove(); } catch { /* ignore */ }
    }, 3000);
  }

  function addTrackedListener(target, event, handler, opts) {
    if (!target || typeof target.addEventListener !== 'function') return;
    target.addEventListener(event, handler, opts);
    state.listeners.push({ target, event, handler, opts });
  }

  function mountRoot() {
    let root = DOC.getElementById(ROOT_ID);
    if (root) root.remove();
    root = DOC.createElement('div');
    root.id = ROOT_ID;
    root.innerHTML = `
      <div class="nnch-shell" role="dialog" aria-label="宁宁聊天管家">
        <div class="nnch-header">
          <div class="nnch-title-wrap">
            <span class="nnch-title">📚 宁宁聊天管家</span>
            <button type="button" class="nnch-ver" data-act="open-changelog" title="查看更新日志">v${escapeHtml(VERSION)}</button>
          </div>
          <div class="nnch-header-actions">
            <button type="button" class="nnch-btn sm" data-act="toggle-batch" title="批量管理">☑️<span class="nnch-batch-label"> 批量</span></button>
            <button type="button" class="nnch-btn sm" data-act="open-settings">⚙️</button>
            <button type="button" class="nnch-btn sm" data-act="refresh">🔄</button>
            <button type="button" class="nnch-btn sm" data-act="close">✕</button>
          </div>
        </div>
        <div class="nnch-tabs">
          <button type="button" class="nnch-tab active" data-tab="current">🎭 当前角色</button>
          <button type="button" class="nnch-tab" data-tab="all">🌐 全部角色</button>
        </div>
        <div class="nnch-toolbar">
          <div class="nnch-search-row">
            <input type="search" id="nnch-search-input" class="nnch-input" placeholder="搜角色名 / 存档名 / 标签 / 备注..." autocomplete="off">
            <button type="button" class="nnch-btn sm" data-act="manage-tags">⚙️ 标签库</button>
          </div>
          <div class="nnch-filter-strip" id="nnch-filter-strip"></div>
        </div>
        <div id="nnch-storage-warn-slot"></div>
        <div id="nnch-banner-slot"></div>
        <div id="nnch-quick-profile-slot"></div>
        <div id="nnch-batch-slot"></div>
        <div class="nnch-body" id="nnch-body"></div>
      </div>
    `;
    (DOC.documentElement || DOC.body).appendChild(root);
    applyAppearanceVars();
    bindRootEvents(root);
  }

  function bindRootEvents(root) {
    root.addEventListener('click', e => {
      if (e.target === root) {
        close();
        return;
      }
      const tabBtn = e.target.closest('[data-tab]');
      if (tabBtn) {
        const nextTab = tabBtn.getAttribute('data-tab');
        if (nextTab && nextTab !== state.activeTab) {
          state.activeTab = nextTab;
          renderPanel();
        }
        return;
      }
      const filterBtn = e.target.closest('[data-filter-tag]');
      if (filterBtn) {
        state.filterTag = filterBtn.getAttribute('data-filter-tag') || '__all__';
        renderFilterStrip();
        renderBody();
        return;
      }
      const actBtn = e.target.closest('[data-act]');
      if (actBtn) {
        handlePanelAction(actBtn);
      }
    });

    const searchInput = root.querySelector('#nnch-search-input');
    if (searchInput) {
      searchInput.addEventListener('compositionstart', () => { state.searchComposing = true; });
      searchInput.addEventListener('compositionend', () => {
        state.searchComposing = false;
        scheduleSearchRender(searchInput.value);
      });
      searchInput.addEventListener('input', () => {
        if (state.searchComposing) return;
        scheduleSearchRender(searchInput.value);
      });
    }
  }

  function scheduleSearchRender(val) {
    if (state.searchDebounceTimer) clearTimeout(state.searchDebounceTimer);
    state.searchDebounceTimer = setTimeout(() => {
      state.searchQuery = String(val || '').trim();
      state.allCharsPage = 1;
      renderBody();
    }, 150);
  }

  function renderFilterStrip() {
    const strip = DOC.getElementById('nnch-filter-strip');
    if (!strip) return;
    const baseChips = [
      { key: '__all__', label: '全部' },
      { key: '__pinned__', label: '📌 已置顶' },
      { key: '__untagged__', label: '未打标' },
      { key: '__profiled__', label: '🔗 已绑配置' }
    ];
    const tagChips = store.tagLibrary.map(t => ({ key: t.name, label: t.name }));
    const all = [...baseChips, ...tagChips];
    strip.innerHTML = all
      .map(c => `<button type="button" class="nnch-filter-chip${state.filterTag === c.key ? ' active' : ''}" data-filter-tag="${escapeHtml(c.key)}">${escapeHtml(c.label)}</button>`)
      .join('');
  }

  function renderBannerAndQuickSlots() {
    const bannerSlot = DOC.getElementById('nnch-banner-slot');
    const quickSlot = DOC.getElementById('nnch-quick-profile-slot');
    const batchSlot = DOC.getElementById('nnch-batch-slot');
    if (!bannerSlot || !quickSlot || !batchSlot) return;

    if (state.bannerProfile) {
      bannerSlot.innerHTML = `
        <div class="nnch-banner">
          <span>🔗 检测到本聊专属配置【<strong>${escapeHtml(state.bannerProfile.name)}</strong>】</span>
          <div class="nnch-row">
            <button type="button" class="nnch-btn sm primary" data-act="banner-restore">⚡ 一键归位</button>
            <button type="button" class="nnch-btn sm" data-act="banner-dismiss">✕</button>
          </div>
        </div>
      `;
    } else {
      bannerSlot.innerHTML = '';
    }

    const cur = getCurrentTargetInfo();
    if (cur && cur.currentChatId && state.activeTab === 'current') {
      const prof = getChatProfile(cur.charKey, cur.currentChatId);
      if (prof) {
        quickSlot.innerHTML = `
          <div class="nnch-quick-profile-bar">
            <div style="min-width:0;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              🔗 本聊配置：<strong>${escapeHtml(prof.name)}</strong>
            </div>
            <div class="nnch-row" style="flex-shrink:0;">
              <button type="button" class="nnch-btn sm" data-act="open-profile-modal" data-charkey="${escapeHtml(cur.charKey)}" data-chatid="${escapeHtml(cur.currentChatId)}">👁️ 管理</button>
              <button type="button" class="nnch-btn sm primary" data-act="quick-restore-current">⚡ 还原</button>
            </div>
          </div>
        `;
      } else {
        quickSlot.innerHTML = `
          <div class="nnch-quick-profile-bar">
            <span style="color:var(--nn-fg-muted);">当前聊天尚未保存【预设 + 世界书】配置</span>
            <button type="button" class="nnch-btn sm soft" data-act="open-profile-modal" data-charkey="${escapeHtml(cur.charKey)}" data-chatid="${escapeHtml(cur.currentChatId)}">💾 保存本聊配置</button>
          </div>
        `;
      }
    } else {
      quickSlot.innerHTML = '';
    }

    if (state.batchMode) {
      batchSlot.innerHTML = `
        <div class="nnch-batch-bar">
          <span style="font-size:12px;font-weight:700;">已选 ${state.selectedChats.size} 条存档</span>
          <div class="nnch-row">
            <button type="button" class="nnch-btn sm soft" data-act="batch-tag-add">🏷️ 批量贴标</button>
            <button type="button" class="nnch-btn sm" data-act="batch-tag-remove">🧹 批量去标</button>
            <button type="button" class="nnch-btn sm primary" data-act="batch-export">📤 批量导出</button>
            <button type="button" class="nnch-btn sm" data-act="batch-clear">清空</button>
          </div>
        </div>
      `;
    } else {
      batchSlot.innerHTML = '';
    }
  }

  function matchesFilters(target, item) {
    const meta = getChatMeta(target.charKey, item.chatId);
    const prof = getChatProfile(target.charKey, item.chatId);

    if (state.filterTag === '__pinned__' && !meta.pinned) return false;
    if (state.filterTag === '__untagged__' && meta.tags.length > 0) return false;
    if (state.filterTag === '__profiled__' && !prof) return false;
    if (state.filterTag !== '__all__' && state.filterTag !== '__pinned__' && state.filterTag !== '__untagged__' && state.filterTag !== '__profiled__') {
      if (!meta.tags.includes(state.filterTag)) return false;
    }

    if (state.searchQuery) {
      const q = state.searchQuery.toLowerCase();
      const hay = [
        target.name,
        item.chatId,
        meta.note,
        meta.tags.join(' '),
        prof ? prof.name : ''
      ].join(' ').toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  }

  function renderChatCardHtml(target, item) {
    const meta = getChatMeta(target.charKey, item.chatId);
    const prof = getChatProfile(target.charKey, item.chatId);
    const isCurrent = target.currentChatId === item.chatId;
    const selKey = `${target.charKey}|||${item.chatId}`;
    const isChecked = state.selectedChats.has(selKey);

    const statsParts = [];
    if (item.chatItems !== null && item.chatItems !== undefined) statsParts.push(`${item.chatItems}楼`);
    const tStr = formatTimeShort(item.lastMes);
    if (tStr) statsParts.push(tStr);
    const sStr = formatBytes(item.fileSize);
    if (sStr) statsParts.push(sStr);

    const tagsHtml = meta.tags.map(t => renderTagPillHtml(t)).join('');
    const profHtml = prof ? `<span class="nnch-prof-badge">🔗 ${escapeHtml(prof.name)}</span>` : '';
    const cleanedPreview = !meta.note && item.previewMes
      ? cleanMessageText(item.previewMes, { stripThink: true }).slice(0, 110)
      : '';

    const isPinned = Boolean(meta.pinned);
    const moreOpen = state.expandedCardMore.has(selKey);
    return `
      <div class="nnch-card${isCurrent ? ' is-current' : ''}${isPinned ? ' is-pinned' : ''}">
        <div class="nnch-card-row1">
          <div class="nnch-card-name-wrap">
            ${state.batchMode ? `<input type="checkbox" data-act="batch-check" data-selkey="${escapeHtml(selKey)}" ${isChecked ? 'checked' : ''} style="width:18px;height:18px;flex-shrink:0;">` : ''}
            <span class="nnch-card-name" title="${escapeHtml(item.chatId)}">${escapeHtml(item.chatId)}</span>
            ${isPinned ? '<span class="nnch-pin-badge" title="已置顶">📌</span>' : ''}
            ${isCurrent ? '<span class="nnch-cur-badge">● 当前</span>' : ''}
          </div>
          <span class="nnch-card-stats">${escapeHtml(statsParts.join(' · '))}</span>
        </div>
        ${(tagsHtml || profHtml) ? `<div class="nnch-card-tags">${tagsHtml}${profHtml}</div>` : ''}
        ${meta.note ? `<div class="nnch-card-note">📝 ${escapeHtml(meta.note)}</div>` : (cleanedPreview ? `<div class="nnch-card-preview">${escapeHtml(cleanedPreview)}</div>` : '')}
        <div class="nnch-card-actions">
          <button type="button" class="nnch-btn sm" data-act="open-chat" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">↗ 打开</button>
          <button type="button" class="nnch-btn sm soft" data-act="quick-overwrite-profile" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">${prof ? '🔄 覆盖' : '🔗 绑当前'}</button>
          <button type="button" class="nnch-btn sm" data-act="open-profile-modal" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">🔗 详情</button>
          <button type="button" class="nnch-btn sm${moreOpen ? ' soft' : ''}" data-act="toggle-card-more" data-cardkey="${escapeHtml(selKey)}">${moreOpen ? '▴ 收起' : '⋯ 更多'}</button>
        </div>
        ${moreOpen ? `
          <div class="nnch-card-more-actions">
            <button type="button" class="nnch-btn sm${isPinned ? ' soft' : ''}" data-act="toggle-pin" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">${isPinned ? '📌 已置顶' : '📌 置顶'}</button>
            <button type="button" class="nnch-btn sm" data-act="tag-chat" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">🏷️ 标签</button>
            <button type="button" class="nnch-btn sm" data-act="rename-chat" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">✏️ 改名</button>
            <button type="button" class="nnch-btn sm" data-act="preview-chat" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">👁️ 预览</button>
            <button type="button" class="nnch-btn sm" data-act="export-chat" data-charkey="${escapeHtml(target.charKey)}" data-chatid="${escapeHtml(item.chatId)}">📤 导出</button>
          </div>
        ` : ''}
      </div>
    `;
  }

  async function renderBody() {
    const body = DOC.getElementById('nnch-body');
    if (!body) return;

    const root = DOC.getElementById(ROOT_ID);
    if (root) {
      root.querySelectorAll('.nnch-tab').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-tab') === state.activeTab);
      });
    }

    renderBannerAndQuickSlots();

    if (state.activeTab === 'current') {
      const cur = getCurrentTargetInfo();
      if (!cur) {
        body.innerHTML = `<div class="nnch-empty">当前未打开任何角色或群聊。<br>先在酒馆里点开一个角色，或者切换到顶部「🌐 全部角色」查看哦～</div>`;
        return;
      }
      if (!state.charChatsCache.has(cur.charKey)) {
        body.innerHTML = `<div class="nnch-empty">正在读取「${escapeHtml(cur.name)}」的聊天存档...</div>`;
        await fetchChatsForTarget(cur, false);
        if (state.destroyed || state.activeTab !== 'current') return;
      }
      const allForCur = state.charChatsCache.get(cur.charKey) || [];
      const list = sortChatItemsForDisplay(cur.charKey, allForCur.filter(item => matchesFilters(cur, item)));
      const curHeaderHtml = `
        <div class="nnch-row-between" style="padding:0 2px;flex-shrink:0;">
          <span class="nnch-label" style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${cur.isGroup ? '👥 群聊' : '🎭 角色'}：${escapeHtml(cur.name)}（共 ${list.length} 份）</span>
          ${allForCur.length > 0 ? `<button type="button" class="nnch-btn sm soft" data-act="open-plot-search" style="flex-shrink:0;">🔎 搜台词/剧情</button>` : ''}
        </div>
      `;
      if (list.length === 0) {
        body.innerHTML = curHeaderHtml + `<div class="nnch-empty">「${escapeHtml(cur.name)}」下没有符合当前筛选条件的存档。</div>`;
        return;
      }
      body.innerHTML = `
        ${curHeaderHtml}
        ${list.map(item => renderChatCardHtml(cur, item)).join('')}
      `;
      return;
    }

    const allTargets = getAllTargetsList();
    if (allTargets.length === 0) {
      body.innerHTML = `<div class="nnch-empty">未读取到酒馆角色列表。</div>`;
      return;
    }

    const q = state.searchQuery.toLowerCase();
    const filteredTargets = allTargets.filter(t => {
      if (!q && state.filterTag === '__all__') return true;
      const cached = state.charChatsCache.get(t.charKey);
      if (cached) {
        return cached.some(item => matchesFilters(t, item));
      }

      const metaMap = store.chatMeta[t.charKey] || {};
      const profMap = store.chatProfiles[t.charKey] || {};

      let tagOk = true;
      if (state.filterTag === '__pinned__') {
        tagOk = Object.values(metaMap).some(m => Boolean(m && m.pinned));
      } else if (state.filterTag === '__profiled__') {
        tagOk = Object.keys(profMap).length > 0;
      } else if (state.filterTag !== '__all__' && state.filterTag !== '__untagged__') {
        tagOk = Object.values(metaMap).some(m => Array.isArray(m.tags) && m.tags.includes(state.filterTag));
      }
      if (!tagOk) return false;

      if (!q) return true;
      if (t.name.toLowerCase().includes(q)) return true;
      if (t.currentChatId && t.currentChatId.toLowerCase().includes(q)) return true;
      const hitMeta = Object.entries(metaMap).some(([cid, m]) =>
        cid.toLowerCase().includes(q) ||
        String(m.note || '').toLowerCase().includes(q) ||
        (Array.isArray(m.tags) && m.tags.join(' ').toLowerCase().includes(q))
      );
      if (hitMeta) return true;
      const hitProf = Object.entries(profMap).some(([cid, p]) =>
        cid.toLowerCase().includes(q) || String(p.name || '').toLowerCase().includes(q)
      );
      return hitProf;
    });

    if (filteredTargets.length === 0) {
      body.innerHTML = `<div class="nnch-empty">没有匹配的角色或存档记录。</div>`;
      return;
    }

    const totalPages = Math.max(1, Math.ceil(filteredTargets.length / ALL_CHARS_PAGE_SIZE));
    if (state.allCharsPage > totalPages) state.allCharsPage = totalPages;
    const start = (state.allCharsPage - 1) * ALL_CHARS_PAGE_SIZE;
    const pageTargets = filteredTargets.slice(start, start + ALL_CHARS_PAGE_SIZE);

    const groupsHtml = pageTargets.map(t => {
      const expanded = state.expandedChars.has(t.charKey);
      const loading = state.loadingChars.has(t.charKey);
      const cached = state.charChatsCache.get(t.charKey);
      const charMetaMap = store.chatMeta[t.charKey] || {};
      const metaCount = Object.keys(charMetaMap).length;
      const pinCount = Object.values(charMetaMap).filter(m => Boolean(m && m.pinned)).length;
      const profCount = Object.keys(store.chatProfiles[t.charKey] || {}).length;
      let innerHtml = '';
      if (expanded) {
        if (loading && !cached) {
          innerHtml = `<div class="nnch-empty" style="padding:14px;">正在按需读取存档...</div>`;
        } else {
          const items = sortChatItemsForDisplay(t.charKey, (cached || []).filter(item => matchesFilters(t, item)));
          innerHtml = items.length
            ? `<div class="nnch-char-list">${items.map(item => renderChatCardHtml(t, item)).join('')}</div>`
            : `<div class="nnch-empty" style="padding:14px;">暂无符合筛选条件的存档</div>`;
        }
      }
      const countBadges = [];
      if (cached) countBadges.push(`${cached.length}档`);
      if (pinCount) countBadges.push(`📌${pinCount}`);
      if (metaCount) countBadges.push(`🏷️${metaCount}`);
      if (profCount) countBadges.push(`🔗${profCount}`);
      return `
        <div class="nnch-char-group">
          <button type="button" class="nnch-char-head" data-act="toggle-char" data-charkey="${escapeHtml(t.charKey)}">
            <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${expanded ? '▾' : '▸'} ${t.isGroup ? '👥 ' : '🎭 '}${escapeHtml(t.name)}</span>
            <span style="font-size:11px;color:var(--nn-fg-muted);flex-shrink:0;">${escapeHtml(countBadges.join(' · ') || '点击展开')}</span>
          </button>
          ${innerHtml}
        </div>
      `;
    }).join('');

    const pagerHtml = totalPages > 1 ? `
      <div class="nnch-row-between" style="padding-top:4px;">
        <button type="button" class="nnch-btn sm" data-act="chars-prev" ${state.allCharsPage <= 1 ? 'disabled' : ''}>← 上一页</button>
        <span class="nnch-label">第 ${state.allCharsPage} / ${totalPages} 页（共 ${filteredTargets.length} 个角色）</span>
        <button type="button" class="nnch-btn sm" data-act="chars-next" ${state.allCharsPage >= totalPages ? 'disabled' : ''}>下一页 →</button>
      </div>
    ` : '';

    body.innerHTML = groupsHtml + pagerHtml;
  }

  function renderPanel() {
    renderFilterStrip();
    renderBody();
  }

  function findTargetByKey(charKey) {
    const cur = getCurrentTargetInfo();
    if (cur && cur.charKey === charKey) return cur;
    return getAllTargetsList().find(t => t.charKey === charKey) || null;
  }

  async function handlePanelAction(btn) {
    const act = btn.getAttribute('data-act');
    const charKey = btn.getAttribute('data-charkey') || '';
    const chatId = btn.getAttribute('data-chatid') || '';

    if (act === 'close') { close(); return; }
    if (act === 'refresh') { await refresh(); showToast('已刷新存档列表', 'ok'); return; }
    if (act === 'toggle-batch') {
      state.batchMode = !state.batchMode;
      if (!state.batchMode) state.selectedChats.clear();
      renderBody();
      return;
    }
    if (act === 'batch-check') {
      const selKey = btn.getAttribute('data-selkey');
      if (selKey) {
        if (btn.checked) state.selectedChats.add(selKey);
        else state.selectedChats.delete(selKey);
        renderBannerAndQuickSlots();
      }
      return;
    }
    if (act === 'batch-clear') {
      state.selectedChats.clear();
      renderBody();
      return;
    }
    if (act === 'batch-tag-add') {
      if (state.selectedChats.size === 0) { showToast('请先勾选存档', 'warn'); return; }
      openBatchTagModal('add');
      return;
    }
    if (act === 'batch-tag-remove') {
      if (state.selectedChats.size === 0) { showToast('请先勾选存档', 'warn'); return; }
      openBatchTagModal('remove');
      return;
    }
    if (act === 'batch-export') {
      if (state.selectedChats.size === 0) { showToast('请先勾选存档', 'warn'); return; }
      openBatchExportModal();
      return;
    }
    if (act === 'manage-tags') { openTagLibraryModal(); return; }
    if (act === 'open-settings') { openSettingsModal(); return; }
    if (act === 'open-changelog') { openChangelogModal(); return; }
    if (act === 'open-storage-audit') { openStorageAuditModal(); return; }
    if (act === 'open-plot-search') {
      const cur = getCurrentTargetInfo();
      if (!cur) { showToast('请先打开一个角色或群聊', 'warn'); return; }
      openPlotSearchModal(cur);
      return;
    }
    if (act === 'toggle-card-more') {
      const cardKey = btn.getAttribute('data-cardkey') || '';
      if (!cardKey) return;
      if (state.expandedCardMore.has(cardKey)) state.expandedCardMore.delete(cardKey);
      else state.expandedCardMore.add(cardKey);
      renderBody();
      return;
    }
    if (act === 'banner-dismiss') { state.bannerProfile = null; renderBannerAndQuickSlots(); return; }
    if (act === 'banner-restore') {
      if (!state.bannerProfile) return;
      const res = await applyChatProfileSnapshot(state.bannerProfile);
      showToast(res.msg, res.ok ? 'ok' : 'err');
      if (res.ok) { state.bannerProfile = null; renderBannerAndQuickSlots(); }
      return;
    }
    if (act === 'quick-restore-current') {
      const cur = getCurrentTargetInfo();
      if (!cur) return;
      const prof = getChatProfile(cur.charKey, cur.currentChatId);
      const res = await applyChatProfileSnapshot(prof);
      showToast(res.msg, res.ok ? 'ok' : 'err');
      return;
    }
    if (act === 'chars-prev') {
      if (state.allCharsPage > 1) { state.allCharsPage -= 1; renderBody(); }
      return;
    }
    if (act === 'chars-next') {
      state.allCharsPage += 1;
      renderBody();
      return;
    }
    if (act === 'toggle-char') {
      if (state.expandedChars.has(charKey)) {
        state.expandedChars.delete(charKey);
        renderBody();
      } else {
        state.expandedChars.add(charKey);
        renderBody();
        const target = findTargetByKey(charKey);
        if (target && !state.charChatsCache.has(charKey)) {
          await fetchChatsForTarget(target, false);
          if (!state.destroyed && state.isOpen) renderBody();
        }
      }
      return;
    }

    const target = findTargetByKey(charKey);
    if (!target) {
      showToast('未找到对应角色信息', 'err');
      return;
    }
    if (act === 'toggle-pin') {
      const nextPinned = toggleChatPin(target.charKey, chatId);
      renderBody();
      showToast(nextPinned ? '已置顶该聊天' : '已取消置顶', 'ok');
      return;
    }
    if (act === 'tag-chat') { openTagChatModal(target, chatId); return; }
    if (act === 'rename-chat') { openRenameChatModal(target, chatId); return; }
    if (act === 'preview-chat') { openPreviewChatModal(target, chatId); return; }
    if (act === 'open-chat') { await openTargetChat(target, chatId); return; }
    if (act === 'quick-overwrite-profile') { await quickOverwriteChatProfile(target, chatId); return; }
    if (act === 'open-profile-modal') { openProfileModal(target, chatId); return; }
    if (act === 'export-chat') { openSingleExportModal(target, chatId); return; }
  }

  function closeSubmodal() {
    if (state.previewSearchTimer) {
      clearTimeout(state.previewSearchTimer);
      state.previewSearchTimer = null;
    }
    if (state.activeModal) {
      try { state.activeModal.remove(); } catch { /* ignore */ }
      state.activeModal = null;
    }
  }

  function createSubmodal(title, bodyHtml, footHtml) {
    closeSubmodal();
    const root = DOC.getElementById(ROOT_ID) || DOC.documentElement || DOC.body;
    const backdrop = DOC.createElement('div');
    backdrop.className = 'nnch-submodal-backdrop';
    backdrop.innerHTML = `
      <div class="nnch-submodal" role="dialog" aria-label="${escapeHtml(title)}">
        <div class="nnch-submodal-head">
          <span class="nnch-submodal-title">${escapeHtml(title)}</span>
          <button type="button" class="nnch-btn sm" data-modal-close="1">✕</button>
        </div>
        <div class="nnch-submodal-body" style="display:flex;flex-direction:column;gap:10px;">${bodyHtml}</div>
        ${footHtml ? `<div class="nnch-submodal-foot">${footHtml}</div>` : ''}
      </div>
    `;
    backdrop.addEventListener('click', e => {
      if (e.target === backdrop || e.target.closest('[data-modal-close]')) {
        closeSubmodal();
      }
    });
    root.appendChild(backdrop);
    state.activeModal = backdrop;
    return backdrop;
  }

  function openTagChatModal(target, chatId) {
    const meta = getChatMeta(target.charKey, chatId);
    const selected = new Set(meta.tags);

    const renderTagButtons = () => store.tagLibrary.map(t => {
      const pal = TAG_PALETTE.find(p => p.id === t.color) || TAG_PALETTE[0];
      const fg = isLightTheme() ? pal.fgLight : pal.fg;
      const isSel = selected.has(t.name);
      return `<button type="button" class="nnch-tag-pick-btn${isSel ? ' selected' : ''}" data-pick-tag="${escapeHtml(t.name)}" style="background:${pal.bg};border-color:${pal.bd};color:${fg};">${isSel ? '✓ ' : ''}${escapeHtml(t.name)}</button>`;
    }).join('');

    const modal = createSubmodal(
      `🏷️ 标签与备注 · ${chatId}`,
      `
        <div class="nnch-label">点击标签即刻贴上 / 取消（0-Token 纯手动）</div>
        <div class="nnch-tag-pick-grid" id="nnch-tag-pick-grid">${renderTagButtons()}</div>
        <div class="nnch-row">
          <input type="text" id="nnch-quick-new-tag" class="nnch-input" placeholder="+ 临时新标签（回车添加并勾中）" style="flex:1;" maxlength="24">
          <button type="button" class="nnch-btn sm soft" id="nnch-quick-new-tag-btn">添加</button>
        </div>
        <div class="nnch-label">📝 我的手写备注（仅自己可见）</div>
        <textarea id="nnch-note-input" class="nnch-textarea" placeholder="例如：吵架后天台和好，还没告白..." maxlength="500">${escapeHtml(meta.note)}</textarea>
      `,
      `
        <button type="button" class="nnch-btn" data-modal-close="1">取消</button>
        <button type="button" class="nnch-btn primary" id="nnch-save-tag-btn">保存</button>
      `
    );

    const grid = modal.querySelector('#nnch-tag-pick-grid');
    grid.addEventListener('click', e => {
      const b = e.target.closest('[data-pick-tag]');
      if (!b) return;
      const name = b.getAttribute('data-pick-tag');
      if (selected.has(name)) selected.delete(name);
      else selected.add(name);
      grid.innerHTML = renderTagButtons();
    });

    const newTagInput = modal.querySelector('#nnch-quick-new-tag');
    let composing = false;
    newTagInput.addEventListener('compositionstart', () => { composing = true; });
    newTagInput.addEventListener('compositionend', () => { composing = false; });

    const addTempTag = () => {
      const val = String(newTagInput.value || '').trim().slice(0, 24);
      if (!val) return;
      const existing = store.tagLibrary.find(t => t.name.toLowerCase() === val.toLowerCase());
      if (existing) {
        selected.add(existing.name);
      } else {
        const pal = TAG_PALETTE[store.tagLibrary.length % TAG_PALETTE.length];
        store.tagLibrary.push({ id: `tag_${Date.now()}`, name: val, color: pal.id });
        saveStore();
        renderFilterStrip();
        selected.add(val);
      }
      newTagInput.value = '';
      grid.innerHTML = renderTagButtons();
    };

    modal.querySelector('#nnch-quick-new-tag-btn').addEventListener('click', addTempTag);
    newTagInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !composing) {
        e.preventDefault();
        addTempTag();
      }
    });

    modal.querySelector('#nnch-save-tag-btn').addEventListener('click', () => {
      const note = modal.querySelector('#nnch-note-input').value;
      setChatMeta(target.charKey, chatId, { tags: Array.from(selected), note });
      closeSubmodal();
      renderBody();
      showToast('标签和备注已保存', 'ok');
    });
  }

  function openBatchTagModal(mode) {
    const isAdd = mode === 'add';
    const selected = new Set();
    const renderTagButtons = () => store.tagLibrary.map(t => {
      const pal = TAG_PALETTE.find(p => p.id === t.color) || TAG_PALETTE[0];
      const fg = isLightTheme() ? pal.fgLight : pal.fg;
      const isSel = selected.has(t.name);
      return `<button type="button" class="nnch-tag-pick-btn${isSel ? ' selected' : ''}" data-pick-tag="${escapeHtml(t.name)}" style="background:${pal.bg};border-color:${pal.bd};color:${fg};">${isSel ? '✓ ' : ''}${escapeHtml(t.name)}</button>`;
    }).join('');

    const modal = createSubmodal(
      isAdd ? `🏷️ 批量贴标签（已选 ${state.selectedChats.size} 条）` : `🧹 批量取消标签（已选 ${state.selectedChats.size} 条）`,
      `<div class="nnch-tag-pick-grid" id="nnch-batch-tag-grid">${renderTagButtons()}</div>`,
      `
        <button type="button" class="nnch-btn" data-modal-close="1">取消</button>
        <button type="button" class="nnch-btn primary" id="nnch-batch-tag-apply">应用到 ${state.selectedChats.size} 条</button>
      `
    );

    const grid = modal.querySelector('#nnch-batch-tag-grid');
    grid.addEventListener('click', e => {
      const b = e.target.closest('[data-pick-tag]');
      if (!b) return;
      const name = b.getAttribute('data-pick-tag');
      if (selected.has(name)) selected.delete(name);
      else selected.add(name);
      grid.innerHTML = renderTagButtons();
    });

    modal.querySelector('#nnch-batch-tag-apply').addEventListener('click', () => {
      if (selected.size === 0) { showToast('请至少选 1 个标签', 'warn'); return; }
      state.selectedChats.forEach(selKey => {
        const [ck, cid] = selKey.split('|||');
        if (!ck || !cid) return;
        const meta = getChatMeta(ck, cid);
        const nextSet = new Set(meta.tags);
        selected.forEach(t => {
          if (isAdd) nextSet.add(t);
          else nextSet.delete(t);
        });
        setChatMeta(ck, cid, { tags: Array.from(nextSet), note: meta.note });
      });
      closeSubmodal();
      renderBody();
      showToast(isAdd ? '批量贴标完成' : '批量去标完成', 'ok');
    });
  }

  function openTagLibraryModal() {
    let selectedColor = TAG_PALETTE[0].id;

    const renderList = () => store.tagLibrary.map(t => {
      const pal = TAG_PALETTE.find(p => p.id === t.color) || TAG_PALETTE[0];
      const fg = isLightTheme() ? pal.fgLight : pal.fg;
      return `
        <div class="nnch-row-between" style="padding:6px 8px;border:1px solid var(--nn-border);border-radius:10px;background:var(--nn-card-bg);">
          <span class="nnch-tag-pill" style="background:${pal.bg};border-color:${pal.bd};color:${fg};">${escapeHtml(t.name)}</span>
          <div class="nnch-row">
            <button type="button" class="nnch-btn sm" data-tl-rename="${escapeHtml(t.id)}">✏️ 改名</button>
            <button type="button" class="nnch-btn sm" data-tl-recolor="${escapeHtml(t.id)}">🎨 换色</button>
            <button type="button" class="nnch-btn sm danger" data-tl-del="${escapeHtml(t.id)}">删</button>
          </div>
        </div>
      `;
    }).join('');

    const renderPalette = () => TAG_PALETTE.map(p => {
      const fg = isLightTheme() ? p.fgLight : p.fg;
      return `<button type="button" class="nnch-tag-pick-btn${selectedColor === p.id ? ' selected' : ''}" data-pal-id="${escapeHtml(p.id)}" style="background:${p.bg};border-color:${p.bd};color:${fg};min-height:30px;padding:0 9px;">${escapeHtml(p.label)}</button>`;
    }).join('');

    const modal = createSubmodal(
      '⚙️ 管理我的标签库',
      `
        <div class="nnch-label">新建标签</div>
        <div class="nnch-row">
          <input type="text" id="nnch-tl-new-name" class="nnch-input" placeholder="输入标签名..." style="flex:1;" maxlength="24">
          <button type="button" class="nnch-btn primary" id="nnch-tl-add-btn">新建</button>
        </div>
        <div class="nnch-row" id="nnch-tl-palette">${renderPalette()}</div>
        <div class="nnch-label" style="margin-top:4px;">现有标签（改名会自动同步到全部存档）</div>
        <div id="nnch-tl-list" style="display:flex;flex-direction:column;gap:6px;">${renderList()}</div>
      `,
      `<button type="button" class="nnch-btn primary" data-modal-close="1">完成</button>`
    );

    const palBox = modal.querySelector('#nnch-tl-palette');
    const listBox = modal.querySelector('#nnch-tl-list');
    const nameInput = modal.querySelector('#nnch-tl-new-name');

    palBox.addEventListener('click', e => {
      const b = e.target.closest('[data-pal-id]');
      if (!b) return;
      selectedColor = b.getAttribute('data-pal-id');
      palBox.innerHTML = renderPalette();
    });

    let tlComposing = false;
    nameInput.addEventListener('compositionstart', () => { tlComposing = true; });
    nameInput.addEventListener('compositionend', () => { tlComposing = false; });

    const doAddLibTag = () => {
      const name = String(nameInput.value || '').trim().slice(0, 24);
      if (!name) { showToast('请输入标签名', 'warn'); return; }
      if (store.tagLibrary.some(t => t.name.toLowerCase() === name.toLowerCase())) {
        showToast('标签已存在', 'warn');
        return;
      }
      store.tagLibrary.push({ id: `tag_${Date.now()}`, name, color: selectedColor });
      saveStore();
      nameInput.value = '';
      listBox.innerHTML = renderList();
      renderPanel();
    };

    modal.querySelector('#nnch-tl-add-btn').addEventListener('click', doAddLibTag);
    nameInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !tlComposing) {
        e.preventDefault();
        doAddLibTag();
      }
    });

    listBox.addEventListener('click', e => {
      const renBtn = e.target.closest('[data-tl-rename]');
      if (renBtn) {
        const id = renBtn.getAttribute('data-tl-rename');
        const tag = store.tagLibrary.find(t => t.id === id);
        if (!tag) return;
        const nextName = WIN.prompt('输入新的标签名称：', tag.name);
        const clean = String(nextName || '').trim().slice(0, 24);
        if (!clean || clean === tag.name) return;
        if (store.tagLibrary.some(t => t.name.toLowerCase() === clean.toLowerCase() && t.id !== id)) {
          showToast('已有同名标签', 'warn');
          return;
        }
        const oldName = tag.name;
        tag.name = clean;
        for (const cmap of Object.values(store.chatMeta)) {
          for (const rec of Object.values(cmap)) {
            if (Array.isArray(rec.tags) && rec.tags.includes(oldName)) {
              rec.tags = Array.from(new Set(rec.tags.map(x => (x === oldName ? clean : x))));
            }
          }
        }
        if (state.filterTag === oldName) state.filterTag = clean;
        saveStore();
        listBox.innerHTML = renderList();
        renderPanel();
        showToast('标签已重命名并同步', 'ok');
        return;
      }

      const colBtn = e.target.closest('[data-tl-recolor]');
      if (colBtn) {
        const id = colBtn.getAttribute('data-tl-recolor');
        const tag = store.tagLibrary.find(t => t.id === id);
        if (!tag) return;
        const idx = TAG_PALETTE.findIndex(p => p.id === tag.color);
        tag.color = TAG_PALETTE[(idx + 1) % TAG_PALETTE.length].id;
        saveStore();
        listBox.innerHTML = renderList();
        renderPanel();
        return;
      }

      const delBtn = e.target.closest('[data-tl-del]');
      if (delBtn) {
        const id = delBtn.getAttribute('data-tl-del');
        const tag = store.tagLibrary.find(t => t.id === id);
        if (!tag) return;
        if (typeof WIN.confirm === 'function' && !WIN.confirm(`确定删除标签「${tag.name}」吗？所有存档上的该标签也会一起移除。`)) {
          return;
        }
        store.tagLibrary = store.tagLibrary.filter(t => t.id !== id);
        for (const [ck, cmap] of Object.entries(store.chatMeta)) {
          for (const [cid, rec] of Object.entries(cmap)) {
            if (Array.isArray(rec.tags)) {
              rec.tags = rec.tags.filter(x => x !== tag.name);
            }
            if ((!rec.tags || rec.tags.length === 0) && !rec.note && !rec.pinned) {
              delete cmap[cid];
            }
          }
          if (Object.keys(cmap).length === 0) delete store.chatMeta[ck];
        }
        if (state.filterTag === tag.name) state.filterTag = '__all__';
        saveStore();
        listBox.innerHTML = renderList();
        renderPanel();
        showToast(`已删除标签「${tag.name}」`, 'ok');
      }
    });
  }

  function openRenameChatModal(target, chatId) {
    const meta = getChatMeta(target.charKey, chatId);
    const modal = createSubmodal(
      '✏️ 改存档名',
      `
        <div class="nnch-label">当前存档名：${escapeHtml(chatId)}</div>
        <input type="text" id="nnch-rename-input" class="nnch-input" value="${escapeHtml(chatId)}" maxlength="80">
        <div class="nnch-row">
          <button type="button" class="nnch-btn sm soft" id="nnch-prepend-tags-btn" ${meta.tags.length === 0 ? 'disabled' : ''}>🏷️ 把已选标签拼到开头</button>
          <span class="nnch-label">改名后标签、备注和本聊配置自动跟着走</span>
        </div>
        <div id="nnch-rename-err" style="font-size:12px;color:#f87171;display:none;"></div>
      `,
      `
        <button type="button" class="nnch-btn" data-modal-close="1">取消</button>
        <button type="button" class="nnch-btn primary" id="nnch-rename-confirm">确认改名</button>
      `
    );

    const input = modal.querySelector('#nnch-rename-input');
    const errBox = modal.querySelector('#nnch-rename-err');
    const confirmBtn = modal.querySelector('#nnch-rename-confirm');

    modal.querySelector('#nnch-prepend-tags-btn').addEventListener('click', () => {
      if (meta.tags.length === 0) return;
      const prefix = `【${meta.tags.join('·')}】`;
      const strippedInput = String(input.value || '').replace(/^【[^】]*】\s*/, '').trim();
      const strippedFallback = String(chatId || '').replace(/^【[^】]*】\s*/, '').trim();
      input.value = sanitizeChatFileName(`${prefix}${strippedInput || strippedFallback}`);
    });

    confirmBtn.addEventListener('click', async () => {
      if (state.busy) return;
      confirmBtn.disabled = true;
      errBox.style.display = 'none';
      const res = await renameTargetChat(target, chatId, input.value);
      confirmBtn.disabled = false;
      if (res.ok) {
        closeSubmodal();
        showToast(`已改名为「${res.newName}」`, 'ok');
        const freshTarget = findTargetByKey(target.charKey) || { ...target };
        if (res.isActive) freshTarget.currentChatId = res.newName;
        await fetchChatsForTarget(freshTarget, true);
        renderBody();
      } else {
        errBox.style.display = 'block';
        errBox.innerHTML = `${escapeHtml(res.reason || '改名失败')}` +
          (res.fallbackCopy ? ` <button type="button" class="nnch-btn sm soft" id="nnch-copy-fallback-name" style="margin-top:6px;">📋 复制新文件名</button>` : '');
        const cp = errBox.querySelector('#nnch-copy-fallback-name');
        if (cp) {
          cp.addEventListener('click', async () => {
            const ok = await copyTextToClipboard(res.fallbackCopy);
            showToast(ok ? '已复制新文件名' : '复制失败', ok ? 'ok' : 'err');
          });
        }
      }
    });
  }

  async function openPreviewChatModal(target, chatId) {
    let messages = [];
    let cleanedCache = [];
    let cleanMode = true;
    let keyword = '';
    let page = 1;
    let lastTotalPages = 1;
    let composing = false;

    const modal = createSubmodal(
      `👁️ 预览 · ${chatId}`,
      `
        <div class="nnch-row-between">
          <label class="nnch-check-label" style="min-height:30px;">
            <input type="checkbox" id="nnch-prev-clean" checked> 洗净小说排版（过滤思考/状态栏）
          </label>
          <span class="nnch-label" id="nnch-prev-count">加载中...</span>
        </div>
        <div class="nnch-row">
          <input type="search" id="nnch-prev-search" class="nnch-input" placeholder="在当前存档内搜索关键词..." style="flex:1;">
        </div>
        <div id="nnch-prev-list" style="display:flex;flex-direction:column;gap:8px;min-height:180px;">
          <div class="nnch-empty">正在读取对话内容...</div>
        </div>
        <div class="nnch-row-between" id="nnch-prev-pager"></div>
      `,
      `<button type="button" class="nnch-btn primary" data-modal-close="1">关闭</button>`
    );

    const listEl = modal.querySelector('#nnch-prev-list');
    const countEl = modal.querySelector('#nnch-prev-count');
    const pagerEl = modal.querySelector('#nnch-prev-pager');
    const cleanChk = modal.querySelector('#nnch-prev-clean');
    const searchEl = modal.querySelector('#nnch-prev-search');

    const renderPage = () => {
      const q = keyword.toLowerCase();
      const indexed = messages.map((m, i) => ({ m, idx: i, floor: i + 1 }));
      const filtered = q
        ? indexed.filter(({ m, idx }) => {
            const txt = cleanMode ? cleanedCache[idx] : String(m.mes || '');
            return txt.toLowerCase().includes(q) || String(m.name || '').toLowerCase().includes(q);
          })
        : indexed;

      const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE_PREVIEW));
      lastTotalPages = totalPages;
      if (page > totalPages) page = totalPages;
      if (page < 1) page = 1;
      const start = (page - 1) * PAGE_SIZE_PREVIEW;
      const slice = filtered.slice(start, start + PAGE_SIZE_PREVIEW);

      countEl.textContent = q ? `匹配 ${filtered.length} / 共 ${messages.length} 楼` : `共 ${messages.length} 楼`;

      if (slice.length === 0) {
        listEl.innerHTML = `<div class="nnch-empty">没有可显示的楼层内容</div>`;
      } else {
        listEl.innerHTML = slice.map(({ m, idx, floor }) => {
          const speaker = m.name || (m.is_user ? '我' : target.name);
          const bodyText = cleanMode ? cleanedCache[idx] : String(m.mes || '');
          return `
            <div class="nnch-preview-msg${m.is_user ? ' is-user' : ''}">
              <div class="nnch-preview-meta">
                <strong>#${floor} · ${escapeHtml(speaker)}</strong>
                <span>${escapeHtml(formatTimeShort(m.send_date))}</span>
              </div>
              <div class="nnch-preview-text">${escapeHtml(bodyText || '（空消息或纯状态栏）')}</div>
            </div>
          `;
        }).join('');
      }

      pagerEl.innerHTML = `
        <div class="nnch-row">
          <button type="button" class="nnch-btn sm" data-pg="first" ${page <= 1 ? 'disabled' : ''}>⏮ 开头</button>
          <button type="button" class="nnch-btn sm" data-pg="prev" ${page <= 1 ? 'disabled' : ''}>← 上页</button>
        </div>
        <span class="nnch-label">${page} / ${totalPages}</span>
        <div class="nnch-row">
          <button type="button" class="nnch-btn sm" data-pg="next" ${page >= totalPages ? 'disabled' : ''}>下页 →</button>
          <button type="button" class="nnch-btn sm" data-pg="last" ${page >= totalPages ? 'disabled' : ''}>末尾 ⏭</button>
        </div>
      `;
    };

    pagerEl.addEventListener('click', e => {
      const b = e.target.closest('[data-pg]');
      if (!b) return;
      const act = b.getAttribute('data-pg');
      if (act === 'first') page = 1;
      else if (act === 'prev') page = Math.max(1, page - 1);
      else if (act === 'next') page = Math.min(lastTotalPages, page + 1);
      else if (act === 'last') page = lastTotalPages;
      renderPage();
      const sub = modal.querySelector('.nnch-submodal');
      if (sub) sub.scrollTop = 0;
    });

    cleanChk.addEventListener('change', () => {
      cleanMode = cleanChk.checked;
      renderPage();
    });

    searchEl.addEventListener('compositionstart', () => { composing = true; });
    searchEl.addEventListener('compositionend', () => {
      composing = false;
      keyword = searchEl.value.trim();
      page = 1;
      renderPage();
    });
    searchEl.addEventListener('input', () => {
      if (composing) return;
      if (state.previewSearchTimer) clearTimeout(state.previewSearchTimer);
      state.previewSearchTimer = setTimeout(() => {
        keyword = searchEl.value.trim();
        page = 1;
        renderPage();
      }, 150);
    });

    try {
      messages = await fetchFullChatMessages(target, chatId);
      if (state.activeModal !== modal) return;
      cleanedCache = messages.map(m => cleanMessageText(m.mes || '', { stripThink: true }));
      renderPage();
    } catch (e) {
      if (state.activeModal !== modal) return;
      listEl.innerHTML = `<div class="nnch-empty" style="color:#f87171;">${escapeHtml(e?.message || '读取失败')}</div>`;
    }
  }

  function renderProfileDetailHtml(profile) {
    if (!profile) {
      return `<div class="nnch-empty" style="padding:12px;">该聊天还没有保存【预设 + 世界书】配置。</div>`;
    }
    const prSum = summarizePresetSnapshot(profile.presetSnap);
    const wbSum = summarizeWbSnapshot(profile.wbSnap);

    let html = `<div class="nnch-card" style="gap:6px;">
      <div class="nnch-row-between">
        <strong>🔗 ${escapeHtml(profile.name)}</strong>
        <span class="nnch-label">${escapeHtml(formatTimeShort(profile.savedAt))}</span>
      </div>`;

    if (prSum) {
      const prCountText = prSum.total !== null ? `开启 ${prSum.count} / ${prSum.total} 条` : `已开 ${prSum.count} 条`;
      const prBodyHtml = prSum.entries.length
        ? prSum.entries.map(x => `· ${escapeHtml(x)}`).join('<br>')
        : '<span>暂无具体开启条目名称</span>';
      html += `
        <details class="nnch-prof-details">
          <summary class="nnch-prof-summary">
            <span class="nnch-prof-arrow">▸</span>
            <span class="nnch-prof-summary-text">🧩 预设：${escapeHtml(prSum.presetName)}（${escapeHtml(prCountText)}）</span>
          </summary>
          <div class="nnch-prof-entry-list">${prBodyHtml}</div>
        </details>`;
    } else {
      html += `<div class="nnch-label">🧩 预设：未打包</div>`;
    }

    if (wbSum) {
      let globalBooksHtml = '';
      if (wbSum.globalBooks.length > 3) {
        globalBooksHtml = `
          <details class="nnch-prof-details">
            <summary class="nnch-prof-summary">
              <span class="nnch-prof-arrow">▸</span>
              <span class="nnch-prof-summary-text">📚 全局世界书：${wbSum.globalBooks.length} 本</span>
            </summary>
            <div class="nnch-prof-entry-list wb">${wbSum.globalBooks.map(name => `· ${escapeHtml(name)}`).join('<br>')}</div>
          </details>`;
      } else if (wbSum.globalBooks.length > 0) {
        globalBooksHtml = `<div style="font-size:12.5px;padding-top:4px;border-top:1px solid var(--nn-border);"><strong>📚 全局世界书：${wbSum.globalBooks.length} 本</strong>（${escapeHtml(wbSum.globalBooks.join('、'))}）</div>`;
      } else {
        globalBooksHtml = `<div style="font-size:12.5px;padding-top:4px;border-top:1px solid var(--nn-border);"><strong>📚 全局世界书：</strong>0 本</div>`;
      }
      const booksDetailHtml = wbSum.booksDetail.map(b => {
        const bCountText = b.total !== null ? `已开 ${b.count} / ${b.total} 条` : `已开 ${b.count} 条`;
        const bBodyHtml = b.entries.length
          ? b.entries.map(x => `· ${escapeHtml(x)}`).join('<br>')
          : '<span>暂无具体开启条目名称</span>';
        return `
          <details class="nnch-prof-details">
            <summary class="nnch-prof-summary">
              <span class="nnch-prof-arrow">▸</span>
              <span class="nnch-prof-summary-text">📖 ${escapeHtml(b.name)}（${escapeHtml(bCountText)}）</span>
            </summary>
            <div class="nnch-prof-entry-list wb">${bBodyHtml}</div>
          </details>`;
      }).join('');
      html += `
        <div style="padding-top:4px;">
          ${globalBooksHtml}
          ${booksDetailHtml}
        </div>`;
    } else {
      html += `<div class="nnch-label">📚 世界书：未打包</div>`;
    }

    html += `</div>`;
    return html;
  }

  function syncBannerAfterProfileChange(charKey, chatId, nextProfile) {
    const cur = getCurrentTargetInfo();
    if (!cur || cur.charKey !== charKey || cur.currentChatId !== stripJsonlExt(chatId)) return;
    if (!nextProfile) {
      state.bannerProfile = null;
    } else if (state.bannerProfile) {
      state.bannerProfile = nextProfile;
    }
    renderBannerAndQuickSlots();
  }

  function openChangelogModal() {
    const html = CHANGELOG.map(rel => `
      <div class="nnch-card" style="padding:10px 12px;gap:6px;">
        <div class="nnch-row-between">
          <strong style="font-size:13.5px;color:var(--nn-accent);">v${escapeHtml(rel.version)}</strong>
          <span class="nnch-label">${escapeHtml(rel.date)}</span>
        </div>
        <div style="font-size:12.5px;line-height:1.6;color:var(--nn-fg);">
          ${rel.items.map(it => `<div>· ${escapeHtml(it)}</div>`).join('')}
        </div>
      </div>
    `).join('');
    createSubmodal(
      '📋 更新日志',
      `<div style="display:flex;flex-direction:column;gap:8px;">${html}</div>`,
      `<button type="button" class="nnch-btn primary" data-modal-close="1">我知道了</button>`
    );
  }

  async function quickOverwriteChatProfile(target, chatId) {
    if (state.busy) return;
    const existing = getChatProfile(target.charKey, chatId);
    const confirmMsg = existing
      ? `确定用当前酒馆开启的【预设 + 世界书】覆盖配置「${existing.name}」吗？`
      : `确定将当前酒馆开启的【预设 + 世界书】直接绑定到存档「${chatId}」吗？`;
    if (typeof WIN.confirm === 'function' && !WIN.confirm(confirmMsg)) {
      return;
    }
    state.busy = true;
    try {
      const { presetSnap, wbSnap, notes } = await captureCurrentSuiteProfile(true, true);
      if (!presetSnap && !wbSnap) {
        showToast(notes.join('；') || '未读取到预设或世界书快照', 'err');
        return;
      }
      const nextProf = {
        name: existing
          ? existing.name
          : `${target.name}·配置 ${formatTimeShort(Date.now()).slice(0, 5)}`.slice(0, 60),
        savedAt: Date.now(),
        presetSnap,
        wbSnap
      };
      setChatProfile(target.charKey, chatId, nextProf);
      syncBannerAfterProfileChange(target.charKey, chatId, nextProf);
      const baseMsg = existing
        ? `已覆盖更新配置【${nextProf.name}】`
        : `已绑定当前配置【${nextProf.name}】`;
      showToast(notes.length ? `${baseMsg}（${notes.join('；')}）` : baseMsg, 'ok');
      renderBody();
    } catch (e) {
      showToast(`操作失败：${e?.message || '未知错误'}`, 'err');
    } finally {
      state.busy = false;
    }
  }

  function openProfileModal(target, chatId) {
    const existing = getChatProfile(target.charKey, chatId);
    const defaultName = existing
      ? existing.name
      : `${target.name}·配置 ${formatTimeShort(Date.now()).slice(0, 5)}`;

    const modal = createSubmodal(
      `🔗 本聊配置（预设 + 世界书）`,
      `
        <div class="nnch-label">所属存档：${escapeHtml(chatId)}</div>
        <div id="nnch-prof-detail-slot">${renderProfileDetailHtml(existing)}</div>
        ${existing ? `
          <div class="nnch-row">
            <button type="button" class="nnch-btn sm primary" id="nnch-prof-restore-btn">⚡ 一键还原预设 + 世界书</button>
            <button type="button" class="nnch-btn sm" id="nnch-prof-rename-btn">✏️ 改配置名</button>
            <button type="button" class="nnch-btn sm danger" id="nnch-prof-del-btn">🗑️ 删除</button>
          </div>
        ` : ''}
        <div style="border-top:1px solid var(--nn-border);padding-top:10px;display:flex;flex-direction:column;gap:8px;">
          <div class="nnch-label">${existing ? '更新/覆盖为当前酒馆状态' : '一键打包当前【预设 + 世界书】'}</div>
          <input type="text" id="nnch-prof-name-input" class="nnch-input" value="${escapeHtml(defaultName)}" placeholder="给这套配置起个好认的名字..." maxlength="60">
          <label class="nnch-check-label"><input type="checkbox" id="nnch-prof-inc-pr" checked> 🧩 包含当前预设与条目开关</label>
          <label class="nnch-check-label"><input type="checkbox" id="nnch-prof-inc-wb" checked> 📚 包含当前全局书与绑定世界书开关</label>
          <button type="button" class="nnch-btn primary" id="nnch-prof-save-btn">💾 ${existing ? '覆盖保存当前配置' : '一键保存到本聊'}</button>
        </div>
      `,
      `<button type="button" class="nnch-btn" data-modal-close="1">关闭</button>`
    );

    const saveBtn = modal.querySelector('#nnch-prof-save-btn');
    saveBtn.addEventListener('click', async () => {
      if (state.busy) return;
      const incPr = modal.querySelector('#nnch-prof-inc-pr').checked;
      const incWb = modal.querySelector('#nnch-prof-inc-wb').checked;
      if (!incPr && !incWb) { showToast('请至少勾选预设或世界书之一', 'warn'); return; }
      const rawName = String(modal.querySelector('#nnch-prof-name-input').value || '').trim();
      const profName = rawName || `${target.name}·配置 ${formatTimeShort(Date.now()).slice(0, 5)}`;

      state.busy = true;
      saveBtn.disabled = true;
      try {
        const { presetSnap, wbSnap, notes } = await captureCurrentSuiteProfile(incPr, incWb);
        if (!presetSnap && !wbSnap) {
          showToast(notes.join('；') || '未读取到预设或世界书快照', 'err');
          return;
        }
        const nextProf = {
          name: profName.slice(0, 60),
          savedAt: Date.now(),
          presetSnap,
          wbSnap
        };
        setChatProfile(target.charKey, chatId, nextProf);
        syncBannerAfterProfileChange(target.charKey, chatId, nextProf);
        showToast(notes.length ? `已保存（${notes.join('；')}）` : `已保存配置【${nextProf.name}】`, 'ok');
        renderBody();
        openProfileModal(target, chatId);
      } catch (e) {
        showToast(`保存失败：${e?.message || '未知错误'}`, 'err');
      } finally {
        state.busy = false;
        saveBtn.disabled = false;
      }
    });

    const restoreBtn = modal.querySelector('#nnch-prof-restore-btn');
    if (restoreBtn) {
      restoreBtn.addEventListener('click', async () => {
        restoreBtn.disabled = true;
        const res = await applyChatProfileSnapshot(existing);
        restoreBtn.disabled = false;
        showToast(res.msg, res.ok ? 'ok' : 'err');
      });
    }

    const renBtn = modal.querySelector('#nnch-prof-rename-btn');
    if (renBtn) {
      renBtn.addEventListener('click', () => {
        const nextName = WIN.prompt('修改配置名称：', existing.name);
        const clean = String(nextName || '').trim().slice(0, 60);
        if (!clean || clean === existing.name) return;
        const updated = { ...existing, name: clean };
        setChatProfile(target.charKey, chatId, updated);
        syncBannerAfterProfileChange(target.charKey, chatId, updated);
        renderBody();
        openProfileModal(target, chatId);
        showToast('配置名称已修改', 'ok');
      });
    }

    const delBtn = modal.querySelector('#nnch-prof-del-btn');
    if (delBtn) {
      delBtn.addEventListener('click', () => {
        setChatProfile(target.charKey, chatId, null);
        syncBannerAfterProfileChange(target.charKey, chatId, null);
        renderBody();
        openProfileModal(target, chatId);
        showToast('已删除该聊天配置', 'ok');
      });
    }
  }

  function openSingleExportModal(target, chatId) {
    const modal = createSubmodal(
      `📤 导出 · ${chatId}`,
      `
        <div class="nnch-label">纯文本洗净选项（DOMParser 安全剥离 HTML）</div>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-exp-skipsys" ${store.settings.exportSkipSystem ? 'checked' : ''}> 跳过系统消息</label>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-exp-strip" ${store.settings.exportStripThink ? 'checked' : ''}> 过滤思维链 / 状态栏（&lt;think&gt; / &lt;details&gt;）</label>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-exp-floor" ${store.settings.exportWithFloor ? 'checked' : ''}> 附带楼层号</label>
        <div class="nnch-row" style="margin-top:4px;">
          <button type="button" class="nnch-btn primary" id="nnch-exp-txt" style="flex:1;">📖 下载洗净 .txt</button>
          <button type="button" class="nnch-btn soft" id="nnch-exp-copy" style="flex:1;">📋 复制纯文本</button>
        </div>
        <button type="button" class="nnch-btn" id="nnch-exp-jsonl">📦 下载原始 .jsonl 备份</button>
      `,
      `<button type="button" class="nnch-btn" data-modal-close="1">关闭</button>`
    );

    const btnTxt = modal.querySelector('#nnch-exp-txt');
    const btnCopy = modal.querySelector('#nnch-exp-copy');
    const btnJsonl = modal.querySelector('#nnch-exp-jsonl');
    const setBtnsDisabled = flag => {
      btnTxt.disabled = flag;
      btnCopy.disabled = flag;
      btnJsonl.disabled = flag;
    };

    const getOpts = () => {
      store.settings.exportSkipSystem = modal.querySelector('#nnch-exp-skipsys').checked;
      store.settings.exportStripThink = modal.querySelector('#nnch-exp-strip').checked;
      store.settings.exportWithFloor = modal.querySelector('#nnch-exp-floor').checked;
      saveStore();
      return {
        skipSystem: store.settings.exportSkipSystem,
        stripThink: store.settings.exportStripThink,
        withFloor: store.settings.exportWithFloor
      };
    };

    const runExport = async mode => {
      if (state.busy) return;
      state.busy = true;
      setBtnsDisabled(true);
      try {
        const { header, messages } = await fetchFullChatData(target, chatId);
        if (messages.length === 0) { showToast('该存档暂无消息可导出', 'warn'); return; }
        const safeBase = sanitizeChatFileName(chatId) || 'chat';
        if (mode === 'jsonl') {
          const content = buildExportJsonl(target, messages, header);
          triggerDownloadFile(`${safeBase}.jsonl`, content, 'application/x-ndjson;charset=utf-8');
          showToast('已开始下载 .jsonl 备份', 'ok');
        } else {
          const txt = buildExportTxt(chatId, messages, getOpts());
          if (mode === 'copy') {
            const ok = await copyTextToClipboard(txt);
            showToast(ok ? '已复制洗净纯文本到剪贴板' : '复制失败，请尝试下载 .txt', ok ? 'ok' : 'err');
          } else {
            triggerDownloadFile(`${safeBase}.txt`, txt, 'text/plain;charset=utf-8');
            showToast('已开始下载洗净 .txt', 'ok');
          }
        }
      } catch (e) {
        showToast(`导出失败：${e?.message || '读取异常'}`, 'err');
      } finally {
        state.busy = false;
        setBtnsDisabled(false);
      }
    };

    btnTxt.addEventListener('click', () => runExport('txt'));
    btnCopy.addEventListener('click', () => runExport('copy'));
    btnJsonl.addEventListener('click', () => runExport('jsonl'));
  }

  function openBatchExportModal() {
    const count = state.selectedChats.size;
    const modal = createSubmodal(
      `📤 批量导出（已选 ${count} 份存档）`,
      `
        <label class="nnch-check-label"><input type="checkbox" id="nnch-bexp-skipsys" ${store.settings.exportSkipSystem ? 'checked' : ''}> 跳过系统消息</label>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-bexp-strip" ${store.settings.exportStripThink ? 'checked' : ''}> 过滤思维链 / 状态栏</label>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-bexp-floor" ${store.settings.exportWithFloor ? 'checked' : ''}> 附带楼层号</label>
        <button type="button" class="nnch-btn primary" id="nnch-bexp-merge-txt">📖 合并导出为 1 份洗净 .txt 合集</button>
        <button type="button" class="nnch-btn soft" id="nnch-bexp-each-txt">📄 逐个下载 .txt 文件</button>
      `,
      `<button type="button" class="nnch-btn" data-modal-close="1">关闭</button>`
    );

    const btnMerge = modal.querySelector('#nnch-bexp-merge-txt');
    const btnEach = modal.querySelector('#nnch-bexp-each-txt');
    const setBtnsDisabled = flag => {
      btnMerge.disabled = flag;
      btnEach.disabled = flag;
    };

    const readAndSaveOpts = () => {
      store.settings.exportSkipSystem = modal.querySelector('#nnch-bexp-skipsys').checked;
      store.settings.exportStripThink = modal.querySelector('#nnch-bexp-strip').checked;
      store.settings.exportWithFloor = modal.querySelector('#nnch-bexp-floor').checked;
      saveStore();
      return {
        skipSystem: store.settings.exportSkipSystem,
        stripThink: store.settings.exportStripThink,
        withFloor: store.settings.exportWithFloor
      };
    };

    const runBatch = async separate => {
      if (state.busy) return;
      state.busy = true;
      setBtnsDisabled(true);
      const opts = readAndSaveOpts();
      try {
        const chunks = [];
        let downloaded = 0;
        for (const selKey of state.selectedChats) {
          const [ck, cid] = selKey.split('|||');
          const target = findTargetByKey(ck);
          if (!target || !cid) continue;
          const msgs = await fetchFullChatMessages(target, cid);
          const txt = buildExportTxt(`${target.name} · ${cid}`, msgs, opts);
          if (separate) {
            const safeBase = sanitizeChatFileName(`${target.name}_${cid}`) || 'chat';
            triggerDownloadFile(`${safeBase}.txt`, txt, 'text/plain;charset=utf-8');
            downloaded += 1;
            await new Promise(r => setTimeout(r, 180));
          } else {
            chunks.push(txt);
          }
        }
        if (separate) {
          if (downloaded === 0) { showToast('没有可导出的存档内容', 'warn'); return; }
          closeSubmodal();
          showToast(`已触发逐个下载 ${downloaded} 份 .txt`, 'ok');
        } else {
          if (chunks.length === 0) { showToast('没有可导出的存档内容', 'warn'); return; }
          const stamp = new Date().toISOString().slice(0, 10);
          triggerDownloadFile(`ningchat-合集-${stamp}.txt`, chunks.join('\n\n'), 'text/plain;charset=utf-8');
          closeSubmodal();
          showToast(`已导出 ${chunks.length} 份存档合集`, 'ok');
        }
      } catch (e) {
        showToast(`批量导出失败：${e?.message || '未知错误'}`, 'err');
      } finally {
        state.busy = false;
        setBtnsDisabled(false);
      }
    };

    btnMerge.addEventListener('click', () => runBatch(false));
    btnEach.addEventListener('click', () => runBatch(true));
  }

  function openSettingsModal() {
    const legacyTb = detectLegacyNnpsTagBook();
    const themeOptions = [
      { id: 'glass-dark', name: '深色毛玻璃' },
      { id: 'glass-ice', name: '冰川毛玻璃' },
      { id: 'glass-ios26', name: 'iOS26 毛玻璃' },
      { id: 'dark', name: '纯暗色' },
      { id: 'light', name: '纯亮色' }
    ];
    const restoreOptions = [
      { id: 'banner', name: '顶部横幅提示（推荐）' },
      { id: 'auto', name: '全自动静默还原' },
      { id: 'off', name: '关闭提醒' }
    ];
    const fabStyleOptions = [
      { id: 'strip', name: '极细边条' },
      { id: 'ufo', name: '半透明飞船' }
    ];
    const clickModeOptions = [
      { id: 'menu', name: '完整总控舱' },
      { id: 'mini', name: '极简 6 格快开' },
      { id: 'quick', name: '直达常用插件' }
    ];

    const modal = createSubmodal(
      '⚙️ 外观、飞船与 0-Key 备份',
      `
        <div class="nnch-label">🎨 共享主题（同步宁宁全家桶）</div>
        <div class="nnch-pill-group" data-pill-group="theme">
          ${themeOptions.map(o => `<button type="button" class="nnch-pill-btn${appearance.theme === o.id ? ' active' : ''}" data-set-theme="${o.id}">${escapeHtml(o.name)}</button>`).join('')}
        </div>
        <div class="nnch-row-between">
          <span class="nnch-label">毛玻璃透明度（<span id="nnch-set-op-val">${Math.round(appearance.glassOpacity * 100)}</span>%）</span>
          <input type="range" id="nnch-set-opacity" min="0.15" max="0.90" step="0.01" value="${appearance.glassOpacity}" style="width:55%;">
        </div>
        <div class="nnch-row-between">
          <span class="nnch-label">毛玻璃模糊度（<span id="nnch-set-bl-val">${appearance.glassBlur}</span>px）</span>
          <input type="range" id="nnch-set-blur" min="0" max="40" step="1" value="${appearance.glassBlur}" style="width:55%;">
        </div>
        ${state.availableFonts.length ? `
          <div class="nnch-label">🔤 共享字体库（本插件独立记忆）</div>
          <div class="nnch-pill-group" data-pill-group="font">
            <button type="button" class="nnch-pill-btn${!store.settings.fontId ? ' active' : ''}" data-set-font="">系统默认字体</button>
            ${state.availableFonts.map(f => {
              const active = store.settings.fontId === f.id;
              return `<button type="button" class="nnch-pill-btn${active ? ' active' : ''}" data-set-font="${escapeHtml(f.id)}">${escapeHtml(f.name)}</button>`;
            }).join('')}
          </div>
          <div class="nnch-label">🔗 联动全家桶字体</div>
          <div class="nnch-pill-group" data-pill-group="syncSharedFont">
            <button type="button" class="nnch-pill-btn${!store.settings.syncSharedFont ? ' active' : ''}" data-set-syncfont="0">关（各用各的）</button>
            <button type="button" class="nnch-pill-btn${store.settings.syncSharedFont ? ' active' : ''}" data-set-syncfont="1">开（同步切换）</button>
          </div>
        ` : ''}
        <div class="nnch-label" style="margin-top:4px;">⚡ 切聊天时【预设+世界书】恢复方式</div>
        <div class="nnch-pill-group" data-pill-group="restore">
          ${restoreOptions.map(o => `<button type="button" class="nnch-pill-btn${store.settings.restoreMode === o.id ? ' active' : ''}" data-set-restore="${o.id}">${escapeHtml(o.name)}</button>`).join('')}
        </div>
        <div class="nnch-label" style="margin-top:4px;">🛸 悬浮入口设置（6件套共享协议）</div>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-set-ufo" ${ufoConfig.enabled ? 'checked' : ''}> 启用共享外星飞船（6件套合体入口）</label>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-set-ufo-hide" ${ufoConfig.hideSingleFabs ? 'checked' : ''}> 开启飞船时自动隐藏各插件独立悬浮球</label>
        <div class="nnch-label">🛸 小飞船形态</div>
        <div class="nnch-pill-group" data-pill-group="fabStyle">
          ${fabStyleOptions.map(o => `<button type="button" class="nnch-pill-btn${ufoConfig.fabStyle === o.id ? ' active' : ''}" data-set-fabstyle="${o.id}">${escapeHtml(o.name)}</button>`).join('')}
        </div>
        <div class="nnch-label">🛸 小飞船单击行为</div>
        <div class="nnch-pill-group" data-pill-group="clickMode">
          ${clickModeOptions.map(o => `<button type="button" class="nnch-pill-btn${ufoConfig.clickMode === o.id ? ' active' : ''}" data-set-clickmode="${o.id}">${escapeHtml(o.name)}</button>`).join('')}
        </div>
        <div class="nnch-label">🛸 小飞船默认打开插件</div>
        <div class="nnch-pill-group" data-pill-group="quickTarget">
          ${SUITE_PLUGINS.map(p => `<button type="button" class="nnch-pill-btn${ufoConfig.quickTarget === p.id ? ' active' : ''}" data-set-quicktarget="${p.id}">${escapeHtml(p.full)}</button>`).join('')}
        </div>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-set-hide-fab" ${store.settings.hideStandaloneFab ? 'checked' : ''}> 隐藏聊天管家独立悬浮球（仅用飞船或扩展菜单打开）</label>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-set-fab" ${store.settings.showStandaloneFab ? 'checked' : ''}> 强制显示聊天管家独立悬浮球</label>
        ${legacyTb ? `<button type="button" class="nnch-btn soft" id="nnch-import-legacy-btn">📥 一键导入旧版人设工坊标签记录</button>` : ''}
        <div class="nnch-label" style="margin-top:4px;">💾 0-Key 备份与还原（6件套对齐，绝不含 API Key）</div>
        <div class="nnch-row">
          <button type="button" class="nnch-btn sm soft" id="nnch-exp-bundle" style="flex:1;">📦 导出 6件套合体备份</button>
          <button type="button" class="nnch-btn sm" id="nnch-exp-single" style="flex:1;">💾 仅导出本插件</button>
        </div>
        <button type="button" class="nnch-btn" id="nnch-imp-backup">📂 导入备份 JSON</button>
        <input type="file" id="nnch-imp-file" accept=".json,application/json" style="display:none;">
        <div class="nnch-label" style="margin-top:4px;">🧹 本地存储空间排查</div>
        <button type="button" class="nnch-btn" id="nnch-storage-audit-btn">🔍 本地存储透视 & 分组安全清理</button>
      `,
      `<button type="button" class="nnch-btn primary" data-modal-close="1">完成</button>`
    );

    const setActivePill = (groupName, attrName, val) => {
      const grp = modal.querySelector(`[data-pill-group="${groupName}"]`);
      if (!grp) return;
      grp.querySelectorAll('.nnch-pill-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute(attrName) === val);
      });
    };

    modal.addEventListener('click', async e => {
      const themeBtn = e.target.closest('[data-set-theme]');
      if (themeBtn) {
        const val = themeBtn.getAttribute('data-set-theme');
        if (!val) return;
        appearance.theme = val;
        setActivePill('theme', 'data-set-theme', val);
        saveSharedAppearance();
        renderBody();
        return;
      }
      const fontBtn = e.target.closest('[data-set-font]');
      if (fontBtn) {
        const nextId = String(fontBtn.getAttribute('data-set-font') || '').trim();
        store.settings.fontId = nextId;
        saveStore();
        setActivePill('font', 'data-set-font', nextId);
        await applyActiveSharedFont();
        if (store.settings.syncSharedFont === true) {
          if (!nextId) {
            try { WIN.localStorage?.removeItem(SHARED_FONT_ACTIVE_KEY); } catch { /* ignore */ }
          } else {
            const matched = state.availableFonts.find(f => f.id === nextId);
            writeSharedJson(SHARED_FONT_ACTIVE_KEY, {
              id: nextId,
              name: matched ? matched.name : nextId,
              size: matched ? matched.size : 0,
              updatedAt: Date.now()
            });
          }
          try {
            WIN.dispatchEvent(new HOST_CUSTOM_EVENT(SHARED_FONT_EVENT, {
              detail: { source: SUITE_PLUGIN_ID, syncActive: true, id: nextId }
            }));
          } catch { /* ignore */ }
        }
        return;
      }
      const syncFontBtn = e.target.closest('[data-set-syncfont]');
      if (syncFontBtn) {
        const val = syncFontBtn.getAttribute('data-set-syncfont') === '1' ? '1' : '0';
        store.settings.syncSharedFont = val === '1';
        saveStore();
        setActivePill('syncSharedFont', 'data-set-syncfont', val);
        return;
      }
      const restoreBtn = e.target.closest('[data-set-restore]');
      if (restoreBtn) {
        const val = restoreBtn.getAttribute('data-set-restore');
        if (!val) return;
        store.settings.restoreMode = val;
        setActivePill('restore', 'data-set-restore', val);
        saveStore();
        return;
      }
      const styleBtn = e.target.closest('[data-set-fabstyle]');
      if (styleBtn) {
        const val = styleBtn.getAttribute('data-set-fabstyle') === 'strip' ? 'strip' : 'ufo';
        ufoConfig.fabStyle = val;
        setActivePill('fabStyle', 'data-set-fabstyle', val);
        saveSharedUfo();
        syncFloatingButtons();
        return;
      }
      const clickBtn = e.target.closest('[data-set-clickmode]');
      if (clickBtn) {
        const val = clickBtn.getAttribute('data-set-clickmode');
        if (!['menu', 'mini', 'quick'].includes(val)) return;
        ufoConfig.clickMode = val;
        setActivePill('clickMode', 'data-set-clickmode', val);
        saveSharedUfo();
        return;
      }
      const qtBtn = e.target.closest('[data-set-quicktarget]');
      if (qtBtn) {
        const val = normalizeSuiteTargetId(qtBtn.getAttribute('data-set-quicktarget'));
        ufoConfig.quickTarget = val;
        setActivePill('quickTarget', 'data-set-quicktarget', val);
        saveSharedUfo();
        return;
      }
    });

    modal.querySelector('#nnch-set-opacity').addEventListener('input', e => {
      appearance.glassOpacity = clampNum(e.target.value, 0.15, 0.90, 0.72);
      const vEl = modal.querySelector('#nnch-set-op-val');
      if (vEl) vEl.textContent = String(Math.round(appearance.glassOpacity * 100));
      saveSharedAppearance();
    });
    modal.querySelector('#nnch-set-blur').addEventListener('input', e => {
      appearance.glassBlur = clampNum(e.target.value, 0, 40, 18);
      const vEl = modal.querySelector('#nnch-set-bl-val');
      if (vEl) vEl.textContent = String(appearance.glassBlur);
      saveSharedAppearance();
    });

    const ufoHideChk = modal.querySelector('#nnch-set-ufo-hide');
    const hideFabChk = modal.querySelector('#nnch-set-hide-fab');
    const showFabChk = modal.querySelector('#nnch-set-fab');

    modal.querySelector('#nnch-set-ufo').addEventListener('change', e => {
      ufoConfig.enabled = e.target.checked;
      saveSharedUfo();
      syncFloatingButtons();
    });

    ufoHideChk.addEventListener('change', e => {
      ufoConfig.hideSingleFabs = e.target.checked;
      saveSharedUfo();
      syncFloatingButtons();
    });

    hideFabChk.addEventListener('change', e => {
      store.settings.hideStandaloneFab = e.target.checked;
      if (e.target.checked && store.settings.showStandaloneFab) {
        store.settings.showStandaloneFab = false;
        showFabChk.checked = false;
      }
      saveStore();
      syncFloatingButtons();
    });

    showFabChk.addEventListener('change', e => {
      store.settings.showStandaloneFab = e.target.checked;
      if (e.target.checked && store.settings.hideStandaloneFab) {
        store.settings.hideStandaloneFab = false;
        hideFabChk.checked = false;
      }
      saveStore();
      syncFloatingButtons();
    });

    modal.querySelector('#nnch-storage-audit-btn').addEventListener('click', () => {
      openStorageAuditModal();
    });

    const legBtn = modal.querySelector('#nnch-import-legacy-btn');
    if (legBtn) {
      legBtn.addEventListener('click', () => {
        const cnt = importLegacyNnpsTagBook();
        renderPanel();
        showToast(cnt > 0 ? `成功导入 ${cnt} 条旧标签记录` : '没有可导入的新记录', cnt > 0 ? 'ok' : 'warn');
      });
    }

    modal.querySelector('#nnch-exp-bundle').addEventListener('click', () => {
      const stamp = new Date().toISOString().slice(0, 10);
      triggerDownloadFile(`ning-suite-bundle-v2-${stamp}.json`, JSON.stringify(buildSuiteBundleV2(), null, 2), 'application/json;charset=utf-8');
      showToast('已导出 0-Key 合体备份', 'ok');
    });

    modal.querySelector('#nnch-exp-single').addEventListener('click', () => {
      const stamp = new Date().toISOString().slice(0, 10);
      triggerDownloadFile(`ningchat-backup-${stamp}.json`, JSON.stringify(store, null, 2), 'application/json;charset=utf-8');
      showToast('已导出聊天管家备份', 'ok');
    });

    const fileInput = modal.querySelector('#nnch-imp-file');
    modal.querySelector('#nnch-imp-backup').addEventListener('click', () => fileInput.click());
    fileInput.addEventListener('change', async () => {
      const f = fileInput.files && fileInput.files[0];
      if (!f) return;
      try {
        const txt = await f.text();
        const obj = JSON.parse(txt);
        const msg = importBackupPayload(obj);
        renderPanel();
        showToast(msg, 'ok');
      } catch (e) {
        showToast(`导入失败：${e?.message || '文件格式错误'}`, 'err');
      } finally {
        fileInput.value = '';
      }
    });
  }

  function isSystemLockedStorageKey(key) {
    const k = String(key || '');
    return SYSTEM_LOCKED_EXACT_KEYS.has(k) || SYSTEM_LOCKED_KEY_RE.test(k);
  }

  function isSensitiveStorageKey(key) {
    return SENSITIVE_PREVIEW_KEY_RE.test(String(key || ''));
  }

  function getProtectedPrefixes() {
    if (!Array.isArray(store.settings.protectedStoragePrefixes)) {
      store.settings.protectedStoragePrefixes = [...DEFAULT_PROTECTED_PREFIXES];
    }
    return store.settings.protectedStoragePrefixes;
  }

  function isUserProtectedStorageKey(key) {
    const k = String(key || '');
    return getProtectedPrefixes().some(p => p && (k === p || k.startsWith(p)));
  }

  function isStorageKeyLocked(key) {
    return isSystemLockedStorageKey(key) || isUserProtectedStorageKey(key);
  }

  function getCustomJunkPrefixes() {
    if (!Array.isArray(store.settings.customJunkPrefixes)) {
      store.settings.customJunkPrefixes = [];
    }
    return store.settings.customJunkPrefixes;
  }

  function isSafeJunkStorageKey(key) {
    const k = String(key || '');
    if (!k) return false;
    if (isStorageKeyLocked(k) || isSystemLockedStorageKey(k) || isSensitiveStorageKey(k)) return false;
    if (DEFAULT_SAFE_JUNK_PREFIXES.some(p => p && (k === p || k.startsWith(p)))) return true;
    return getCustomJunkPrefixes().some(p => p && (k === p || k.startsWith(p)));
  }

  function computeStorageUsageSnapshot() {
    let totalBytes = 0;
    try {
      const ls = WIN.localStorage;
      if (ls) {
        for (let i = 0; i < ls.length; i += 1) {
          const k = ls.key(i);
          if (!k) continue;
          const v = ls.getItem(k) || '';
          totalBytes += (k.length + v.length) * 2;
        }
      }
    } catch {
      // ignore
    }
    const totalKB = totalBytes / 1024;
    const quotaKB = totalKB > 5120 ? 10240 : 5120;
    const pct = Math.min(100, (totalKB / quotaKB) * 100);
    return { totalBytes, totalKB, quotaKB, pct };
  }

  function renderStorageWarnBanner() {
    const slot = DOC.getElementById('nnch-storage-warn-slot');
    if (!slot) return;
    const { pct } = computeStorageUsageSnapshot();
    if (pct >= 85) {
      slot.innerHTML = `
        <div class="nnch-banner" style="background:rgba(245,158,11,0.14);border-color:rgba(245,158,11,0.42);">
          <span>⚠️ 浏览器存储已用 <strong>${pct.toFixed(0)}%</strong>（快满了）</span>
          <button type="button" class="nnch-btn sm primary" data-act="open-storage-audit">🧹 一键清垃圾</button>
        </div>
      `;
    } else {
      slot.innerHTML = '';
    }
  }

  function deriveStoragePrefix(key) {
    const k = String(key || '');
    const m = k.match(/^([^:_\-]+(?:[:_\-][^:_\-]+)?)/);
    return m ? m[1] : k.slice(0, 24);
  }

  function redactSecretsForPreview(str) {
    return String(str || '')
      .replace(/sk-[A-Za-z0-9_-]{10,}/g, 'sk-***')
      .replace(/Bearer\s+\S+/gi, 'Bearer ***')
      .replace(/"(api[_-]?key|token|secret|password|authorization)"\s*:\s*"[^"]*"/gi, '"$1":"***"');
  }

  function buildStorageItemSummary(key, rawVal) {
    if (isSensitiveStorageKey(key)) {
      return {
        blocked: true,
        summary: '🔒 检测到敏感密钥/认证类存储键，已禁止透视与导出。',
        preview: ''
      };
    }
    const raw = String(rawVal || '');
    const bytes = raw.length * 2;
    const LARGE_LIMIT = 40 * 1024;
    if (bytes > LARGE_LIMIT) {
      const head = raw.slice(0, 3000);
      const flags = [];
      if (/data:image\//i.test(head)) flags.push('含 data:image 图片');
      if (/https?:\/\//i.test(head)) flags.push('含 http 链接');
      if (/<[a-z][\s\S]*>/i.test(head)) flags.push('含 HTML 标签');
      const keyHints = Array.from(head.matchAll(/"([A-Za-z0-9_\-]{2,28})"\s*:/g))
        .slice(0, 8)
        .map(m => m[1]);
      const uniqHints = Array.from(new Set(keyHints));
      const summary = [
        `体积较大（${(bytes / 1024).toFixed(1)} KB > 40 KB），已跳过整串 JSON.parse 防手机卡死`,
        flags.length ? `特征：${flags.join('、')}` : '',
        uniqHints.length ? `头部字段：${uniqHints.join(', ')}` : ''
      ].filter(Boolean).join('；');
      return {
        blocked: false,
        summary,
        preview: redactSecretsForPreview(head) + (raw.length > 3000 ? '\n...（仅显示前 3000 字符）' : '')
      };
    }

    let summary = '纯文本数据';
    const trimmed = raw.trim();
    if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          const sample = parsed.slice(0, 2).map(x => {
            const s = typeof x === 'string' ? x : JSON.stringify(x);
            return String(s || '').slice(0, 120);
          });
          summary = `JSON 数组（共 ${parsed.length} 项）` + (sample.length ? `；前 2 项：${redactSecretsForPreview(sample.join(' | '))}` : '');
        } else if (parsed && typeof parsed === 'object') {
          const keys = Object.keys(parsed);
          const sample = keys.slice(0, 2).map(k2 => {
            const v2 = parsed[k2];
            const s = typeof v2 === 'string' ? v2 : JSON.stringify(v2);
            return `${k2}=${String(s || '').slice(0, 80)}`;
          });
          summary = `JSON 对象（${keys.length} 个顶层键：${keys.slice(0, 10).join(', ')}${keys.length > 10 ? '...' : ''}）` +
            (sample.length ? `；示例：${redactSecretsForPreview(sample.join(' | '))}` : '');
        }
      } catch {
        summary = '类 JSON 文本（未通过标准解析）';
      }
    }
    return {
      blocked: false,
      summary,
      preview: redactSecretsForPreview(raw.slice(0, 3000)) + (raw.length > 3000 ? '\n...（已截断）' : '')
    };
  }

  function openStorageAuditModal() {
    let viewMode = 'top';
    let inspectedKey = '';

    const scanStorage = () => {
      const rows = [];
      let totalBytes = 0;
      try {
        const ls = WIN.localStorage;
        if (ls) {
          for (let i = 0; i < ls.length; i += 1) {
            const k = ls.key(i);
            if (!k) continue;
            const v = ls.getItem(k) || '';
            const bytes = (k.length + v.length) * 2;
            totalBytes += bytes;
            rows.push({ key: k, bytes });
          }
        }
      } catch {
        // ignore
      }
      rows.sort((a, b) => b.bytes - a.bytes);
      const groupMap = new Map();
      rows.forEach(r => {
        const prefix = deriveStoragePrefix(r.key);
        if (!groupMap.has(prefix)) {
          groupMap.set(prefix, { prefix, count: 0, bytes: 0, keys: [], sampleKey: r.key });
        }
        const g = groupMap.get(prefix);
        g.count += 1;
        g.bytes += r.bytes;
        g.keys.push(r.key);
      });
      const groups = Array.from(groupMap.values()).sort((a, b) => b.bytes - a.bytes);
      return { totalBytes, rows, top: rows.slice(0, 30), groups, totalKeys: rows.length };
    };

    const renderInspectBox = () => {
      if (!inspectedKey) return '';
      let rawVal = '';
      try { rawVal = WIN.localStorage?.getItem(inspectedKey) || ''; } catch { rawVal = ''; }
      const bytes = (inspectedKey.length + rawVal.length) * 2;
      const info = buildStorageItemSummary(inspectedKey, rawVal);
      return `
        <div class="nnch-card" style="border-color:var(--nn-accent);gap:6px;">
          <div class="nnch-row-between">
            <strong style="font-size:12.5px;">👁️ 透视详情（${(bytes / 1024).toFixed(1)} KB）</strong>
            <button type="button" class="nnch-btn sm" data-audit-close-inspect="1">收起</button>
          </div>
          <div style="font-size:12px;word-break:break-all;font-weight:700;">${escapeHtml(inspectedKey)}</div>
          <div class="nnch-label">${escapeHtml(info.summary)}</div>
          ${!info.blocked ? `<pre style="margin:0;padding:8px;border-radius:8px;background:var(--nn-input-bg);font-size:11.5px;line-height:1.45;max-height:200px;overflow:auto;white-space:pre-wrap;word-break:break-all;">${escapeHtml(info.preview || '（空内容）')}</pre>` : ''}
        </div>
      `;
    };

    const renderAuditHtml = () => {
      const { totalBytes, rows, top, groups, totalKeys } = scanStorage();
      const totalKB = totalBytes / 1024;
      const quotaKB = totalKB > 5120 ? 10240 : 5120;
      const quotaBytes = quotaKB * 1024;
      const pct = Math.min(100, (totalBytes / quotaBytes) * 100);
      const barColor = pct >= 85 ? '#ef4444' : (pct >= 65 ? '#f59e0b' : 'var(--nn-accent)');

      const junkRows = rows.filter(r => isSafeJunkStorageKey(r.key));
      const junkCount = junkRows.length;
      const junkBytes = junkRows.reduce((sum, r) => sum + r.bytes, 0);
      const junkKB = (junkBytes / 1024).toFixed(1);
      const customJunkList = getCustomJunkPrefixes();

      let listHtml = '';
      if (viewMode === 'top') {
        listHtml = top.length === 0
          ? '<div class="nnch-empty">未能读取 localStorage 数据</div>'
          : top.map((r, idx) => {
              const kb = (r.bytes / 1024).toFixed(1);
              const rPct = ((r.bytes / quotaBytes) * 100).toFixed(2);
              const sysLock = isSystemLockedStorageKey(r.key);
              const usrLock = isUserProtectedStorageKey(r.key);
              const locked = sysLock || usrLock;
              const sens = isSensitiveStorageKey(r.key);
              return `
                <div class="nnch-card" style="padding:8px 10px;gap:6px;">
                  <div class="nnch-row-between">
                    <span style="font-size:12px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escapeHtml(r.key)}">#${idx + 1} ${escapeHtml(r.key)}</span>
                    <span style="font-size:11.5px;color:var(--nn-fg-muted);flex-shrink:0;">${kb} KB (${rPct}%)</span>
                  </div>
                  <div class="nnch-row" style="justify-content:space-between;">
                    <div class="nnch-row">
                      ${locked ? `<span class="nnch-tag-pill" style="background:rgba(148,163,184,0.2);color:var(--nn-fg-muted);">🔒 ${sysLock ? '系统锁定' : '已保护'}</span>` : ''}
                      ${!sens ? `<button type="button" class="nnch-btn sm" data-audit-inspect="${escapeHtml(r.key)}">👁️ 查看</button>` : ''}
                      ${!sens ? `<button type="button" class="nnch-btn sm" data-audit-backup="${escapeHtml(r.key)}">📥 备份</button>` : ''}
                      ${!sysLock ? `<button type="button" class="nnch-btn sm" data-audit-lock="${escapeHtml(r.key)}">${usrLock ? '🔓 解锁' : '🔒 加锁'}</button>` : ''}
                    </div>
                    ${!locked ? `<button type="button" class="nnch-btn sm danger" data-audit-del-one="${escapeHtml(r.key)}">🗑️ 清理</button>` : ''}
                  </div>
                </div>
              `;
            }).join('');
      } else {
        listHtml = groups.slice(0, 40).map((g, idx) => {
          const kb = (g.bytes / 1024).toFixed(1);
          const gPct = ((g.bytes / quotaBytes) * 100).toFixed(2);
          const anyLocked = g.keys.some(k => isStorageKeyLocked(k));
          const allSysLocked = g.keys.every(k => isSystemLockedStorageKey(k));
          const usrLock = getProtectedPrefixes().some(
            p => p && (p === g.prefix || g.prefix.startsWith(p) || p.startsWith(g.prefix))
          );
          const inCustomJunk = customJunkList.includes(g.prefix);
          const allDefaultJunk = !anyLocked && g.keys.length > 0 && g.keys.every(
            k => DEFAULT_SAFE_JUNK_PREFIXES.some(p => p && (k === p || k.startsWith(p)))
          );
          return `
            <div class="nnch-card" style="padding:8px 10px;gap:6px;">
              <div class="nnch-row-between">
                <span style="font-size:12px;font-weight:700;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escapeHtml(g.prefix)}">#${idx + 1} ${escapeHtml(g.prefix)}*（${g.count} 条）</span>
                <span style="font-size:11.5px;color:var(--nn-fg-muted);flex-shrink:0;">${kb} KB (${gPct}%)</span>
              </div>
              <div class="nnch-row" style="justify-content:space-between;">
                <div class="nnch-row">
                  ${anyLocked ? '<span class="nnch-tag-pill" style="background:rgba(148,163,184,0.2);color:var(--nn-fg-muted);">🔒 含保护项</span>' : ''}
                  ${!isSensitiveStorageKey(g.sampleKey) ? `<button type="button" class="nnch-btn sm" data-audit-inspect="${escapeHtml(g.sampleKey)}">👁️ 看示例</button>` : ''}
                  ${!allSysLocked ? `<button type="button" class="nnch-btn sm" data-audit-lock-prefix="${escapeHtml(g.prefix)}">${usrLock ? '🔓 解锁组' : '🔒 锁整组'}</button>` : ''}
                  ${!anyLocked ? (allDefaultJunk && !inCustomJunk
                    ? '<span class="nnch-tag-pill" style="background:rgba(34,197,94,0.16);color:#22c55e;">✓ 内置常清</span>'
                    : `<button type="button" class="nnch-btn sm${inCustomJunk ? ' soft' : ''}" data-audit-toggle-junk-prefix="${escapeHtml(g.prefix)}">${inCustomJunk ? '✓ 已加常清' : '🧹 常清'}</button>`) : ''}
                </div>
                ${!anyLocked ? `<button type="button" class="nnch-btn sm danger" data-audit-del-group="${escapeHtml(g.prefix)}">🗑️ 清理整组</button>` : ''}
              </div>
            </div>
          `;
        }).join('');
      }

      return `
        <div class="nnch-card" style="padding:10px 12px;gap:6px;">
          <div class="nnch-row-between">
            <strong style="font-size:13px;">已用 ${totalKB.toFixed(1)} KB / ${quotaKB} KB</strong>
            <span class="nnch-label">共 ${totalKeys} 项 · ${pct.toFixed(1)}%</span>
          </div>
          <div style="width:100%;height:8px;border-radius:99px;background:var(--nn-input-bg);overflow:hidden;">
            <div style="width:${pct.toFixed(1)}%;height:100%;background:${barColor};border-radius:99px;"></div>
          </div>
          <div class="nnch-tabs" style="padding:4px 0 0;">
            <button type="button" class="nnch-tab${viewMode === 'top' ? ' active' : ''}" data-audit-view="top">📄 单条 Top 30</button>
            <button type="button" class="nnch-tab${viewMode === 'group' ? ' active' : ''}" data-audit-view="group">📦 按前缀分组</button>
          </div>
        </div>
        <div class="nnch-card" style="padding:10px 12px;gap:6px;">
          ${junkCount > 0
            ? `<button type="button" class="nnch-btn primary" data-audit-clean-junk="1" style="width:100%;">🧹 一键安全清理垃圾（共 ${junkCount} 条 · 约 ${junkKB} KB）</button>`
            : `<button type="button" class="nnch-btn" disabled style="width:100%;opacity:0.65;">✨ 暂无可安全清理的已知垃圾缓存</button>`}
          <div class="nnch-label" style="font-size:11px;">仅清理已确认无害的缓存/历史/统计，绝不碰 🔒 集邮册与宁宁全家桶数据</div>
        </div>
        ${renderInspectBox()}
        <div style="display:flex;flex-direction:column;gap:6px;">${listHtml}</div>
      `;
    };

    const modal = createSubmodal(
      '🔍 本地存储透视 & 分组安全清理',
      `<div id="nnch-audit-body" style="display:flex;flex-direction:column;gap:8px;">${renderAuditHtml()}</div>`,
      `
        <button type="button" class="nnch-btn" id="nnch-audit-back">← 返回设置</button>
        <button type="button" class="nnch-btn primary" data-modal-close="1">关闭</button>
      `
    );

    const auditBody = modal.querySelector('#nnch-audit-body');
    const refreshAudit = () => { auditBody.innerHTML = renderAuditHtml(); };

    auditBody.addEventListener('click', e => {
      const viewBtn = e.target.closest('[data-audit-view]');
      if (viewBtn) {
        viewMode = viewBtn.getAttribute('data-audit-view') === 'group' ? 'group' : 'top';
        refreshAudit();
        return;
      }
      if (e.target.closest('[data-audit-close-inspect]')) {
        inspectedKey = '';
        refreshAudit();
        return;
      }
      const inspBtn = e.target.closest('[data-audit-inspect]');
      if (inspBtn) {
        inspectedKey = inspBtn.getAttribute('data-audit-inspect') || '';
        refreshAudit();
        return;
      }
      const cleanJunkBtn = e.target.closest('[data-audit-clean-junk]');
      if (cleanJunkBtn) {
        const { rows } = scanStorage();
        const targets = rows.filter(r => isSafeJunkStorageKey(r.key));
        if (targets.length === 0) {
          showToast('暂无可安全清理的已知垃圾缓存', 'ok');
          refreshAudit();
          return;
        }
        const totalBytes = targets.reduce((s, r) => s + r.bytes, 0);
        const totalKB = (totalBytes / 1024).toFixed(1);
        const grpMap = new Map();
        targets.forEach(r => {
          const p = deriveStoragePrefix(r.key);
          const cur = grpMap.get(p) || { count: 0, bytes: 0 };
          cur.count += 1;
          cur.bytes += r.bytes;
          grpMap.set(p, cur);
        });
        const grpLines = Array.from(grpMap.entries())
          .sort((a, b) => b[1].bytes - a[1].bytes)
          .slice(0, 6)
          .map(([p, info]) => `· ${p}*（${info.count} 条，${(info.bytes / 1024).toFixed(1)} KB）`);
        if (grpMap.size > 6) grpLines.push(`· 以及其余 ${grpMap.size - 6} 组...`);
        const msg = `确定一键清理以下无害缓存吗？（共 ${targets.length} 条，预计释放约 ${totalKB} KB）\n\n${grpLines.join('\n')}\n\n🔒 已加锁项、集邮册与宁宁全家桶核心数据会自动跳过。`;
        if (typeof WIN.confirm === 'function' && !WIN.confirm(msg)) {
          return;
        }
        let removed = 0;
        let freedBytes = 0;
        targets.forEach(r => {
          if (isStorageKeyLocked(r.key) || isSystemLockedStorageKey(r.key) || isSensitiveStorageKey(r.key)) return;
          try {
            WIN.localStorage?.removeItem(r.key);
            if (inspectedKey === r.key) inspectedKey = '';
            removed += 1;
            freedBytes += r.bytes;
          } catch { /* ignore */ }
        });
        showToast(`已安全清理 ${removed} 条垃圾缓存（释放约 ${(freedBytes / 1024).toFixed(1)} KB）`, 'ok');
        refreshAudit();
        renderStorageWarnBanner();
        return;
      }
      const toggleJunkBtn = e.target.closest('[data-audit-toggle-junk-prefix]');
      if (toggleJunkBtn) {
        const prefix = toggleJunkBtn.getAttribute('data-audit-toggle-junk-prefix');
        if (!prefix || isSystemLockedStorageKey(prefix) || isSensitiveStorageKey(prefix)) return;
        const list = getCustomJunkPrefixes();
        const idx = list.indexOf(prefix);
        if (idx >= 0) {
          list.splice(idx, 1);
          showToast(`已移出常清名单：${prefix}*`, 'ok');
        } else {
          list.push(prefix);
          showToast(`已加入常清名单：${prefix}*`, 'ok');
        }
        saveStore();
        refreshAudit();
        return;
      }
      const bakBtn = e.target.closest('[data-audit-backup]');
      if (bakBtn) {
        const key = bakBtn.getAttribute('data-audit-backup');
        if (!key || isSensitiveStorageKey(key)) return;
        const val = WIN.localStorage?.getItem(key) || '';
        const trimmed = val.trim();
        let isJson = false;
        if (val.length > 40 * 1024) {
          isJson = (trimmed.startsWith('{') && trimmed.endsWith('}')) ||
            (trimmed.startsWith('[') && trimmed.endsWith(']'));
        } else if (trimmed.startsWith('{') || trimmed.startsWith('[')) {
          try { JSON.parse(trimmed); isJson = true; } catch { isJson = false; }
        }
        const safeName = sanitizeChatFileName(key) || 'storage_item';
        triggerDownloadFile(
          `${safeName}.${isJson ? 'json' : 'txt'}`,
          val,
          isJson ? 'application/json;charset=utf-8' : 'text/plain;charset=utf-8'
        );
        showToast(`已导出备份：${safeName}.${isJson ? 'json' : 'txt'}`, 'ok');
        return;
      }
      const lockBtn = e.target.closest('[data-audit-lock], [data-audit-lock-prefix]');
      if (lockBtn) {
        if (lockBtn.hasAttribute('data-audit-lock')) {
          const targetKey = lockBtn.getAttribute('data-audit-lock');
          if (!targetKey || isSystemLockedStorageKey(targetKey)) return;
          const isCurrentlyLocked = isUserProtectedStorageKey(targetKey);
          if (isCurrentlyLocked) {
            store.settings.protectedStoragePrefixes = getProtectedPrefixes().filter(
              p => !(p && (targetKey === p || targetKey.startsWith(p)))
            );
            showToast(`已解锁：${targetKey}（现在可点击 🗑️ 清理）`, 'ok');
          } else {
            const list = getProtectedPrefixes();
            if (!list.includes(targetKey)) list.push(targetKey);
            showToast(`已加锁保护：${targetKey}`, 'ok');
          }
        } else {
          const targetPrefix = lockBtn.getAttribute('data-audit-lock-prefix');
          if (!targetPrefix || isSystemLockedStorageKey(targetPrefix)) return;
          const isGroupLocked = getProtectedPrefixes().some(
            p => p && (p === targetPrefix || targetPrefix.startsWith(p) || p.startsWith(targetPrefix))
          );
          if (isGroupLocked) {
            store.settings.protectedStoragePrefixes = getProtectedPrefixes().filter(
              p => !(p && (p === targetPrefix || targetPrefix.startsWith(p) || p.startsWith(targetPrefix)))
            );
            showToast(`已解锁整组：${targetPrefix}*`, 'ok');
          } else {
            const list = getProtectedPrefixes();
            if (!list.includes(targetPrefix)) list.push(targetPrefix);
            showToast(`已加锁保护整组：${targetPrefix}*`, 'ok');
          }
        }
        saveStore();
        refreshAudit();
        return;
      }
      const delOne = e.target.closest('[data-audit-del-one]');
      if (delOne) {
        const key = delOne.getAttribute('data-audit-del-one');
        if (!key || isStorageKeyLocked(key)) return;
        const v = WIN.localStorage?.getItem(key) || '';
        const kb = (((key.length + v.length) * 2) / 1024).toFixed(1);
        if (typeof WIN.confirm === 'function' && !WIN.confirm(`确定清理键「${key}」（共 1 条，约 ${kb} KB）吗？删除后无法恢复。`)) {
          return;
        }
        try {
          WIN.localStorage?.removeItem(key);
          if (inspectedKey === key) inspectedKey = '';
          showToast(`已清理：${key}`, 'ok');
          refreshAudit();
          renderStorageWarnBanner();
        } catch (err) {
          showToast(`清理失败：${err?.message || '未知错误'}`, 'err');
        }
        return;
      }
      const delGrp = e.target.closest('[data-audit-del-group]');
      if (delGrp) {
        const prefix = delGrp.getAttribute('data-audit-del-group');
        if (!prefix) return;
        const { groups } = scanStorage();
        const g = groups.find(x => x.prefix === prefix);
        if (!g) return;
        const deletable = g.keys.filter(k => !isStorageKeyLocked(k));
        if (deletable.length === 0) { showToast('该组均受保护，不可删除', 'warn'); return; }
        const kb = (g.bytes / 1024).toFixed(1);
        if (typeof WIN.confirm === 'function' && !WIN.confirm(`确定清理前缀组「${prefix}*」（共 ${deletable.length} 条，约 ${kb} KB）吗？核心配置与已加锁项会自动跳过。`)) {
          return;
        }
        let removed = 0;
        deletable.forEach(k => {
          if (isStorageKeyLocked(k)) return;
          try {
            WIN.localStorage?.removeItem(k);
            if (inspectedKey === k) inspectedKey = '';
            removed += 1;
          } catch { /* ignore */ }
        });
        showToast(`已清理 ${removed} 条缓存`, 'ok');
        refreshAudit();
        renderStorageWarnBanner();
      }
    });

    modal.querySelector('#nnch-audit-back').addEventListener('click', () => {
      openSettingsModal();
    });
  }
  function buildHighlightedSnippetHtml(text, keyword, radius) {
    const raw = String(text || '').replace(/\s+/g, ' ').trim();
    const q = String(keyword || '').trim();
    if (!raw || !q) return escapeHtml(raw.slice(0, 90));
    const lowerRaw = raw.toLowerCase();
    const lowerQ = q.toLowerCase();
    const idx = lowerRaw.indexOf(lowerQ);
    if (idx === -1) return escapeHtml(raw.slice(0, 90));
    const pad = radius || 35;
    const start = Math.max(0, idx - pad);
    const end = Math.min(raw.length, idx + q.length + pad);
    const before = (start > 0 ? '…' : '') + raw.slice(start, idx);
    const matched = raw.slice(idx, idx + q.length);
    const after = raw.slice(idx + q.length, end) + (end < raw.length ? '…' : '');
    return `${escapeHtml(before)}<mark class="nnch-hl">${escapeHtml(matched)}</mark>${escapeHtml(after)}`;
  }

  function openPlotSearchModal(target) {
    const cachedChats = state.charChatsCache.get(target.charKey) || [];
    const totalChats = cachedChats.length;
    const myRunBase = ++state.plotSearchRunId;
    let scanning = false;
    let aborted = false;
    let composing = false;

    const modal = createSubmodal(
      `🔎 跨存档搜台词/剧情 · ${target.name}`,
      `
        <div class="nnch-search-row">
          <input type="search" id="nnch-plot-q" class="nnch-input" placeholder="输入台词、道具、副本名或关键词..." autocomplete="off">
          <button type="button" class="nnch-btn sm primary" id="nnch-plot-go" style="flex-shrink:0;">🔎 扫描</button>
          <button type="button" class="nnch-btn sm danger" id="nnch-plot-stop" style="flex-shrink:0;display:none;">⏹ 停止</button>
        </div>
        <div class="nnch-plot-progress-wrap" id="nnch-plot-prog-wrap" style="display:none;">
          <div class="nnch-row-between">
            <span class="nnch-label" id="nnch-plot-status">准备扫描...</span>
            <span class="nnch-label" id="nnch-plot-count"></span>
          </div>
          <div class="nnch-plot-bar-track"><div class="nnch-plot-bar-fill" id="nnch-plot-bar"></div></div>
        </div>
        <div class="nnch-plot-results" id="nnch-plot-results">
          <div class="nnch-empty">共 ${totalChats} 份存档可扫描。<br>输入关键词后点击「🔎 扫描」，全程只读绝不修改聊天记录。</div>
        </div>
      `,
      `<button type="button" class="nnch-btn primary" data-modal-close="1">关闭</button>`
    );

    const qInput = modal.querySelector('#nnch-plot-q');
    const goBtn = modal.querySelector('#nnch-plot-go');
    const stopBtn = modal.querySelector('#nnch-plot-stop');
    const progWrap = modal.querySelector('#nnch-plot-prog-wrap');
    const statusEl = modal.querySelector('#nnch-plot-status');
    const countEl = modal.querySelector('#nnch-plot-count');
    const barEl = modal.querySelector('#nnch-plot-bar');
    const resultsEl = modal.querySelector('#nnch-plot-results');

    const cancelScan = () => {
      aborted = true;
      state.plotSearchRunId += 1;
      scanning = false;
      if (stopBtn) stopBtn.style.display = 'none';
      if (goBtn) goBtn.disabled = false;
    };

    const origCloseClick = e => {
      if (e.target.closest('[data-modal-close="1"]') || e.target === modal) {
        cancelScan();
      }
    };
    modal.addEventListener('click', origCloseClick, true);

    qInput.addEventListener('compositionstart', () => { composing = true; });
    qInput.addEventListener('compositionend', () => { composing = false; });
    qInput.addEventListener('keydown', e => {
      if (e.key === 'Enter' && !composing) {
        e.preventDefault();
        runScan();
      }
    });

    stopBtn.addEventListener('click', () => {
      aborted = true;
      statusEl.textContent = '已手动停止扫描';
      stopBtn.style.display = 'none';
      goBtn.disabled = false;
    });

    resultsEl.addEventListener('click', async e => {
      const jumpBtn = e.target.closest('[data-plot-jump]');
      if (!jumpBtn) return;
      const cid = jumpBtn.getAttribute('data-plot-jump');
      if (!cid) return;
      cancelScan();
      closeSubmodal();
      await openTargetChat(target, cid);
    });

    async function runScan() {
      const kw = String(qInput.value || '').trim();
      if (!kw) {
        showToast('请先输入要搜索的关键词', 'warn');
        return;
      }
      if (totalChats === 0) {
        showToast('当前角色暂无可扫描的存档', 'warn');
        return;
      }
      const thisRun = ++state.plotSearchRunId;
      scanning = true;
      aborted = false;
      goBtn.disabled = true;
      stopBtn.style.display = '';
      progWrap.style.display = '';
      resultsEl.innerHTML = '';

      const kwLower = kw.toLowerCase();
      const PER_CHAT_CAP = 50;
      let totalHits = 0;
      let matchedChats = 0;
      let failedChats = 0;

      for (let i = 0; i < cachedChats.length; i++) {
        if (aborted || state.destroyed || !modal.isConnected || state.plotSearchRunId !== thisRun) break;
        const item = cachedChats[i];
        const cid = item.chatId;
        const pct = Math.round(((i + 1) / totalChats) * 100);
        statusEl.textContent = `扫描中 ${i + 1}/${totalChats}…`;
        countEl.textContent = `已命中 ${totalHits} 条`;
        barEl.style.width = `${pct}%`;

        try {
          const { messages } = await fetchFullChatData(target, cid);
          if (aborted || state.destroyed || !modal.isConnected || state.plotSearchRunId !== thisRun) break;
          const hits = [];
          let extraHits = 0;
          for (let mIdx = 0; mIdx < messages.length; mIdx++) {
            const msg = messages[mIdx];
            const rawText = String(msg?.mes || '');
            if (!rawText) continue;
            if (rawText.toLowerCase().includes(kwLower)) {
              if (hits.length < PER_CHAT_CAP) {
                const speaker = msg.name || (msg.is_user ? '{{user}}' : (target.name || '{{char}}'));
                hits.push({
                  floor: mIdx + 1,
                  isUser: Boolean(msg.is_user),
                  speaker,
                  snippetHtml: buildHighlightedSnippetHtml(rawText, kw, 35)
                });
              } else {
                extraHits += 1;
              }
            }
          }
          if (hits.length > 0) {
            matchedChats += 1;
            totalHits += hits.length + extraHits;
            countEl.textContent = `已命中 ${totalHits} 条`;
            const grp = DOC.createElement('div');
            grp.className = 'nnch-plot-group';
            grp.innerHTML = `
              <div class="nnch-plot-group-head">
                <span style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1;" title="${escapeHtml(cid)}">💬 ${escapeHtml(cid)}（${hits.length + extraHits} 条）</span>
                <button type="button" class="nnch-btn sm soft" data-plot-jump="${escapeHtml(cid)}" style="flex-shrink:0;">📂 切到该存档</button>
              </div>
              <div class="nnch-plot-hit-list">
                ${hits.map(h => `
                  <div class="nnch-plot-hit">
                    <div class="nnch-plot-hit-meta">
                      <span><strong>#${h.floor}楼</strong> · ${h.isUser ? '👤' : '🎭'} ${escapeHtml(h.speaker)}</span>
                      <button type="button" class="nnch-btn sm" data-plot-jump="${escapeHtml(cid)}" style="min-height:26px;padding:0 8px;font-size:11px;">📂 切到该存档</button>
                    </div>
                    <div class="nnch-plot-snippet">${h.snippetHtml}</div>
                  </div>
                `).join('')}
                ${extraHits > 0 ? `<div class="nnch-label" style="text-align:center;">该存档另有 ${extraHits} 条命中已折叠</div>` : ''}
              </div>
            `;
            resultsEl.appendChild(grp);
          }
        } catch {
          failedChats += 1;
        }
        await new Promise(r => setTimeout(r, 0));
      }

      if (modal.isConnected && state.plotSearchRunId === thisRun) {
        scanning = false;
        goBtn.disabled = false;
        stopBtn.style.display = 'none';
        if (!aborted) {
          barEl.style.width = '100%';
          statusEl.textContent = `扫描完成（${totalChats} 档，命中 ${matchedChats} 档 / ${totalHits} 条${failedChats ? `，${failedChats} 档跳过` : ''}）`;
          if (totalHits === 0) {
            resultsEl.innerHTML = `<div class="nnch-empty">在 ${totalChats} 份存档中未找到包含「${escapeHtml(kw)}」的台词或剧情。</div>`;
          }
        }
      }
    }

    goBtn.addEventListener('click', runScan);
    if (myRunBase && qInput) {
      try { qInput.focus({ preventScroll: true }); } catch { /* ignore */ }
    }
  }

  function attachDraggable(el, onTap, onMoveEnd, options) {
    const opts = options || {};
    const threshold = typeof opts.threshold === 'number' ? opts.threshold : 8;
    let startX = 0;
    let startY = 0;
    let origLeft = 0;
    let origTop = 0;
    let moved = false;
    let lastTouchTime = 0;

    const onDown = e => {
      const isTouch = Boolean(e.touches);
      if (!isTouch && Date.now() - lastTouchTime < 700) return;

      const pt = isTouch ? e.touches[0] : e;
      if (!pt) return;
      if (typeof opts.onPress === 'function') opts.onPress();
      startX = pt.clientX;
      startY = pt.clientY;
      const rect = el.getBoundingClientRect();
      origLeft = rect.left;
      origTop = rect.top;
      moved = false;

      const onMove = ev => {
        const p = ev.touches ? ev.touches[0] : ev;
        if (!p) return;
        const dx = p.clientX - startX;
        const dy = p.clientY - startY;
        if (Math.hypot(dx, dy) > threshold) moved = true;
        if (!moved) return;
        const maxX = Math.max(0, WIN.innerWidth - el.offsetWidth);
        const maxY = Math.max(0, WIN.innerHeight - el.offsetHeight);
        const nx = clampNum(origLeft + dx, 0, maxX, origLeft);
        const ny = clampNum(origTop + dy, 4, Math.max(4, maxY - 4), origTop);
        el.style.left = `${nx}px`;
        el.style.top = `${ny}px`;
        el.style.right = 'auto';
        el.style.bottom = 'auto';
      };

      const onUp = ev => {
        if (ev && (ev.type === 'touchend' || ev.type === 'touchcancel')) {
          lastTouchTime = Date.now();
        }
        WIN.removeEventListener('mousemove', onMove);
        WIN.removeEventListener('mouseup', onUp);
        WIN.removeEventListener('touchmove', onMove);
        WIN.removeEventListener('touchend', onUp);
        WIN.removeEventListener('touchcancel', onUp);
        if (ev && ev.type === 'touchcancel') {
          if (typeof opts.onRelease === 'function') opts.onRelease();
          return;
        }
        if (!moved) {
          onTap();
        } else if (typeof onMoveEnd === 'function') {
          const rect2 = el.getBoundingClientRect();
          onMoveEnd(Math.round(rect2.left), Math.round(rect2.top));
        }
        if (typeof opts.onRelease === 'function') opts.onRelease();
      };

      WIN.addEventListener('mousemove', onMove);
      WIN.addEventListener('mouseup', onUp);
      WIN.addEventListener('touchmove', onMove, { passive: true });
      WIN.addEventListener('touchend', onUp);
      WIN.addEventListener('touchcancel', onUp);
    };

    el.addEventListener('mousedown', onDown);
    el.addEventListener('touchstart', onDown, { passive: true });
  }

  function openSuitePlugin(targetId) {
    const id = normalizeSuiteTargetId(targetId);
    if (id === 'nnch') { toggle(); return true; }
    const openMap = {
      nnwb: WIN.__NNWB_OPEN__,
      nnpr: WIN.__NNPR_OPEN__,
      nnps: WIN.__NNPS_OPEN__,
      nnus: WIN.__NNUS_OPEN__,
      nnbx: WIN.__NNBX_OPEN__
    };
    const bridgeMap = {
      nnwb: WIN.__NNWB_BRIDGE__,
      nnpr: WIN.__NNPR_BRIDGE__,
      nnps: WIN.__NNPS_BRIDGE__,
      nnus: WIN.__NNUS_BRIDGE__,
      nnbx: WIN.__NNBX_BRIDGE__
    };
    if (typeof openMap[id] === 'function') {
      openMap[id]();
      return true;
    }
    const br = bridgeMap[id];
    if (br && typeof br.toggle === 'function') { br.toggle(); return true; }
    if (br && typeof br.open === 'function') { br.open(); return true; }
    const meta = SUITE_PLUGINS.find(p => p.id === id);
    showToast(`未检测到「${meta ? meta.label : id}」插件`, 'warn');
    return false;
  }

  function closeUfoMenu() {
    if (state.activeUfoCloser) {
      try { DOC.removeEventListener('click', state.activeUfoCloser, true); } catch { /* ignore */ }
      state.activeUfoCloser = null;
    }
    const old = DOC.querySelector('.nnch-ufo-menu');
    if (old) old.remove();
  }

  function openUfoMenu(anchorEl) {
    const existing = DOC.querySelector('.nnch-ufo-menu');
    if (existing) {
      closeUfoMenu();
      return;
    }
    const rect = anchorEl.getBoundingClientRect();
    const menu = DOC.createElement('div');
    menu.className = 'nnch-ufo-menu';
    menu.dataset.owner = UFO_OWNER_ID;
    menu.innerHTML = SUITE_PLUGINS
      .map(p => `<button type="button" class="nnch-ufo-menu-btn" data-ufo-jump="${p.id}">${escapeHtml(p.full)}</button>`)
      .join('');
    const left = clampNum(rect.left - 150, 8, Math.max(8, WIN.innerWidth - 224), 8);
    const top = clampNum(rect.top - 138, 8, Math.max(8, WIN.innerHeight - 150), 8);
    menu.style.left = `${left}px`;
    menu.style.top = `${top}px`;

    menu.addEventListener('click', e => {
      const b = e.target.closest('[data-ufo-jump]');
      if (!b) return;
      const targetId = b.getAttribute('data-ufo-jump');
      closeUfoMenu();
      openSuitePlugin(targetId);
    });

    (DOC.documentElement || DOC.body).appendChild(menu);
    setTimeout(() => {
      if (!menu.isConnected) return;
      state.activeUfoCloser = ev => {
        if (!menu.contains(ev.target) && ev.target !== anchorEl) {
          closeUfoMenu();
        }
      };
      DOC.addEventListener('click', state.activeUfoCloser, true);
    }, 0);
  }

  function openUfoControlPanel() {
    closeUfoMenu();
    const fabStyleOptions = [
      { id: 'strip', name: '极细边条' },
      { id: 'ufo', name: '半透明飞船' }
    ];
    const clickModeOptions = [
      { id: 'menu', name: '完整总控舱' },
      { id: 'mini', name: '极简 6 格快开' },
      { id: 'quick', name: '直达常用插件' }
    ];
    const modal = createSubmodal(
      '🛸 宁宁 6 件套飞船总控舱',
      `
        <div class="nnch-label">🚀 一键启动插件（6 件套 2×3）</div>
        <div class="nnch-ufo-grid-6">
          ${SUITE_PLUGINS.map(p => `<button type="button" class="nnch-btn soft" data-ufo-launch="${p.id}">${escapeHtml(p.full)}</button>`).join('')}
        </div>
        <div class="nnch-label" style="margin-top:4px;">🛸 小飞船形态</div>
        <div class="nnch-pill-group" data-ufo-grp="fabStyle">
          ${fabStyleOptions.map(o => `<button type="button" class="nnch-pill-btn${ufoConfig.fabStyle === o.id ? ' active' : ''}" data-ufo-style="${o.id}">${escapeHtml(o.name)}</button>`).join('')}
        </div>
        <div class="nnch-label">🛸 小飞船单击行为</div>
        <div class="nnch-pill-group" data-ufo-grp="clickMode">
          ${clickModeOptions.map(o => `<button type="button" class="nnch-pill-btn${ufoConfig.clickMode === o.id ? ' active' : ''}" data-ufo-click="${o.id}">${escapeHtml(o.name)}</button>`).join('')}
        </div>
        <div class="nnch-label">🛸 小飞船默认打开插件</div>
        <div class="nnch-pill-group" data-ufo-grp="quickTarget">
          ${SUITE_PLUGINS.map(p => `<button type="button" class="nnch-pill-btn${ufoConfig.quickTarget === p.id ? ' active' : ''}" data-ufo-qt="${p.id}">${escapeHtml(p.full)}</button>`).join('')}
        </div>
        <label class="nnch-check-label"><input type="checkbox" id="nnch-ufo-ctrl-hide" ${ufoConfig.hideSingleFabs ? 'checked' : ''}> 开启飞船时自动隐藏各插件独立悬浮球</label>
      `,
      `<button type="button" class="nnch-btn primary" data-modal-close="1">关闭</button>`
    );

    const markGrp = (grpName, attr, val) => {
      const grp = modal.querySelector(`[data-ufo-grp="${grpName}"]`);
      if (!grp) return;
      grp.querySelectorAll('.nnch-pill-btn').forEach(b => {
        b.classList.toggle('active', b.getAttribute(attr) === val);
      });
    };

    modal.addEventListener('click', e => {
      const launch = e.target.closest('[data-ufo-launch]');
      if (launch) {
        const id = launch.getAttribute('data-ufo-launch');
        closeSubmodal();
        openSuitePlugin(id);
        return;
      }
      const stBtn = e.target.closest('[data-ufo-style]');
      if (stBtn) {
        ufoConfig.fabStyle = stBtn.getAttribute('data-ufo-style') === 'strip' ? 'strip' : 'ufo';
        markGrp('fabStyle', 'data-ufo-style', ufoConfig.fabStyle);
        saveSharedUfo();
        syncFloatingButtons();
        return;
      }
      const clBtn = e.target.closest('[data-ufo-click]');
      if (clBtn) {
        const v = clBtn.getAttribute('data-ufo-click');
        if (!['menu', 'mini', 'quick'].includes(v)) return;
        ufoConfig.clickMode = v;
        markGrp('clickMode', 'data-ufo-click', v);
        saveSharedUfo();
        return;
      }
      const qtBtn = e.target.closest('[data-ufo-qt]');
      if (qtBtn) {
        ufoConfig.quickTarget = normalizeSuiteTargetId(qtBtn.getAttribute('data-ufo-qt'));
        markGrp('quickTarget', 'data-ufo-qt', ufoConfig.quickTarget);
        saveSharedUfo();
      }
    });

    const hideChk = modal.querySelector('#nnch-ufo-ctrl-hide');
    if (hideChk) {
      hideChk.addEventListener('change', e => {
        ufoConfig.hideSingleFabs = e.target.checked;
        saveSharedUfo();
        syncFloatingButtons();
      });
    }
  }

  function scheduleUfoIdle(ufo) {
    if (state.ufoIdleTimer) {
      clearTimeout(state.ufoIdleTimer);
      state.ufoIdleTimer = null;
    }
    if (!ufo || !ufo.isConnected) return;
    ufo.classList.remove('nnch-ufo-idle');
    state.ufoIdleTimer = setTimeout(() => {
      state.ufoIdleTimer = null;
      if (!state.destroyed && ufo.isConnected) {
        ufo.classList.add('nnch-ufo-idle');
      }
    }, 2500);
  }

  function applyUfoVisualState(ufo) {
    if (!ufo) return;
    const isStrip = ufoConfig.fabStyle === 'strip';
    const side = ufoConfig.side === 'left' ? 'left' : 'right';
    ufo.classList.toggle('nnch-ufo-strip', isStrip);
    ufo.classList.toggle('nnch-ufo-ufo', !isStrip);
    ufo.classList.toggle('nnch-ufo-side-left', side === 'left');
    ufo.classList.toggle('nnch-ufo-side-right', side !== 'left');
    ufo.textContent = isStrip ? '' : '🛸';
    if (isStrip) {
      const topVal = typeof ufoConfig.top === 'number'
        ? clampNum(ufoConfig.top, 48, Math.max(48, WIN.innerHeight - 80), Math.round(WIN.innerHeight * 0.55))
        : (typeof ufoConfig.y === 'number'
          ? clampNum(ufoConfig.y, 48, Math.max(48, WIN.innerHeight - 80), Math.round(WIN.innerHeight * 0.55))
          : Math.round(WIN.innerHeight * 0.55));
      ufo.style.top = `${topVal}px`;
      ufo.style.bottom = 'auto';
      if (side === 'left') {
        ufo.style.left = '0px';
        ufo.style.right = 'auto';
      } else {
        ufo.style.right = '0px';
        ufo.style.left = 'auto';
      }
    } else if (typeof ufoConfig.x === 'number' && typeof ufoConfig.y === 'number') {
      ufo.style.left = `${clampNum(ufoConfig.x, 4, Math.max(4, WIN.innerWidth - FAB_SIZE - 4), 14)}px`;
      ufo.style.top = `${clampNum(ufoConfig.y, 4, Math.max(4, WIN.innerHeight - FAB_SIZE - 4), 86)}px`;
      ufo.style.right = 'auto';
      ufo.style.bottom = 'auto';
    } else {
      ufo.style.right = '14px';
      ufo.style.bottom = '86px';
      ufo.style.left = 'auto';
      ufo.style.top = 'auto';
    }
    scheduleUfoIdle(ufo);
  }

  function claimOrUpdateUfoFab() {
    const existing = DOC.getElementById(UFO_FAB_ID);
    const hasOlderSuite = Boolean(
      WIN.__NNWB_BRIDGE__ ||
      WIN.__NNPR_BRIDGE__ ||
      WIN.__NNPS_BRIDGE__ ||
      WIN.__NNWB_OPEN__ ||
      WIN.__NNPR_OPEN__ ||
      WIN.__NNPS_OPEN__
    );
    if (hasOlderSuite) {
      if (existing && existing.dataset.owner === UFO_OWNER_ID) {
        if (state.ufoIdleTimer) { clearTimeout(state.ufoIdleTimer); state.ufoIdleTimer = null; }
        closeUfoMenu();
        existing.remove();
        broadcastSuiteSync('ufo-owner-released');
      }
      return;
    }
    if (!ufoConfig.enabled) {
      if (existing && existing.dataset.owner === UFO_OWNER_ID) {
        if (state.ufoIdleTimer) { clearTimeout(state.ufoIdleTimer); state.ufoIdleTimer = null; }
        closeUfoMenu();
        existing.remove();
      }
      return;
    }
    if (existing) {
      if (existing.dataset.owner === UFO_OWNER_ID) {
        applyUfoVisualState(existing);
      }
      return;
    }
    const ufo = DOC.createElement('div');
    ufo.id = UFO_FAB_ID;
    ufo.dataset.owner = UFO_OWNER_ID;
    ufo.title = '宁宁 6 件套飞船';
    applyUfoVisualState(ufo);
    attachDraggable(
      ufo,
      () => {
        if (ufoConfig.clickMode === 'quick') {
          openSuitePlugin(ufoConfig.quickTarget || 'nnch');
        } else if (ufoConfig.clickMode === 'mini') {
          openUfoMenu(ufo);
        } else {
          openUfoControlPanel();
        }
      },
      (nx, ny) => {
        if (ufoConfig.fabStyle === 'strip') {
          ufoConfig.side = nx < WIN.innerWidth / 2 ? 'left' : 'right';
          ufoConfig.top = ny;
          ufoConfig.y = ny;
          applyUfoVisualState(ufo);
        } else {
          ufoConfig.x = nx;
          ufoConfig.y = ny;
          ufoConfig.top = ny;
        }
        saveSharedUfo();
      },
      {
        threshold: 14,
        onPress: () => {
          if (state.ufoIdleTimer) { clearTimeout(state.ufoIdleTimer); state.ufoIdleTimer = null; }
          ufo.classList.remove('nnch-ufo-idle');
        },
        onRelease: () => scheduleUfoIdle(ufo)
      }
    );
    (DOC.documentElement || DOC.body).appendChild(ufo);
  }

  function allocateFabSlot() {
    const slots = readSharedJson(SHARED_FAB_SLOTS_KEY, {});
    const existing = slots[SUITE_PLUGIN_ID];
    const maxTop = Math.max(80, WIN.innerHeight - FAB_SIZE - 24);
    let side = existing && existing.side === 'left' ? 'left' : 'right';
    let top = existing && typeof existing.top === 'number'
      ? clampNum(existing.top, 60, maxTop, Math.max(80, WIN.innerHeight - 190))
      : Math.max(80, WIN.innerHeight - 190);

    const others = Object.entries(slots)
      .filter(([k, v]) => k !== SUITE_PLUGIN_ID && v && v.side === side && typeof v.top === 'number')
      .map(([, v]) => v.top);

    let guard = 0;
    while (others.some(t => Math.abs(t - top) < FAB_STAGGER - 6) && guard < 12) {
      top = top - FAB_STAGGER;
      if (top < 60) top = maxTop;
      guard += 1;
    }

    slots[SUITE_PLUGIN_ID] = { side, top: Math.round(top), size: FAB_SIZE, updatedAt: Date.now() };
    writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
    return { side, top: Math.round(top) };
  }

  function releaseFabSlot() {
    const slots = readSharedJson(SHARED_FAB_SLOTS_KEY, {});
    if (slots[SUITE_PLUGIN_ID]) {
      delete slots[SUITE_PLUGIN_ID];
      writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
    }
  }

  function mountExtensionsMenuItem() {
    const menu = DOC.getElementById('extensionsMenu');
    if (!menu || DOC.getElementById(EXT_MENU_ITEM_ID)) return;
    const item = DOC.createElement('div');
    item.id = EXT_MENU_ITEM_ID;
    item.className = 'list-group-item flex-container flexGap5 interactable';
    item.setAttribute('tabindex', '0');
    item.setAttribute('role', 'button');
    item.innerHTML = '<span>💬</span><span>宁宁聊天管家</span>';
    item.addEventListener('click', () => {
      toggle();
    });
    menu.appendChild(item);
  }

  function syncStandaloneFab() {
    const old = DOC.getElementById(FAB_ID);
    const shouldShow = Boolean(store.settings.showStandaloneFab) || (!store.settings.hideStandaloneFab && !(ufoConfig.enabled && ufoConfig.hideSingleFabs));
    if (!shouldShow) {
      if (old) old.remove();
      releaseFabSlot();
      return;
    }
    if (old) return;
    const slot = allocateFabSlot();
    const fab = DOC.createElement('div');
    fab.id = FAB_ID;
    fab.title = '宁宁聊天管家';
    fab.textContent = '💬';
    fab.style.top = `${slot.top}px`;
    if (slot.side === 'left') {
      fab.style.left = '14px';
    } else {
      fab.style.right = '14px';
    }
    attachDraggable(
      fab,
      () => toggle(),
      (nx, ny) => {
        const side = nx < WIN.innerWidth / 2 ? 'left' : 'right';
        const slots = readSharedJson(SHARED_FAB_SLOTS_KEY, {});
        slots[SUITE_PLUGIN_ID] = { side, top: ny, size: FAB_SIZE, updatedAt: Date.now() };
        writeSharedJson(SHARED_FAB_SLOTS_KEY, slots);
      }
    );
    (DOC.documentElement || DOC.body).appendChild(fab);
  }

  function syncFloatingButtons() {
    claimOrUpdateUfoFab();
    syncStandaloneFab();
  }

  async function handleSTChatChanged() {
    if (state.destroyed) return;
    const cur = getCurrentTargetInfo();
    if (!cur || !cur.currentChatId) {
      state.lastHandledChatSig = '';
      state.bannerProfile = null;
      if (state.isOpen) renderBody();
      return;
    }
    const sig = `${cur.charKey}::${cur.currentChatId}`;
    if (sig === state.lastHandledChatSig) {
      state.charChatsCache.delete(cur.charKey);
      if (state.isOpen) {
        await fetchChatsForTarget(cur, true);
        if (!state.destroyed && state.isOpen) renderBody();
      }
      return;
    }
    state.lastHandledChatSig = sig;
    state.charChatsCache.delete(cur.charKey);
    const prof = getChatProfile(cur.charKey, cur.currentChatId);
    if (!prof) {
      state.bannerProfile = null;
    } else if (store.settings.restoreMode === 'auto') {
      state.bannerProfile = null;
      const res = await applyChatProfileSnapshot(prof);
      if (res.ok) {
        if (res.msg && res.msg.includes('（注意：')) {
          showToast(`已自动还原【${prof.name}】 · ${res.msg}`, 'warn');
        } else {
          showToast(`已自动还原【${prof.name}】`, 'ok');
        }
      } else {
        showToast(res.msg, 'warn');
      }
    } else if (store.settings.restoreMode === 'banner') {
      state.bannerProfile = prof;
      if (!state.isOpen) {
        showToast(`检测到本聊配置【${prof.name}】，打开聊天管家可一键归位`, 'ok');
      }
    } else {
      state.bannerProfile = null;
    }
    if (state.isOpen) {
      await fetchChatsForTarget(cur, true);
      if (!state.destroyed && state.isOpen) renderBody();
    }
  }

  function bindGlobalEvents() {
    addTrackedListener(WIN, SHARED_SUITE_EVENT, e => {
      const detail = e?.detail || {};
      if (detail.source === SUITE_PLUGIN_ID) return;
      const section = detail.section || detail.scope || 'all';
      if (section === 'ufo-owner-released') {
        setTimeout(() => {
          if (!state.destroyed) claimOrUpdateUfoFab();
        }, 30);
        return;
      }
      if (section === 'all' || section === 'bundle') {
        store = loadStore();
      }
      appearance = loadSharedAppearance();
      ufoConfig = loadSharedUfo();
      applyAppearanceVars();
      syncFloatingButtons();
      if (state.isOpen) renderPanel();
    });

    addTrackedListener(WIN, SHARED_FONT_EVENT, async e => {
      const detail = e?.detail || {};
      if (detail.source === SUITE_PLUGIN_ID) return;
      await loadSharedFontsList(false);
      if (store.settings.syncSharedFont === true && detail && detail.syncActive === true) {
        store.settings.fontId = String(detail.id || '').trim();
        saveStore();
        await applyActiveSharedFont();
      }
    });

    const ctx = getSTContext();
    const evSrc = ctx?.eventSource || WIN.eventSource;
    const evTypes = ctx?.eventTypes || ctx?.event_types || WIN.event_types || {};
    const chatChangedEv = evTypes.CHAT_CHANGED || 'chat_id_changed';
    if (evSrc && typeof evSrc.on === 'function') {
      state.stEventSource = evSrc;
      state.stChatChangedEv = chatChangedEv;
      state.stChatChangedHandler = () => { handleSTChatChanged(); };
      evSrc.on(chatChangedEv, state.stChatChangedHandler);
    }
  }

  function open() {
    const root = DOC.getElementById(ROOT_ID);
    if (!root) return;
    state.isOpen = true;
    root.classList.add('open');
    closeUfoMenu();
    renderStorageWarnBanner();
    renderPanel();
  }

  function close() {
    const root = DOC.getElementById(ROOT_ID);
    if (root) root.classList.remove('open');
    state.isOpen = false;
    closeSubmodal();
  }

  function toggle() {
    if (state.isOpen) close();
    else open();
  }

  async function refresh() {
    state.charChatsCache.clear();
    const cur = getCurrentTargetInfo();
    if (cur) {
      await fetchChatsForTarget(cur, true);
    }
    if (state.isOpen) renderPanel();
  }

  function getCurrentChatProfile() {
    const cur = getCurrentTargetInfo();
    if (!cur || !cur.currentChatId) return null;
    return getChatProfile(cur.charKey, cur.currentChatId);
  }

  function cleanup() {
    state.destroyed = true;
    if (state.toastTimer) clearTimeout(state.toastTimer);
    if (state.ufoInitTimer) { clearTimeout(state.ufoInitTimer); state.ufoInitTimer = null; }
    if (state.ufoIdleTimer) { clearTimeout(state.ufoIdleTimer); state.ufoIdleTimer = null; }
    state.plotSearchRunId += 1;
    if (state.searchDebounceTimer) clearTimeout(state.searchDebounceTimer);
    if (state.previewSearchTimer) clearTimeout(state.previewSearchTimer);
    closeSubmodal();
    closeUfoMenu();
    releaseFabSlot();

    state.listeners.forEach(({ target, event, handler, opts }) => {
      try { target.removeEventListener(event, handler, opts); } catch { /* ignore */ }
    });
    state.listeners = [];

    if (state.stEventSource && state.stChatChangedEv && state.stChatChangedHandler) {
      const offFn = state.stEventSource.off || state.stEventSource.removeListener;
      if (typeof offFn === 'function') {
        try {
          offFn.call(state.stEventSource, state.stChatChangedEv, state.stChatChangedHandler);
        } catch { /* ignore */ }
      }
    }
    state.stEventSource = null;
    state.stChatChangedEv = null;
    state.stChatChangedHandler = null;

    state.fontObjectUrls.forEach(u => {
      try { HOST_URL.revokeObjectURL(u); } catch { /* ignore */ }
    });
    state.fontObjectUrls = [];

    const root = DOC.getElementById(ROOT_ID);
    if (root) root.remove();
    const st = DOC.getElementById(STYLE_ID);
    if (st) st.remove();
    const ust = DOC.getElementById(UFO_STYLE_ID);
    if (ust) ust.remove();
    const fst = DOC.getElementById(FONT_STYLE_ID);
    if (fst) fst.remove();
    const fab = DOC.getElementById(FAB_ID);
    if (fab) fab.remove();
    const extItem = DOC.getElementById(EXT_MENU_ITEM_ID);
    if (extItem) extItem.remove();
    const toast = DOC.querySelector('.nnch-toast');
    if (toast) toast.remove();

    const ufo = DOC.getElementById(UFO_FAB_ID);
    if (ufo && ufo.dataset.owner === UFO_OWNER_ID) {
      ufo.remove();
      broadcastSuiteSync('ufo-owner-released');
    }
  }

  WIN.__NNCH_OPEN__ = open;
  WIN.__NNCH_BRIDGE__ = {
    id: SUITE_PLUGIN_ID,
    version: VERSION,
    open,
    close,
    toggle,
    refresh,
    getCurrentChatProfile
  };
  WIN.__NNCH_CLEANUP__ = cleanup;

  injectStyles();
  mountRoot();
  syncStandaloneFab();
  mountExtensionsMenuItem();
  bindGlobalEvents();
  loadSharedFontsList();
  state.ufoInitTimer = setTimeout(() => {
    state.ufoInitTimer = null;
    if (!state.destroyed) {
      claimOrUpdateUfoFab();
      mountExtensionsMenuItem();
    }
  }, 1800);
})();
