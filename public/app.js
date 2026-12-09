import { CURATED_NEWS } from "/data/curated.js";

const UI = {
  es: {
    pageTitle: "Radar IA — Periódico y Monitor Continuo de Inteligencia Artificial",
    live: "EN VIVO",
    updating: "ACTUALIZANDO",
    paused: "PAUSADO",
    pauseAuto: "Pausar auto",
    resumeAuto: "Reanudar auto",
    refreshNow: "Actualizar ahora",
    translating: "↻ Traduciendo…",
    themeLight: "☀ Claro",
    themeDark: "☾ Oscuro",
    editionSub: "Edición continua en vivo · OpenRouter, GitHub Releases & Repos, Hugging Face, Blogs de Laboratorios, Hacker News y arXiv · Precios en USD por 1M de tokens",
    kpiTotal: "Notas activas (30 días + curadas)",
    kpiAlerts: "Alertas del radar",
    kpiCurated: "Notas curadas",
    kpiSources: "Fuentes monitoreadas",
    tabNews: "Noticias en vivo",
    tabBenchmarks: "Comparativos y tokens",
    tabSources: "Fuentes e importar",
    showNow: "Mostrar ahora",
    presetAll: "Todo el catálogo",
    presetAlerts: "🔥 Alertas del radar",
    presetDisruptive: "★ Disruptivas curadas (4–5)",
    preset24h: "⚡ Últimas 24–48 h",
    preset7d: "Últimos 7 días",
    searchPlaceholder: "Buscar: modelo, empresa, comando, precio, abierto…",
    allCompanies: "Todas las empresas",
    estAll: "Todos los estados",
    estAlert: "Alertas del radar (más relevante, sin revisar)",
    estAvailable: "Listado oficial: pruébalo (curadas)",
    estPreview: "Preview / acceso limitado",
    estAnnounced: "Anunciado, sin acceso",
    estUnconfirmed: "Sin confirmar (falta ID/repo)",
    estContext: "Solo informativo (precios, retiros)",
    estUnreviewed: "Radar automático sin revisar",
    rangeAny: "Cualquier fecha",
    range48h: "Últimas 48 h",
    range3d: "Últimos 3 días",
    range7d: "Últimos 7 días",
    range30d: "Últimos 30 días",
    onlyDisruptive: "Solo disruptivas (4–5, curadas)",
    onlyOfficial: "Enlace oficial",
    sortLabel: "Orden",
    sortRecent: "Más recientes",
    sortDisruptive: "Más disruptivas",
    clearFilters: "Limpiar filtros",
    tryIt: "Pruébalo:",
    copy: "Copiar",
    copied: "¡Copiado!",
    openSource: "Abrir fuente ↗",
    source2: "Fuente 2 ↗",
    promote: "Promover",
    discard: "Descartar",
    officialSource: "fuente oficial",
    alertBadge: "⚡ alerta",
    translatedBadge: "Traducido · Ver original",
    translatedFrom: (name) => `Traducido del ${name} · Ver original`,
    originalBadge: "Texto original · Ver traducción",
    langNames: { ko: "coreano", "zh-CN": "chino", zh: "chino", ja: "japonés", ru: "ruso", ar: "árabe", hi: "hindi", th: "tailandés", el: "griego", iw: "hebreo", en: "inglés", fr: "francés", de: "alemán", pt: "portugués" },
    empty: "Sin resultados para estos filtros. Prueba limpiando la búsqueda o cambiando la ventana de fechas.",
    loadMore: (n, rem) => `Cargar ${n} más (${rem} restantes)`,
    countLine: (shown, filtered, total) => `Mostrando ${shown} de ${filtered} resultados (${total} totales)`,
    windowFrom: (ref) => `· Ventana desde ${ref}`,
    updatedRel: (rel, delta) => `Actualizado ${rel}${delta ? ` · +${delta} en vivo` : ""}`,
    nextSync: (mm, ss) => `· Próx. ${mm}:${ss}`,
    autoPaused: "· Auto pausado",
    newDetected: (n) => `Se detectaron ${n} nota(s) nueva(s) en vivo.`,
    offlineFallback: "Usando archivo local (sin conexión a /api/live)",
    calcTitle: "Calculadora interactiva de sesión de agente",
    calcDesc: "Ajusta el volumen típico de tu agente de código para recalcular en tiempo real el costo por sesión y cuántas sesiones obtienes con $100 USD. En agentes, la lectura de caché suele representar el 96–99% del consumo total.",
    calcIn: "Entrada nueva",
    calcCache: "Lectura de caché",
    calcOut: "Salida generada",
    thModel: "Modelo",
    thInput: "Entrada / 1M",
    thOutput: "Salida / 1M",
    thCache: "Caché / 1M",
    thSessionCost: "Costo sesión",
    thSessions100: "Sesiones / $100",
    thDate: "Fecha",
    thInShort: "Entrada",
    thOutShort: "Salida",
    thCacheShort: "Lectura caché",
    thNotes: "Notas",
    thPerPoint: "$ por punto",
    thSource: "Fuente",
    thContext: "Contexto",
    thSpeed: "Velocidad",
    thWeights: "Pesos descargables",
    thNeed: "Necesidad",
    thChoice: "Primera opción",
    thWhy: "Por qué",
    tbl1Title: "1. Precios de lista (USD por 1M tokens)",
    tbl2Title: "2. Calidad contra costo en la misma tarea (Terminal-Bench 4.0)",
    tbl2Desc: "Un solo benchmark con 8 modelos, cruzado con el costo de sesión (200K entrada + 1.8M caché + 60K salida). “$ por punto” = costo ÷ puntaje; menor es mejor.",
    tbl3Title: "3. Código de repositorios reales (DeepSWE v1.1) contra costo",
    tbl4Title: "4. Contexto, velocidad y pesos descargables",
    tbl5Title: "5. Qué usar para qué",
    sourcesTitle: "Estado del motor de actualización continua",
    sourcesDesc: "Este sitio combina dos capas automáticas: 1) API en vivo en Vercel (/api/live) con caché CDN de 5 minutos que consulta OpenRouter, Hacker News, GitHub Releases, Hugging Face Trending y blogs de laboratorios; y 2) GitHub Actions cada hora que ejecuta radar.py completo (incluyendo repos nuevos por tema, 14 organizaciones de Hugging Face y arXiv) y acumula un archivo histórico de 30 días.",
    importTitle: "Importar respaldo local (nuevos.json)",
    importDesc: "Si ejecutas radar.py localmente, también puedes cargar un archivo nuevos.json manualmente en este navegador sin esperar a la sincronización.",
    clearImported: "Borrar notas importadas",
    restoreDiscarded: "Restaurar notas descartadas",
    clearTrCache: "Limpiar caché de traducciones",
    footerBrand: "Radar IA · Monitor autónomo de Inteligencia Artificial",
    footerMeta: (arch, ms) => `Archivo horario: ${arch} · Live API: ${ms} ms`,
    liveOk: (c, ms) => `● Live OK (${c} notas · ${ms} ms)`,
    liveErr: (e) => `▲ Live falló (${e})`,
    archiveOk: "● Archivo horario OK",
    waiting: "En espera",
    lastFullSweep: (rel) => `Último barrido completo: ${rel}`,
    liveQueried: "Consultada en tiempo real vía /api/live",
    cats: {
      skills: "Skills y plugins",
      agentes: "Agentes y computer use",
      modelos: "Modelos nuevos",
      actualizaciones: "Actualizaciones",
      economia: "Economía de tokens",
      razonamiento: "Mejorar el pensamiento",
      local: "Open-weight y local",
      voz: "Voz y multimodal",
      seguridad: "Seguridad y riesgos",
      ciencia: "Investigación y ciencia",
      industria: "Industria y regulación",
    },
    estLabel: {
      disponible: "listado oficial",
      preview: "preview",
      anunciado: "anunciado",
      "sin-confirmar": "sin confirmar",
      contexto: "solo informativo",
      "sin-revisar": "radar: sin revisar",
    },
    sourceMeta: {
      openrouter: { label: "OpenRouter API", desc: "Nuevos modelos y tarifas de tokens" },
      github: { label: "GitHub Releases", desc: "Claude Code, Codex, Vercel Skills, Gemini CLI, Ollama, vLLM" },
      gh_nuevos: { label: "GitHub Repos Nuevos", desc: "Temas agent-skills, claude-code y mcp-server (cada hora)" },
      hf: { label: "Hugging Face (14 orgs)", desc: "OpenAI, DeepSeek, Qwen, Meta, Google, Mistral, Liquid AI…" },
      hf_trending: { label: "Hugging Face Trending", desc: "Modelos en tendencia de los últimos 14 días (en vivo)" },
      blogs: { label: "Blogs de Laboratorios", desc: "OpenAI, Google AI, Hugging Face y Simon Willison" },
      hn: { label: "Hacker News", desc: "Discusiones técnicas filtradas por tracción (Algolia)" },
      arxiv: { label: "arXiv Papers", desc: "cs.CL, cs.AI y cs.LG (cada hora)" },
    },
    relTime(sec) {
      if (sec < 15) return "hace unos segundos";
      if (sec < 60) return `hace ${sec} s`;
      const min = Math.round(sec / 60);
      if (min < 60) return `hace ${min} min`;
      const hrs = Math.round(min / 60);
      if (hrs < 48) return `hace ${hrs} h`;
      return `hace ${Math.round(hrs / 24)} d`;
    },
  },
  en: {
    pageTitle: "Radar IA — Live Continuous AI News & Token Monitor",
    live: "LIVE",
    updating: "UPDATING",
    paused: "PAUSED",
    pauseAuto: "Pause auto",
    resumeAuto: "Resume auto",
    refreshNow: "Refresh now",
    translating: "↻ Translating…",
    themeLight: "☀ Light",
    themeDark: "☾ Dark",
    editionSub: "Continuous live edition · OpenRouter, GitHub Releases & Repos, Hugging Face, Lab Blogs, Hacker News & arXiv · Prices in USD per 1M tokens",
    kpiTotal: "Active items (30 days + curated)",
    kpiAlerts: "Radar alerts",
    kpiCurated: "Curated stories",
    kpiSources: "Monitored sources",
    tabNews: "Live news",
    tabBenchmarks: "Benchmarks & tokens",
    tabSources: "Sources & import",
    showNow: "Show now",
    presetAll: "Full catalog",
    presetAlerts: "🔥 Radar alerts",
    presetDisruptive: "★ Curated top (4–5)",
    preset24h: "⚡ Last 24–48 h",
    preset7d: "Last 7 days",
    searchPlaceholder: "Search: model, company, command, price, open-weight…",
    allCompanies: "All companies",
    estAll: "All statuses",
    estAlert: "Radar alerts (top signals, unreviewed)",
    estAvailable: "Official listing: try it (curated)",
    estPreview: "Preview / limited access",
    estAnnounced: "Announced, no access",
    estUnconfirmed: "Unconfirmed (missing ID/repo)",
    estContext: "Informational only (pricing, deprecations)",
    estUnreviewed: "Auto radar (unreviewed)",
    rangeAny: "Any date",
    range48h: "Last 48 h",
    range3d: "Last 3 days",
    range7d: "Last 7 days",
    range30d: "Last 30 days",
    onlyDisruptive: "Disruptive only (4–5, curated)",
    onlyOfficial: "Official link",
    sortLabel: "Sort",
    sortRecent: "Most recent",
    sortDisruptive: "Most disruptive",
    clearFilters: "Clear filters",
    tryIt: "Try it:",
    copy: "Copy",
    copied: "Copied!",
    openSource: "Open source ↗",
    source2: "Source 2 ↗",
    promote: "Promote",
    discard: "Dismiss",
    officialSource: "official source",
    alertBadge: "⚡ alert",
    translatedBadge: "Translated · View original",
    translatedFrom: (name) => `Translated from ${name} · View original`,
    originalBadge: "Original text · View translation",
    langNames: { ko: "Korean", "zh-CN": "Chinese", zh: "Chinese", ja: "Japanese", ru: "Russian", ar: "Arabic", hi: "Hindi", th: "Thai", el: "Greek", iw: "Hebrew", es: "Spanish", fr: "French", de: "German", pt: "Portuguese" },
    empty: "No results match these filters. Try clearing your search or expanding the date range.",
    loadMore: (n, rem) => `Load ${n} more (${rem} remaining)`,
    countLine: (shown, filtered, total) => `Showing ${shown} of ${filtered} results (${total} total)`,
    windowFrom: (ref) => `· Window from ${ref}`,
    updatedRel: (rel, delta) => `Updated ${rel}${delta ? ` · +${delta} live` : ""}`,
    nextSync: (mm, ss) => `· Next ${mm}:${ss}`,
    autoPaused: "· Auto paused",
    newDetected: (n) => `${n} new live item(s) detected.`,
    offlineFallback: "Using static archive (no connection to /api/live)",
    calcTitle: "Interactive Agent Session Cost Calculator",
    calcDesc: "Adjust your coding agent's typical token volume to recalculate session cost and sessions per $100 USD in real time. In agent loops, cache reads typically account for 96–99% of input tokens.",
    calcIn: "New input",
    calcCache: "Cache read",
    calcOut: "Generated output",
    thModel: "Model",
    thInput: "Input / 1M",
    thOutput: "Output / 1M",
    thCache: "Cache / 1M",
    thSessionCost: "Session cost",
    thSessions100: "Sessions / $100",
    thDate: "Date",
    thInShort: "Input",
    thOutShort: "Output",
    thCacheShort: "Cache read",
    thNotes: "Notes",
    thPerPoint: "$ per point",
    thSource: "Source",
    thContext: "Context",
    thSpeed: "Speed",
    thWeights: "Open weights",
    thNeed: "Use case",
    thChoice: "Top choice",
    thWhy: "Why",
    tbl1Title: "1. List prices (USD per 1M tokens)",
    tbl2Title: "2. Quality vs. cost on the same task (Terminal-Bench 4.0)",
    tbl2Desc: "Single benchmark across 8 models crossed with session cost (200K input + 1.8M cache + 60K output). “$ per point” = cost ÷ score; lower is better.",
    tbl3Title: "3. Real-repository coding (DeepSWE v1.1) vs. cost",
    tbl4Title: "4. Context window, speed & downloadable weights",
    tbl5Title: "5. What to use for what",
    sourcesTitle: "Continuous Update Engine Status",
    sourcesDesc: "This site combines two automatic layers: 1) Vercel Live API (/api/live) with a 5-minute CDN cache querying OpenRouter, Hacker News, GitHub Releases, Hugging Face Trending, and lab blogs; and 2) hourly GitHub Actions running full radar.py (including new GitHub repos by topic, 14 Hugging Face orgs, and arXiv) maintaining a 30-day rolling archive.",
    importTitle: "Import local backup (nuevos.json)",
    importDesc: "If you run radar.py locally, you can also load a nuevos.json file directly into this browser without waiting for sync.",
    clearImported: "Clear imported notes",
    restoreDiscarded: "Restore dismissed notes",
    clearTrCache: "Clear translation cache",
    footerBrand: "Radar IA · Autonomous AI News Monitor",
    footerMeta: (arch, ms) => `Hourly archive: ${arch} · Live API: ${ms} ms`,
    liveOk: (c, ms) => `● Live OK (${c} items · ${ms} ms)`,
    liveErr: (e) => `▲ Live failed (${e})`,
    archiveOk: "● Hourly archive OK",
    waiting: "Waiting",
    lastFullSweep: (rel) => `Last full sweep: ${rel}`,
    liveQueried: "Queried live via /api/live",
    cats: {
      skills: "Skills & plugins",
      agentes: "Agents & computer use",
      modelos: "New models",
      actualizaciones: "Releases & updates",
      economia: "Token economics",
      razonamiento: "Reasoning",
      local: "Open-weight & local",
      voz: "Voice & multimodal",
      seguridad: "Safety & security",
      ciencia: "Research & science",
      industria: "Industry & policy",
    },
    estLabel: {
      disponible: "official listing",
      preview: "preview",
      anunciado: "announced",
      "sin-confirmar": "unconfirmed",
      contexto: "info only",
      "sin-revisar": "radar: unreviewed",
    },
    sourceMeta: {
      openrouter: { label: "OpenRouter API", desc: "New models and live token pricing" },
      github: { label: "GitHub Releases", desc: "Claude Code, Codex, Vercel Skills, Gemini CLI, Ollama, vLLM" },
      gh_nuevos: { label: "GitHub New Repos", desc: "Topics agent-skills, claude-code & mcp-server (hourly)" },
      hf: { label: "Hugging Face (14 orgs)", desc: "OpenAI, DeepSeek, Qwen, Meta, Google, Mistral, Liquid AI…" },
      hf_trending: { label: "Hugging Face Trending", desc: "Trending models created in last 14 days (live)" },
      blogs: { label: "AI Lab Blogs", desc: "OpenAI, Google AI, Hugging Face & Simon Willison" },
      hn: { label: "Hacker News", desc: "High-signal technical stories (Algolia)" },
      arxiv: { label: "arXiv Papers", desc: "cs.CL, cs.AI & cs.LG (hourly)" },
    },
    relTime(sec) {
      if (sec < 15) return "just now";
      if (sec < 60) return `${sec}s ago`;
      const min = Math.round(sec / 60);
      if (min < 60) return `${min}m ago`;
      const hrs = Math.round(min / 60);
      if (hrs < 48) return `${hrs}h ago`;
      return `${Math.round(hrs / 24)}d ago`;
    },
  },
};

