import { CURATED_NEWS } from "/data/curated.js";

const CATS = {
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
};

const ESTLABEL = {
  disponible: "listado oficial",
  preview: "preview",
  anunciado: "anunciado",
  "sin-confirmar": "sin confirmar",
  contexto: "solo informativo",
  "sin-revisar": "radar: sin revisar",
};

const SOURCE_META = {
  openrouter: { label: "OpenRouter API", desc: "Nuevos modelos y tarifas de tokens" },
  github: { label: "GitHub Releases", desc: "Claude Code, Codex, Vercel Skills, Gemini CLI, Ollama, vLLM" },
  gh_nuevos: { label: "GitHub Repos Nuevos", desc: "Temas agent-skills, claude-code y mcp-server (cada hora)" },
  hf: { label: "Hugging Face (14 orgs)", desc: "OpenAI, DeepSeek, Qwen, Meta, Google, Mistral, Liquid AI…" },
  hf_trending: { label: "Hugging Face Trending", desc: "Modelos en tendencia de los últimos 14 días (en vivo)" },
  blogs: { label: "Blogs de Laboratorios", desc: "OpenAI, Google AI, Hugging Face y Simon Willison" },
  hn: { label: "Hacker News", desc: "Discusiones técnicas filtradas por tracción (Algolia)" },
  arxiv: { label: "arXiv Papers", desc: "cs.CL, cs.AI y cs.LG (cada hora)" },
};

const CALC_MODELS = [
  { name: "Claude Haiku 5.5 (≤100K)", inp: 0.10, out: 0.50, cache: 0.01 },
  { name: "DeepSeek V4.1 Flash", inp: 0.15, out: 0.60, cache: 0.003 },
  { name: "GPT-6 Luna", inp: 0.10, out: 0.50, cache: 0.01 },
  { name: "MiniMax M3.1 Flash", inp: 0.15, out: 0.60, cache: 0.015 },
  { name: "Mercury 3 (estándar)", inp: 0.20, out: 0.70, cache: 0.02 },
  { name: "GPT-6.1 Terra", inp: 1.00, out: 5.00, cache: 0.05 },
  { name: "GPT-6.1 Sol", inp: 2.00, out: 10.00, cache: 0.10 },
  { name: "Gemini 4 Argon (intro)", inp: 2.00, out: 10.00, cache: 0.10 },
  { name: "Kimi K3.1 Pro", inp: 2.00, out: 10.00, cache: 0.20 },
  { name: "Claude Sonnet 5.5 (caché est.)", inp: 2.00, out: 10.00, cache: 0.20 },
  { name: "Claude Opus 5.5", inp: 4.00, out: 20.00, cache: 0.20 },
  { name: "Mistral Large 4 (sin caché)", inp: 1.36, out: 4.18, cache: 1.36 },
  { name: "GPT-6 Astra", inp: 10.00, out: 50.00, cache: 1.00 },
];

const REFRESH_INTERVAL_SEC = 300; // 5 minutos
const PAGE_SIZE = 60;
const IMPORT_KEY = "radarIA.importadas";
const DISCARD_KEY = "radarIA.descartadas";
const THEME_KEY = "radarIA.theme";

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

// Synonym search matching radar-ia.html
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

function relativeTime(isoStr) {
  if (!isoStr) return "sin registro";
  const diffSec = Math.max(0, Math.round((Date.now() - Date.parse(isoStr)) / 1000));
  if (diffSec < 15) return "hace unos segundos";
  if (diffSec < 60) return `hace ${diffSec} s`;
  const min = Math.round(diffSec / 60);
  if (min < 60) return `hace ${min} min`;
  const hrs = Math.round(min / 60);
  if (hrs < 48) return `hace ${hrs} h`;
  return `hace ${Math.round(hrs / 24)} d`;
}

// State
let imported = [];
let descartadas = new Set();
try { imported = JSON.parse(localStorage.getItem(IMPORT_KEY) || "[]"); } catch {}
try { descartadas = new Set(JSON.parse(localStorage.getItem(DISCARD_KEY) || "[]")); } catch {}