const CALC_MODELS = [
  { name: "Claude Haiku 5.5 (≤100K)", inp: 0.10, out: 0.50, cache: 0.01 },
  { name: "DeepSeek V4.1 Flash", inp: 0.15, out: 0.60, cache: 0.003 },
  { name: "GPT-6 Luna", inp: 0.10, out: 0.50, cache: 0.01 },
  { name: "MiniMax M3.1 Flash", inp: 0.15, out: 0.60, cache: 0.015 },
  { name: "Mercury 3 (standard)", inp: 0.20, out: 0.70, cache: 0.02 },
  { name: "GPT-6.1 Terra", inp: 1.00, out: 5.00, cache: 0.05 },
  { name: "GPT-6.1 Sol", inp: 2.00, out: 10.00, cache: 0.10 },
  { name: "Gemini 4 Argon (intro)", inp: 2.00, out: 10.00, cache: 0.10 },
  { name: "Kimi K3.1 Pro", inp: 2.00, out: 10.00, cache: 0.20 },
  { name: "Claude Sonnet 5.5 (est. cache)", inp: 2.00, out: 10.00, cache: 0.20 },
  { name: "Claude Opus 5.5", inp: 4.00, out: 20.00, cache: 0.20 },
  { name: "Mistral Large 4 (no cache)", inp: 1.36, out: 4.18, cache: 1.36 },
  { name: "GPT-6 Astra", inp: 10.00, out: 50.00, cache: 1.00 },
];