let autoItems = [];
let pendingAutoItems = null;
let lastPayloadMeta = null;
let lastSyncIso = null;
let isSyncing = false;
let autoRefreshEnabled = true;
let secondsLeft = REFRESH_INTERVAL_SEC;
let visibleLimit = PAGE_SIZE;
let activePreset = "all";
const selCats = new Set();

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

function updateKpis(items) {
  $("#kpiTotal").textContent = items.length.toLocaleString("es-MX");
  $("#kpiAlerts").textContent = items.filter((n) => n.e === "sin-revisar" && n.al).length.toLocaleString("es-MX");
  $("#kpiCurated").textContent = CURATED_NEWS.length.toLocaleString("es-MX");
  const liveOk = lastPayloadMeta?.liveSources
    ? Object.values(lastPayloadMeta.liveSources).filter((s) => s.ok).length
    : 0;
  const archiveCount = Object.keys(lastPayloadMeta?.archiveSources || {}).length;
  $("#kpiSources").textContent = liveOk ? `${liveOk} live / ${archiveCount || 7} total` : `${archiveCount || 7} activas`;
  $("#descCount").textContent = descartadas.size;
}

function buildFilters() {
  const items = getAllItems();
  updateKpis(items);
  const counts = {};
  items.forEach((n) => n.c.forEach((c) => (counts[c] = (counts[c] || 0) + 1)));
  $("#cats").innerHTML = Object.keys(CATS)
    .map((k) => `<button class="chip${selCats.has(k) ? " on" : ""}" data-c="${k}">${CATS[k]} (${counts[k] || 0})</button>`)
    .join("");
  const provs = [...new Set(items.map((n) => n.p))].sort((a, b) => a.localeCompare(b, "es"));
  const cur = $("#prov").value;
  $("#prov").innerHTML =
    `<option value="">Todas las empresas</option>` +
    provs.map((p) => `<option${p === cur ? " selected" : ""}>${esc(p)}</option>`).join("");
}

function renderCard(n) {
  const isAuto = n.e === "sin-revisar";
  const isAlert = isAuto && n.al;
  const cls = `card${isAlert ? " is-alert" : ""}${!isAuto ? " is-curated" : ""}`;
  return `
    <article class="${cls}">
      <div class="meta">
        <span class="mono">${esc(n.f)}</span>
        <span>·</span>
        <span class="prov-badge">${esc(n.p)}</span>
        <span class="tag st-${esc(n.e)}">${esc(ESTLABEL[n.e] || n.e)}</span>
        ${
          isAuto
            ? isAlert
              ? `<span class="tag st-alerta" title="Regla del radar: modelo nuevo en OpenRouter, blog destacado de OpenAI/Google, HF en tendencia, repo >=50★ o HN >=100 pts">⚡ alerta</span>`
              : ""
            : `<span class="d-score" title="Disruptómetro (${n.d}/5)">${"●".repeat(n.d || 0)}${"○".repeat(5 - (n.d || 0))}</span>`
        }
      </div>
      <h3><a href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">${esc(n.t)}</a></h3>
      <div class="summary">${esc(n.r)}</div>
      ${
        n.x
          ? `<div class="probar">
               <div class="probar-body"><b>Pruébalo:</b> <code>${esc(n.x)}</code></div>
               <button class="copy-mini" data-copy-cmd="${esc(n.x)}" title="Copiar comando">Copiar</button>
             </div>`
          : ""
      }
      <div class="meta">${n.c.map((c) => `<span class="tag">${esc(CATS[c] || c)}</span>`).join("")}</div>
      <div class="card-foot">
        <div>
          <a href="${esc(n.u)}" target="_blank" rel="noopener noreferrer">Abrir fuente ↗</a>
          ${n.u2 ? ` · <a href="${esc(n.u2)}" target="_blank" rel="noopener noreferrer">Fuente 2 ↗</a>` : ""}
        </div>
        ${
          isAuto
            ? `<div class="card-actions">
                 <button class="copy-mini" data-copy="${esc(n.id)}" title="Copiar JSON para curadas.js">Promover</button>
                 <button class="copy-mini" data-desc="${esc(n.id)}" title="Ocultar en este navegador">Descartar</button>
               </div>`
            : `<span class="tag">${n.v === "oficial" ? "fuente oficial" : esc(n.v)}</span>`
        }
      </div>
    </article>`;
}

function render(resetLimit = false) {
  if (resetLimit) visibleLimit = PAGE_SIZE;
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
      const hay = norm([n.t, n.r, n.x, n.p, n.f, n.c.map((c) => CATS[c] || c).join(" ")].join(" "));
      if (!q.every((w) => expande(w).some((s) => coincide(hay, s)))) return false;
    }
    return true;
  });

  res.sort(
    $("#orden").value === "d"
      ? (a, b) => (b.d || 0) - (a.d || 0) || b.f.localeCompare(a.f)
      : (a, b) => b.f.localeCompare(a.f) || (b.d || 0) - (a.d || 0)
  );

  $("#count").textContent = `Mostrando ${Math.min(visibleLimit, res.length)} de ${res.length.toLocaleString("es-MX")} resultados (${items.length.toLocaleString("es-MX")} totales)`;
  $("#refinfo").textContent = rango ? `· Ventana desde ${REF}` : "";

  const slice = res.slice(0, visibleLimit);
  $("#list").innerHTML = slice.length
    ? slice.map(renderCard).join("")
    : `<div class="empty">Sin resultados para estos filtros. Prueba limpiando la búsqueda o cambiando la ventana de fechas.</div>`;

  const remaining = res.length - slice.length;
  if (remaining > 0) {
    $("#loadMoreWrap").classList.remove("hidden");
    $("#loadMoreBtn").textContent = `Cargar ${Math.min(PAGE_SIZE, remaining)} más (${remaining} restantes)`;
  } else {
    $("#loadMoreWrap").classList.add("hidden");
  }
}

function renderSources() {
  const live = lastPayloadMeta?.liveSources || {};
  const archive = lastPayloadMeta?.archiveSources || {};
  const keys = Object.keys(SOURCE_META);

  $("#sourcesGrid").innerHTML = keys
    .map((k) => {
      const info = SOURCE_META[k];
      const lv = live[k];
      const ar = archive[k];
      let statusHtml = `<span class="muted">En espera</span>`;
      if (lv) {
        statusHtml = lv.ok
          ? `<span class="status-ok">● Live OK (${lv.count} notas · ${lv.ms} ms)</span>`
          : `<span class="status-err">▲ Live falló (${esc(lv.error || "timeout")})</span>`;
      } else if (ar) {
        statusHtml = `<span class="status-ok">● Archivo horario OK</span>`;
      }
      return `
        <div class="source-card">
          <div class="source-head">
            <span class="source-name">${esc(info.label)}</span>
          </div>
          <div>${statusHtml}</div>
          <div class="muted" style="font-size:12.5px">${esc(info.desc)}</div>
          <div class="mono muted" style="font-size:11.5px;margin-top:auto">
            ${ar ? `Último barrido completo: ${relativeTime(ar)}` : "Consultada en tiempo real vía /api/live"}
          </div>
        </div>`;
    })
    .join("");
}