const REFRESH_INTERVAL_SEC = 300;
const PAGE_SIZE = 60;
const IMPORT_KEY = "radarIA.importadas";
const DISCARD_KEY = "radarIA.descartadas";
const THEME_KEY = "radarIA.theme";
const LANG_KEY = "radarIA.lang";
const TR_CACHE_PREFIX = "radarIA.tr.v2.";
const MAX_LOCAL_TR_CACHE = 800;
const NON_LATIN_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff\u0900-\u097f\u0e00-\u0e7f\u0370-\u03ff\u0590-\u05ff]/;

const $ = (s) => document.querySelector(s);
const norm = (s) => (s || "").toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const esc = (s) =>
  (s || "").toString().replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function mapAuto(n) {
  return {
    id: n.id,
    f: n.f,
    p: n.p || "Radar",
    c: Array.isArray(n.c) && n.c.length ? n.c : ["actualizaciones"],
    e: "sin-revisar",
    v: "auto",
    d: 0,
    al: n.al ? 1 : 0,
    g: n.g || "",
    t: n.t,
    r: n.r || "",
    x: n.x || "",
    u: n.u,
  };
}

const valida = (n) => n && n.id && n.t && n.f && n.u;

const ALIAS = new Set([].concat(...CURATED_NEWS.map((n) => n.a || [])));
const CUBRE = [].concat(...CURATED_NEWS.map((n) => n.cu || [])).map((c) => [String(c[0]).toLowerCase(), c[1]]);

function yaCurada(n) {
  if (ALIAS.has(n.id)) return true;
  const id = String(n.id).toLowerCase();
  return CUBRE.some((c) => id.startsWith(c[0]) && n.f <= c[1]);
}

// Synonym search
const SIN = [
  ["precio", "precios", "costo", "costos", "tarifa", "tarifas", "cuesta", "cuestan", "price", "pricing", "cost", "$"],
  ["modelo", "modelos", "model"],
  ["gratis", "gratuito", "free"],
  ["barato", "barata", "economico", "cheap"],
  ["agente", "agentes", "agent"],
  ["abierto", "abiertos", "open-weight", "open weight", "open source", "open-source", "pesos abiertos", "apache"],
].map((g) => g.map(norm));

const expande = (w) => SIN.find((g) => g.includes(w)) || [w];
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const _rx = {};
function coincide(hay, s) {
  const r = _rx[s] || (_rx[s] = s === "$" ? /\$\d/ : new RegExp("(?:^|[^a-z0-9])" + reEsc(s)));
  return r.test(hay);
}

function dias(a, b) {
  return Math.round((Date.parse(b) - Date.parse(a)) / 86400000);
}

// State
let currentLang = localStorage.getItem(LANG_KEY) === "en" ? "en" : "es";
let imported = [];
let descartadas = new Set();
try { imported = JSON.parse(localStorage.getItem(IMPORT_KEY) || "[]"); } catch {}
try { descartadas = new Set(JSON.parse(localStorage.getItem(DISCARD_KEY) || "[]")); } catch {}

// Translation caches per language: { [id]: { t, r } }
const trCache = { es: {}, en: {} };
for (const l of ["es", "en"]) {
  try {
    const parsed = JSON.parse(localStorage.getItem(TR_CACHE_PREFIX + l) || "{}");
    if (parsed && typeof parsed === "object") trCache[l] = parsed;
  } catch {}
}
const showOriginalIds = new Set();
let activeTranslateToken = 0;

function saveTrCache(lang) {
  try {
    const keys = Object.keys(trCache[lang]);
    if (keys.length > MAX_LOCAL_TR_CACHE) {
      const keep = {};
      keys.slice(keys.length - MAX_LOCAL_TR_CACHE).forEach((k) => (keep[k] = trCache[lang][k]));
      trCache[lang] = keep;
    }
    localStorage.setItem(TR_CACHE_PREFIX + lang, JSON.stringify(trCache[lang]));
  } catch {}
}

// Fast local template localization (zero API calls for radar.py's own boilerplate strings)
function localizeBoilerplate(text, lang) {
  if (!text) return "";
  if (lang === "en") {
    return text
      .replace(/^Nuevo en OpenRouter:\s*/i, "New on OpenRouter: ")
      .replace(/\bentrada \/ /g, "input / ")
      .replace(/\bsalida \/ /g, "output / ")
      .replace(/\bcache por 1M\./g, "cache per 1M.")
      .replace(/\bContexto:/g, "Context:")
      .replace(/(\d+)\s+puntos en HN\.\s*Comentarios:/g, "$1 points on HN. Comments:")
      .replace(/(\d+)\s+likes;\s*(\d+)\s+descargas\./g, "$1 likes; $2 downloads.")
      .replace(/^Repo nuevo con tema ([^;]+);\s*(\d+)\s+estrellas\./i, "New repo with topic $1; $2 stars.")
      .replace(/^Nueva versi[oó]n publicada en GitHub\./i, "New release published on GitHub.")
      .replace(/^Publicado en el blog de (.+)\.$/i, "Published on $1 blog.")
      .replace(/\(\+(\d+) versión\(es\) anterior\(es\) de este repo en el radar\)/g, "(+$1 earlier release(s) from this repo on radar)")
      .replace(/:\s*sin descripcion$/i, ": no description");
  }
  return text;
}

function isSpanishBoilerplateSummary(r) {
  if (!r) return true;
  return (
    /^\d+\s+puntos en HN\./i.test(r) ||
    /^\d+\s+likes;\s*\d+\s+descargas\./i.test(r) ||
    /^Repo nuevo con tema /i.test(r) ||
    /^\$[\d.n/d]+.*entrada \/ .*salida \/ .*cache por 1M/i.test(r) ||
    /^Nueva versi[oó]n publicada en GitHub\./i.test(r) ||
    /^Publicado en el blog de /i.test(r)
  );
}

function isPureCodeTitle(t) {
  if (!t) return true;
  // e.g. "Hugging Face: Qwen/Qwen3-32B" or "openai/codex rust-v0.175.0" or "Nuevo en OpenRouter: ..."
  return (
    /^Hugging Face:\s*\S+$/i.test(t) ||
    /^Nuevo en OpenRouter:/i.test(t) ||
    /^[a-z0-9_.-]+\/[a-z0-9_.-]+\s+v?[\w.-]+$/i.test(t)
  );
}

function needsRemoteTranslation(n, lang) {
  const isAuto = n.e === "sin-revisar";
  const tHasNonLatin = NON_LATIN_RE.test(n.t || "");
  const rHasNonLatin = NON_LATIN_RE.test(n.r || "");

  if (lang === "es") {
    // Curated stories are already in Spanish; scraped items may be English, Korean, Chinese, Russian, Japanese, etc.
    if (!isAuto) return { needT: tHasNonLatin, needR: rHasNonLatin };
    const needT = tHasNonLatin || !isPureCodeTitle(n.t);
    const needR = rHasNonLatin || (Boolean(n.r) && !isSpanishBoilerplateSummary(n.r));
    return { needT, needR };
  }
  // lang === "en": translate curated Spanish stories AND any scraped item containing non-Latin scripts (Korean, Chinese, Japanese, Russian, etc.)
  if (!isAuto) {
    return { needT: true, needR: Boolean(n.r) };
  }
  return { needT: tHasNonLatin, needR: rHasNonLatin };
}

function getDisplayFields(n) {
  const lang = currentLang;
  const cached = trCache[lang][n.id];
  const showingOriginal = showOriginalIds.has(n.id);
  const localT = localizeBoilerplate(n.t, lang);
  const localR = localizeBoilerplate(n.r, lang);
  const hasDifferent = Boolean(cached && ((cached.t && cached.t !== n.t && cached.t !== localT) || (cached.r && cached.r !== n.r && cached.r !== localR)));

  if (!showingOriginal && hasDifferent) {
    return {
      t: cached.t || localT,
      r: cached.r || localR,
      srcLang: cached.src || "",
      hasTranslation: true,
      isTranslatedView: true,
    };
  }
  return {
    t: showingOriginal ? n.t : localT,
    r: showingOriginal ? n.r : localR,
    srcLang: cached?.src || "",
    hasTranslation: hasDifferent,
    isTranslatedView: false,
  };
}