function renderCalculator() {
  const inK = Number($("#slIn").value);
  const cacheK = Number($("#slCache").value);
  const outK = Number($("#slOut").value);
  $("#valIn").textContent = `${inK.toLocaleString("es-MX")}K`;
  $("#valCache").textContent = `${cacheK.toLocaleString("es-MX")}K`;
  $("#valOut").textContent = `${outK.toLocaleString("es-MX")}K`;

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
        <td class="num">~${r.sessions.toLocaleString("es-MX")}</td>
      </tr>`
    )
    .join("");
}

function updateLiveBar() {
  if (lastSyncIso) {
    const liveDelta = lastPayloadMeta?.liveAdded ? ` · +${lastPayloadMeta.liveAdded} en vivo` : "";
    $("#lastSyncText").textContent = `Actualizado ${relativeTime(lastSyncIso)}${liveDelta}`;
    $("#lastSyncText").title = `Sincronización en vivo: ${new Date(lastSyncIso).toLocaleString("es-MX")}`;
  }
  if (autoRefreshEnabled) {
    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
    const ss = String(secondsLeft % 60).padStart(2, "0");
    $("#countdownText").textContent = `· Próx. ${mm}:${ss}`;
    $("#livePill").classList.remove("paused");
    $("#liveStateText").textContent = isSyncing ? "ACTUALIZANDO" : "EN VIVO";
    $("#toggleAutoBtn").textContent = "Pausar auto";
  } else {
    $("#countdownText").textContent = "· Auto pausado";
    $("#livePill").classList.add("paused");
    $("#liveStateText").textContent = "PAUSADO";
    $("#toggleAutoBtn").textContent = "Reanudar auto";
  }

  if (lastPayloadMeta?.archiveUpdatedAt) {
    $("#footerMeta").textContent = `Archivo horario: ${relativeTime(lastPayloadMeta.archiveUpdatedAt)} · Live API: ${lastPayloadMeta.durationMs || 0} ms`;
  }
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
      $("#newBannerText").textContent = `Se detectaron ${newlyArrived} nota(s) nueva(s) en vivo.`;
      $("#newBanner").classList.remove("hidden");
    } else {
      autoItems = mapped;
      pendingAutoItems = null;
      $("#newBanner").classList.add("hidden");
      buildFilters();
      render();
    }
    renderSources();
  } catch (err) {
    if (!lastSyncIso) {
      $("#lastSyncText").textContent = "Usando archivo local (sin conexión a /api/live)";
    }
  } finally {
    isSyncing = false;
    $("#refreshNowBtn").disabled = false;
    $("#refreshIcon").classList.remove("spin");
    updateLiveBar();
  }
}

function applyPreset(name) {
  activePreset = name;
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
  const done = () => {
    if (!btn) return;
    const prev = btn.textContent;
    btn.textContent = "¡Copiado!";
    setTimeout(() => (btn.textContent = prev), 1400);
  };
  if (navigator.clipboard?.writeText) {
    navigator.clipboard.writeText(txt).then(done, () => window.prompt("Copia este texto:", txt));
  } else {
    window.prompt("Copia este texto:", txt);
  }
}

function initTheme() {
  const saved = localStorage.getItem(THEME_KEY);
  const dark = saved ? saved === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#themeBtn").textContent = dark ? "☀ Claro" : "☾ Oscuro";
}

// Event Listeners
$("#themeBtn").addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  localStorage.setItem(THEME_KEY, next);
  $("#themeBtn").textContent = next === "dark" ? "☀ Claro" : "☾ Oscuro";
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
  if (d.copyCmd) {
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
    $("#impmsg").textContent = `Importadas ${nuevos.length} notas nuevas (duplicadas ignoradas).`;
    buildFilters();
    render();
  } catch {
    $("#impmsg").textContent = "El archivo no es un JSON válido del radar.";
  }
});

$("#borrar").addEventListener("click", () => {
  imported = [];
  try { localStorage.removeItem(IMPORT_KEY); } catch {}
  $("#impmsg").textContent = "Notas importadas borradas.";
  buildFilters();
  render();
});

$("#restaurar").addEventListener("click", () => {
  descartadas = new Set();
  try { localStorage.removeItem(DISCARD_KEY); } catch {}
  $("#impmsg").textContent = "Notas descartadas restauradas.";
  buildFilters();
  render();
});

// Auto-refresh ticker (every second updates countdown & relative time)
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
renderCalculator();
buildFilters();
render();
await loadInitialStaticSnapshot();
syncLive({ force: false, silent: false });