let autoItems = [];
let pendingAutoItems = null;
let lastPayloadMeta = null;
let lastSyncIso = null;
let isSyncing = false;
let autoRefreshEnabled = true;
let secondsLeft = REFRESH_INTERVAL_SEC;
let visibleLimit = PAGE_SIZE;
let lastRenderedSlice = [];
const selCats = new Set();

function L() {
  return UI[currentLang];
}

function relativeTime(isoStr) {
  if (!isoStr) return currentLang === "en" ? "no record" : "sin registro";
  const diffSec = Math.max(0, Math.round((Date.now() - Date.parse(isoStr)) / 1000));
  return L().relTime(diffSec);
}

function getAllItems() {
  const vistos = new Set(CURATED_NEWS.map((n) => n.id));
  const out = CURATED_NEWS.slice();
  const extra = [];
  autoItems.concat(imported).forEach((n) => {
    if (!vistos.has(n.id) && !yaCurada(n) && !descartadas.has(n.id)) {
      vistos.add(n.id);
      extra.push(n);
    }
  });
  const grupos = {};
  extra.forEach((n) => {
    if (n.g) (grupos[n.g] = grupos[n.g] || []).push(n);
  });
  const quitar = new Set();
  const nota = {};
  Object.keys(grupos).forEach((g) => {
    const arr = grupos[g].slice().sort((x, y) => y.f.localeCompare(x.f) || y.id.localeCompare(x.id));
    arr.slice(1).forEach((n) => quitar.add(n.id));
    if (arr.length > 1) nota[arr[0].id] = arr.length - 1;
  });
  extra.forEach((n) => {
    if (quitar.has(n.id)) return;
    out.push(
      nota[n.id]
        ? Object.assign({}, n, { r: `${n.r} (+${nota[n.id]} versión(es) anterior(es) de este repo en el radar)` })
        : n
    );
  });
  return out;
}

function refFecha(items) {
  const hoy = todayStr();
  let m = "";
  items.forEach((n) => {
    if (n.f > m && n.f <= hoy) m = n.f;
  });
  return m || hoy;
}

function applyStaticI18n() {
  const dict = L();
  document.documentElement.lang = currentLang === "en" ? "en" : "es-MX";
  document.title = dict.pageTitle;
  $("#langEsBtn").classList.toggle("on", currentLang === "es");
  $("#langEnBtn").classList.toggle("on", currentLang === "en");
  $("#q").placeholder = dict.searchPlaceholder;
  $("#translatingPill").textContent = dict.translating;

  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.dataset.i18n;
    if (typeof dict[key] === "string") {
      el.textContent = dict[key];
    }
  });

  const dark = document.documentElement.dataset.theme === "dark";
  $("#themeBtn").textContent = dark ? dict.themeLight : dict.themeDark;
}

function updateKpis(items) {
  const loc = currentLang === "en" ? "en-US" : "es-MX";
  $("#kpiTotal").textContent = items.length.toLocaleString(loc);
  $("#kpiAlerts").textContent = items.filter((n) => n.e === "sin-revisar" && n.al).length.toLocaleString(loc);
  $("#kpiCurated").textContent = CURATED_NEWS.length.toLocaleString(loc);
  const liveOk = lastPayloadMeta?.liveSources
    ? Object.values(lastPayloadMeta.liveSources).filter((s) => s.ok).length
    : 0;
  const archiveCount = Object.keys(lastPayloadMeta?.archiveSources || {}).length;
  $("#kpiSources").textContent = liveOk
    ? `${liveOk} live / ${archiveCount || 7} total`
    : `${archiveCount || 7} ${currentLang === "en" ? "active" : "activas"}`;
  $("#descCount").textContent = descartadas.size;
}

function buildFilters() {
  const items = getAllItems();
  const dict = L();
  updateKpis(items);
  const counts = {};
  items.forEach((n) => n.c.forEach((c) => (counts[c] = (counts[c] || 0) + 1)));
  $("#cats").innerHTML = Object.keys(dict.cats)
    .map((k) => `<button class="chip${selCats.has(k) ? " on" : ""}" data-c="${k}">${dict.cats[k]} (${counts[k] || 0})</button>`)
    .join("");
  const provs = [...new Set(items.map((n) => n.p))].sort((a, b) => a.localeCompare(b, currentLang));
  const cur = $("#prov").value;
  $("#prov").innerHTML =
    `<option value="">${esc(dict.allCompanies)}</option>` +
    provs.map((p) => `<option${p === cur ? " selected" : ""}>${esc(p)}</option>`).join("");
}

function renderCard(n) {
  const dict = L();
  const isAuto = n.e === "sin-revisar";
  const isAlert = isAuto && n.al;
  const cls = `card${isAlert ? " is-alert" : ""}${!isAuto ? " is-curated" : ""}`;
  const disp = getDisplayFields(n);

  const langName = disp.srcLang && dict.langNames?.[disp.srcLang];
  const trBtnLabel = disp.isTranslatedView
    ? langName && disp.srcLang !== currentLang
      ? dict.translatedFrom(langName)
      : dict.translatedBadge
    : dict.originalBadge;

  return `
    <article class="${cls}" data-id="${esc(n.id)}">
      <div class="meta">
        <span class="mono">${esc(n.f)}</span>
        <span>·</span>
        <span class="prov-badge">${esc(n.p)}</span>
        <span class="tag st-${esc(n.e)}">${esc(dict.estLabel[n.e] || n.e)}</span>
        ${
          isAuto
            ? isAlert
              ? `<span class="tag st-alerta">${esc(dict.alertBadge)}</span>`
              : ""
            : `<span class="d-score" title="${n.d}/5">${"●".repeat(n.d || 0)}${"○".repeat(5 - (n.d || 0))}</span>`
        }
      </div>
      <h3><a href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">${esc(disp.t)}</a></h3>
      <div class="summary">${esc(disp.r)}</div>
      ${
        disp.hasTranslation
          ? `<div><button class="tr-toggle${disp.isTranslatedView ? "" : " showing-orig"}" data-toggle-tr="${esc(n.id)}">${esc(trBtnLabel)}</button></div>`
          : ""
      }
      ${
        n.x
          ? `<div class="probar">
               <div class="probar-body"><b>${esc(dict.tryIt)}</b> <code>${esc(n.x)}</code></div>
               <button class="copy-mini" data-copy-cmd="${esc(n.x)}">${esc(dict.copy)}</button>
             </div>`
          : ""
      }
      <div class="meta">${n.c.map((c) => `<span class="tag">${esc(dict.cats[c] || c)}</span>`).join("")}</div>
      <div class="card-foot">
        <div>
          <a href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">${esc(dict.openSource)}</a>
          ${n.u2 ? ` · <a href="${esc(n.u2)}" target="_blank" rel="noopener noreferrer">${esc(dict.source2)}</a>` : ""}
        </div>
        ${
          isAuto
            ? `<div class="card-actions">
                 <button class="copy-mini" data-copy="${esc(n.id)}">${esc(dict.promote)}</button>
                 <button class="copy-mini" data-desc="${esc(n.id)}">${esc(dict.discard)}</button>
               </div>`
            : `<span class="tag">${n.v === "oficial" ? esc(dict.officialSource) : esc(n.v)}</span>`
        }
      </div>
    </article>`;
}

async function translateVisibleCards(slice) {
  const token = ++activeTranslateToken;
  const lang = currentLang;

  // Collect cards needing translation not yet in cache
  const queue = [];
  for (const n of slice) {
    if (trCache[lang][n.id]) continue;
    const { needT, needR } = needsRemoteTranslation(n, lang);
    if (!needT && !needR) continue;
    queue.push({ n, needT, needR });
  }

  if (!queue.length) {
    $("#translatingPill").classList.add("hidden");
    return;
  }

  $("#translatingPill").classList.remove("hidden");

  // Process in crisp batches of 12 cards (<= 24 texts per POST) so cards update progressively
  const BATCH_CARDS = 12;
  try {
    for (let start = 0; start < queue.length; start += BATCH_CARDS) {
      if (token !== activeTranslateToken || lang !== currentLang) return;
      const batch = queue.slice(start, start + BATCH_CARDS);
      const texts = [];
      const slots = [];

      batch.forEach(({ n, needT, needR }) => {
        const slot = { id: n.id, localT: localizeBoilerplate(n.t, lang), localR: localizeBoilerplate(n.r, lang), tIdx: -1, rIdx: -1 };
        if (needT) {
          slot.tIdx = texts.length;
          texts.push(n.t);
        }
        if (needR) {
          slot.rIdx = texts.length;
          texts.push(n.r);
        }
        slots.push(slot);
      });

      const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ to: lang, texts }),
      });
      if (!res.ok) break;
      const data = await res.json();
      const trs = Array.isArray(data?.translations) ? data.translations : [];
      const dets = Array.isArray(data?.detected) ? data.detected : [];
      if (token !== activeTranslateToken || lang !== currentLang) return;

      let updatedAny = false;
      slots.forEach((s) => {
        const tOut = s.tIdx >= 0 && trs[s.tIdx] ? trs[s.tIdx] : s.localT;
        const rOut = s.rIdx >= 0 && trs[s.rIdx] ? trs[s.rIdx] : s.localR;
        const src = (s.tIdx >= 0 && dets[s.tIdx]) || (s.rIdx >= 0 && dets[s.rIdx]) || "";
        trCache[lang][s.id] = { t: tOut, r: rOut, src };
        updatedAny = true;
      });

      if (updatedAny) {
        saveTrCache(lang);
        // Patch only the cards currently in the DOM without jumping scroll
        const mapById = new Map(lastRenderedSlice.map((item) => [item.id, item]));
        slots.forEach((s) => {
          const item = mapById.get(s.id);
          if (!item) return;
          const el = $("#list").querySelector(`article[data-id="${CSS.escape(s.id)}"]`);
          if (el) el.outerHTML = renderCard(item);
        });
      }
    }
  } catch {
    // Silent fallback: cards remain in original language
  } finally {
    if (token === activeTranslateToken) {
      $("#translatingPill").classList.add("hidden");
    }
  }
}

function render(resetLimit = false) {
  if (resetLimit) visibleLimit = PAGE_SIZE;
  const dict = L();
  const loc = currentLang === "en" ? "en-US" : "es-MX";
  const items = getAllItems();
  const q = norm($("#q").value).split(/\s+/).filter(Boolean);
  const prov = $("#prov").value;
  const est = $("#est").value;
  const rango = +$("#rango").value;
  const disr = $("#disr").checked;
  const ofi = $("#ofi").checked;
  const REF = refFecha(items);

  const res = items.filter((n) => {
    if (selCats.size && !n.c.some((c) => selCats.has(c))) return false;
    if (prov && n.p !== prov) return false;
    if (est === "alerta") {
      if (!(n.e === "sin-revisar" && n.al)) return false;
    } else if (est && n.e !== est) return false;
    if (rango && dias(n.f, REF) > rango) return false;
    if (disr && !(n.e !== "sin-revisar" && (n.d || 0) >= 4)) return false;
    if (ofi && n.v !== "oficial") return false;
    if (q.length) {
      const tr = trCache[currentLang][n.id];
      const hay = norm(
        [n.t, n.r, tr?.t || "", tr?.r || "", n.x, n.p, n.f, n.c.map((c) => dict.cats[c] || c).join(" ")].join(" ")
      );
      if (!q.every((w) => expande(w).some((s) => coincide(hay, s)))) return false;
    }
    return true;
  });

  res.sort(
    $("#orden").value === "d"
      ? (a, b) => (b.d || 0) - (a.d || 0) || b.f.localeCompare(a.f)
      : (a, b) => b.f.localeCompare(a.f) || (b.d || 0) - (a.d || 0)
  );

  $("#count").textContent = dict.countLine(
    Math.min(visibleLimit, res.length).toLocaleString(loc),
    res.length.toLocaleString(loc),
    items.length.toLocaleString(loc)
  );
  $("#refinfo").textContent = rango ? dict.windowFrom(REF) : "";

  const slice = res.slice(0, visibleLimit);
  lastRenderedSlice = slice;
  $("#list").innerHTML = slice.length
    ? slice.map(renderCard).join("")
    : `<div class="empty">${esc(dict.empty)}</div>`;

  const remaining = res.length - slice.length;
  if (remaining > 0) {
    $("#loadMoreWrap").classList.remove("hidden");
    $("#loadMoreBtn").textContent = dict.loadMore(Math.min(PAGE_SIZE, remaining), remaining);
  } else {
    $("#loadMoreWrap").classList.add("hidden");
  }

  translateVisibleCards(slice);
}

function renderSources() {
  const dict = L();
  const live = lastPayloadMeta?.liveSources || {};
  const archive = lastPayloadMeta?.archiveSources || {};
  const keys = Object.keys(dict.sourceMeta);

  $("#sourcesGrid").innerHTML = keys
    .map((k) => {
      const info = dict.sourceMeta[k];
      const lv = live[k];
      const ar = archive[k];
      let statusHtml = `<span class="muted">${esc(dict.waiting)}</span>`;
      if (lv) {
        statusHtml = lv.ok
          ? `<span class="status-ok">${esc(dict.liveOk(lv.count, lv.ms))}</span>`
          : `<span class="status-err">${esc(dict.liveErr(lv.error || "timeout"))}</span>`;
      } else if (ar) {
        statusHtml = `<span class="status-ok">${esc(dict.archiveOk)}</span>`;
      }
      return `
        <div class="source-card">
          <div class="source-head">
            <span class="source-name">${esc(info.label)}</span>
          </div>
          <div>${statusHtml}</div>
          <div class="muted" style="font-size:12.5px">${esc(info.desc)}</div>
          <div class="mono muted" style="font-size:11.5px;margin-top:auto">
            ${ar ? esc(dict.lastFullSweep(relativeTime(ar))) : esc(dict.liveQueried)}
          </div>
        </div>`;
    })
    .join("");
}

function renderCalculator() {
  const loc = currentLang === "en" ? "en-US" : "es-MX";
  const inK = Number($("#slIn").value);
  const cacheK = Number($("#slCache").value);
  const outK = Number($("#slOut").value);
  $("#valIn").textContent = `${inK.toLocaleString(loc)}K`;
  $("#valCache").textContent = `${cacheK.toLocaleString(loc)}K`;
  $("#valOut").textContent = `${outK.toLocaleString(loc)}K`;

  const rows = CALC_MODELS.map((m) => {
    const cost = (inK / 1000) * m.inp + (cacheK / 1000) * m.cache + (outK / 1000) * m.out;
    const sessions = cost > 0 ? Math.floor(100 / cost) : 0;
    return { ...m, cost, sessions };
  }).sort((a, b) => a.cost - b.cost);

  $("#calcBody").innerHTML = rows
    .map(
      (r) => `
      <tr>
        <td><b>${esc(r.name)}</b></td>
        <td class="num">$${r.inp.toFixed(2)}</td>
        <td class="num">$${r.out.toFixed(2)}</td>
        <td class="num">$${r.cache.toFixed(3)}</td>
        <td class="num" style="color:var(--acc);font-weight:700">$${r.cost.toFixed(3)}</td>
        <td class="num">~${r.sessions.toLocaleString(loc)}</td>
      </tr>`
    )
    .join("");
}

function updateLiveBar() {
  const dict = L();
  if (lastSyncIso) {
    $("#lastSyncText").textContent = dict.updatedRel(relativeTime(lastSyncIso), lastPayloadMeta?.liveAdded || 0);
    $("#lastSyncText").title = new Date(lastSyncIso).toLocaleString(currentLang === "en" ? "en-US" : "es-MX");
  }
  if (autoRefreshEnabled) {
    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");
    $("#countdownText").textContent = dict.nextSync(mm, ss);
    $("#livePill").classList.remove("paused");
    $("#liveStateText").textContent = isSyncing ? dict.updating : dict.live;
    $("#toggleAutoBtn").textContent = dict.pauseAuto;
  } else {
    $("#countdownText").textContent = dict.autoPaused;
    $("#livePill").classList.add("paused");
    $("#liveStateText").textContent = dict.paused;
    $("#toggleAutoBtn").textContent = dict.resumeAuto;
  }

  if (lastPayloadMeta?.archiveUpdatedAt) {
    $("#footerMeta").textContent = dict.footerMeta(relativeTime(lastPayloadMeta.archiveUpdatedAt), lastPayloadMeta.durationMs || 0);
  }
}

function setLanguage(lang) {
  const next = lang === "en" ? "en" : "es";
  if (next === currentLang) return;
  currentLang = next;
  localStorage.setItem(LANG_KEY, next);
  showOriginalIds.clear();
  applyStaticI18n();
  buildFilters();
  renderCalculator();
  renderSources();
  updateLiveBar();
  render(false);
}

async function loadInitialStaticSnapshot() {
  try {
    const [itemsRes, metaRes] = await Promise.all([
      fetch("/data/nuevos.json"),
      fetch("/data/meta.json").catch(() => null),
    ]);
    if (itemsRes.ok) {
      const raw = await itemsRes.json();
      if (Array.isArray(raw)) {
        autoItems = raw.filter(valida).map(mapAuto);
      }
    }
    if (metaRes && metaRes.ok) {
      const meta = await metaRes.json();
      lastPayloadMeta = {
        archiveUpdatedAt: meta.updatedAt,
        archiveSources: meta.sources || {},
        liveSources: {},
      };
      lastSyncIso = meta.updatedAt;
    }
    buildFilters();
    render();
    renderSources();
    updateLiveBar();
  } catch {
    // Will hydrate from /api/live
  }
}

async function syncLive({ force = false, silent = false } = {}) {
  if (isSyncing) return;
  isSyncing = true;
  $("#refreshNowBtn").disabled = true;
  $("#refreshIcon").classList.add("spin");
  updateLiveBar();

  try {
    const url = force ? `/api/live?fresh=1&_t=${Date.now()}` : `/api/live`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    const mapped = (Array.isArray(payload.items) ? payload.items : []).filter(valida).map(mapAuto);

    const prevIds = new Set(autoItems.map((i) => i.id));
    const newlyArrived = mapped.filter((i) => !prevIds.has(i.id)).length;

    lastPayloadMeta = payload;
    lastSyncIso = payload.updatedAt || new Date().toISOString();
    secondsLeft = REFRESH_INTERVAL_SEC;

    if (silent && autoItems.length > 0 && newlyArrived > 0 && window.scrollY > 240) {
      pendingAutoItems = mapped;
      $("#newBannerText").textContent = L().newDetected(newlyArrived);
      $("#newBanner").classList.remove("hidden");
    } else {
      autoItems = mapped;
      pendingAutoItems = null;
      $("#newBanner").classList.add("hidden");
      buildFilters();
      render();
    }
    renderSources();
  } catch {
    if (!lastSyncIso) {
      $("#lastSyncText").textContent = L().offlineFallback;
    }
  } finally {
    isSyncing = false;
    $("#refreshNowBtn").disabled = false;
    $("#refreshIcon").classList.remove("spin");
    updateLiveBar();
  }
}

function applyPreset(name) {
  document.querySelectorAll(".preset").forEach((b) => b.classList.toggle("on", b.dataset.preset === name));
  selCats.clear();
  $("#prov").value = "";
  $("#ofi").checked = false;
  $("#est").value = "";
  $("#rango").value = "0";
  $("#disr").checked = false;

  if (name === "alerta") {
    $("#est").value = "alerta";
  } else if (name === "disruptivas") {
    $("#disr").checked = true;
  } else if (name === "24h") {
    $("#rango").value = "2";
  } else if (name === "7d") {
    $("#rango").value = "7";
  }
  buildFilters();
  render(true);
}

function showTab(tab) {
  document.querySelectorAll("nav.tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === tab));
  ["noticias", "comparativos", "fuentes"].forEach((x) => $("#tab-" + x).classList.toggle("hidden", x !== tab));
}

function copyText(txt, btn) {
  const dict = L();
  const done = () => {
    if (!btn) return;
    const prev = btn.textContent;
    btn.textContent = dict.copied;
    setTimeout(() => (btn.textContent = prev), 1400);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(txt).then(done, () => window.prompt(dict.copy, txt));
  } else {
    window.prompt(dict.copy, txt);
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

// Event Listeners
$("#langEsBtn").addEventListener("click", () => setLanguage("es"));
$("#langEnBtn").addEventListener("click", () => setLanguage("en"));

$("#themeBtn").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  $("#themeBtn").textContent = next === "dark" ? L().themeLight : L().themeDark;
});

$("#refreshNowBtn").addEventListener("click", () => syncLive({ force: true, silent: false }));
$("#toggleAutoBtn").addEventListener("click", () => {
  autoRefreshEnabled = !autoRefreshEnabled;
  updateLiveBar();
});

$("#applyPendingBtn").addEventListener("click", () => {
  if (pendingAutoItems) {
    autoItems = pendingAutoItems;
    pendingAutoItems = null;
    $("#newBanner").classList.add("hidden");
    buildFilters();
    render(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
});

document.querySelectorAll(".preset").forEach((btn) =>
  btn.addEventListener("click", () => applyPreset(btn.dataset.preset))
);

document.querySelectorAll(".kpi").forEach((el) =>
  el.addEventListener("click", () => {
    const k = el.dataset.kpi;
    if (k === "sources") {
      showTab("fuentes");
    } else {
      showTab("noticias");
      if (k === "alerts") applyPreset("alerta");
      else if (k === "curated") applyPreset("disruptivas");
      else applyPreset("all");
    }
  })
);

document.querySelector("nav.tabs").addEventListener("click", (e) => {
  if (e.target.dataset.tab) showTab(e.target.dataset.tab);
});

$("#cats").addEventListener("click", (e) => {
  const k = e.target.dataset.c;
  if (!k) return;
  selCats.has(k) ? selCats.delete(k) : selCats.add(k);
  buildFilters();
  render(true);
});

["#q", "#prov", "#est", "#rango", "#disr", "#ofi", "#orden"].forEach((s) =>
  $(s).addEventListener("input", () => {
    document.querySelectorAll(".preset").forEach((b) => b.classList.remove("on"));
    render(true);
  })
);

$("#reset").addEventListener("click", () => {
  $("#q").value = "";
  applyPreset("all");
});

$("#loadMoreBtn").addEventListener("click", () => {
  visibleLimit += PAGE_SIZE;
  render(false);
});

$("#list").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const d = btn.dataset;
  if (d.toggleTr) {
    if (showOriginalIds.has(d.toggleTr)) showOriginalIds.delete(d.toggleTr);
    else showOriginalIds.add(d.toggleTr);
    const item = lastRenderedSlice.find((x) => x.id === d.toggleTr);
    const card = btn.closest("article");
    if (item && card) card.outerHTML = renderCard(item);
  } else if (d.copyCmd) {
    copyText(d.copyCmd, btn);
  } else if (d.copy) {
    const n = getAllItems().find((x) => x.id === d.copy);
    if (!n) return;
    const o = {
      id: n.id, f: n.f, p: n.p, c: n.c, e: "sin-confirmar", v: "secundaria", d: 3,
      t: n.t, r: n.r.replace(/ \(\+\d+ versión\(es\) anterior\(es\) de este repo en el radar\)$/, ""), x: n.x, u: n.u,
    };
    const txt = "{" + Object.keys(o).map((k) => `${k}:${JSON.stringify(o[k])}`).join(",\n ") + "},";
    copyText(txt, btn);
  } else if (d.desc) {
    descartadas.add(d.desc);
    try { localStorage.setItem(DISCARD_KEY, JSON.stringify([...descartadas])); } catch {}
    buildFilters();
    render();
  }
});

document.addEventListener("keydown", (e) => {
  if (e.key === "/" && document.activeElement !== $("#q") && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || "")) {
    e.preventDefault();
    showTab("noticias");
    $("#q").focus();
  }
});

["#slIn", "#slCache", "#slOut"].forEach((s) => $(s).addEventListener("input", renderCalculator));

$("#file").addEventListener("change", async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const data = JSON.parse(await f.text());
    const ids = new Set(getAllItems().map((n) => n.id));
    const nuevos = (Array.isArray(data) ? data : []).filter((n) => valida(n) && !ids.has(n.id)).map(mapAuto);
    imported = imported.concat(nuevos);
    try { localStorage.setItem(IMPORT_KEY, JSON.stringify(imported)); } catch {}
    $("#impmsg").textContent = currentLang === "en"
      ? `Imported ${nuevos.length} new items (duplicates skipped).`
      : `Importadas ${nuevos.length} notas nuevas (duplicadas ignoradas).`;
    buildFilters();
    render();
  } catch {
    $("#impmsg").textContent = currentLang === "en"
      ? "File is not a valid radar JSON."
      : "El archivo no es un JSON válido del radar.";
  }
});

$("#borrar").addEventListener("click", () => {
  imported = [];
  try { localStorage.removeItem(IMPORT_KEY); } catch {}
  $("#impmsg").textContent = currentLang === "en" ? "Imported notes cleared." : "Notas importadas borradas.";
  buildFilters();
  render();
});

$("#restaurar").addEventListener("click", () => {
  descartadas = new Set();
  try { localStorage.removeItem(DISCARD_KEY); } catch {}
  $("#impmsg").textContent = currentLang === "en" ? "Dismissed notes restored." : "Notas descartadas restauradas.";
  buildFilters();
  render();
});

$("#clearTrCache").addEventListener("click", () => {
  trCache.es = {};
  trCache.en = {};
  try {
    localStorage.removeItem(TR_CACHE_PREFIX + "es");
    localStorage.removeItem(TR_CACHE_PREFIX + "en");
  } catch {}
  $("#impmsg").textContent = currentLang === "en" ? "Translation cache cleared." : "Caché de traducciones limpiada.";
  render(false);
});

// Auto-refresh ticker
setInterval(() => {
  if (autoRefreshEnabled && !isSyncing) {
    secondsLeft -= 1;
    if (secondsLeft <= 0) {
      syncLive({ force: false, silent: true });
    }
  }
  updateLiveBar();
}, 1000);

// Boot
initTheme();
applyStaticI18n();
renderCalculator();
buildFilters();
render();
await loadInitialStaticSnapshot();
syncLive({ force: false, silent: false });
