const PROVIDER_COLORS = {
  OpenAI: "#10a37f",
  Anthropic: "#d97757",
  Google: "#4285f4",
  DeepSeek: "#4f46e5",
  Moonshot: "#ec4899",
  MiniMax: "#8b5cf6",
  Mistral: "#f97316",
  Inception: "#06b6d4",
  OpenRouter: "#64748b",
  Local: "#16a34a",
  Custom: "#a855f7",
};

const CUSTOM_MODELS_KEY = "radarIA.customModels";

const PRIMER_CONTENT = {
  es: {
    summary: "📖 Cómo leer esta gráfica y entender la economía de tokens (Entrada, Caché, Salida, Agentes y Multi-IA)",
    items: [
      {
        icon: "🔵",
        title: "Tokens de Entrada (Input)",
        body: "Todo lo que tú envías a la IA: tu mensaje, archivos, código o historial. 1,000 tokens equivalen aproximadamente a 750 palabras en inglés o ~600 en español. Se cobra por cada millón (1M).",
      },
      {
        icon: "🟢",
        title: "Lectura de Caché (Cache Read)",
        body: "Es texto repetido que la IA ya leyó en turnos anteriores y reutiliza con un 80–95% de descuento. En agentes de código representa entre el 96% y 99% del consumo: por eso la barra verde domina el perfil Developer.",
      },
      {
        icon: "🟠",
        title: "Tokens de Salida (Output)",
        body: "Lo que la IA escribe de respuesta (y sus pasos internos de razonamiento). Suele costar 3× a 5× más que la entrada, por eso en chats cortos o respuestas largas la barra naranja pesa mucho.",
      },
      {
        icon: "🤖",
        title: "Agentes vs. Chat cotidiano",
        body: "En un chat normal haces 1 pregunta y recibes 1 respuesta (~20K tokens). En un agente (Claude Code, Codex, Cursor), el modelo ejecuta 20–60 pasos releyendo todo el proyecto (~2M tokens por sesión).",
      },
      {
        icon: "🧩",
        title: "Cómo usarlo con múltiples IAs",
        body: "No uses un modelo de $10/$50 para todo. Combina uno económico (Haiku, DeepSeek, MiniMax) para buscar archivos, resumir y correr subagentes (80% del volumen) y reserva uno fuerte solo para arquitectura y decisiones críticas (20%).",
      },
      {
        icon: "📊",
        title: "Cómo leer las dos vistas",
        body: "En Barras ves el costo total y qué parte (azul/verde/naranja) se come tu presupuesto. En el Mapa Calidad vs. Costo busca arriba-izquierda (más puntaje por menos dinero); la línea verde punteada marca la frontera óptima.",
      },
    ],
  },
  en: {
    summary: "📖 How to read this chart & understand token economics (Input, Cache, Output, Agents & Multi-AI)",
    items: [
      {
        icon: "🔵",
        title: "Input Tokens",
        body: "Everything you send to the AI: your prompt, files, code, and chat history. 1,000 tokens is roughly ~750 English words (~1.5 pages). API pricing is quoted per 1 million (1M) tokens.",
      },
      {
        icon: "🟢",
        title: "Cache Read Tokens",
        body: "Repeated context the AI already processed in earlier turns and reuses at an 80–95% discount. In coding agents, cache reads account for 96–99% of volume — that's why the green bar dominates Developer mode.",
      },
      {
        icon: "🟠",
        title: "Output Tokens",
        body: "Everything the AI generates back (including hidden reasoning tokens). Output usually costs 3× to 5× more than input, so in daily chats or long generations the amber bar drives the bill.",
      },
      {
        icon: "🤖",
        title: "Coding Agents vs. Daily Chat",
        body: "A daily chat is 1 turn (~20K tokens). An autonomous coding agent (Claude Code, Codex, Cursor) runs 20–60 tool turns re-reading your repo context each time (~2M tokens per session).",
      },
      {
        icon: "🧩",
        title: "Multi-AI Routing Strategy",
        body: "Never use a $10/$50 flagship for everything. Route high-volume exploration, tests, and subagents (80% of calls) to budget models (Haiku, DeepSeek, MiniMax) and save flagships for hard architecture (20%).",
      },
      {
        icon: "📊",
        title: "How to read both views",
        body: "In Cost Bars, bar length is total cost and colors show where your money goes. In the Quality vs. Cost Map, top-left is best (higher score for less money); the dashed green line is the Pareto optimal frontier.",
      },
    ],
  },
};

const BASE_MODELS = [
  {
    id: "claude-haiku-5.5",
    name: "Claude Haiku 5.5",
    provider: "Anthropic",
    inp: 0.10, out: 0.50, cache: 0.01,
    score: 39.2, scoreLbl: "TB4 39.2% · OSWorld 72.4%",
    context: "1M (≤100K promo)", open: false, tier: "budget",
    bestFor: ["everyday", "volume", "developer"],
    noteEs: "Excelente punto de entrada: rapidísimo, baratísimo y el mejor en uso de interfaces (OSWorld 72.4%).",
    noteEn: "Best entry point: fast, ultra-cheap, and top published computer-use score (OSWorld 72.4%).",
  },
  {
    id: "deepseek-v4.1-flash",
    name: "DeepSeek V4.1 Flash",
    provider: "DeepSeek",
    inp: 0.15, out: 0.60, cache: 0.003,
    score: 48.0, scoreLbl: "Est. económico alto",
    context: "128K+", open: true, tier: "budget",
    bestFor: ["everyday", "volume", "developer"],
    noteEs: "La lectura de caché más barata del mercado ($0.003/1M): imbatible para agentes largos y alto volumen.",
    noteEn: "Lowest cache-read price ($0.003/1M): unbeatable for long agent loops and high-volume automation.",
  },
  {
    id: "gpt-6-luna",
    name: "GPT-6 Luna",
    provider: "OpenAI",
    inp: 0.10, out: 0.50, cache: 0.01,
    score: 16.4, scoreLbl: "TB4 16.4%",
    context: "128K+", open: false, tier: "budget",
    bestFor: ["everyday", "volume"],
    noteEs: "Ultra económico para chat sencillo y tareas cotidianas ligeras; limitado para ingeniería compleja.",
    noteEn: "Ultra-cheap for everyday chat and simple writing; limited for complex coding benchmarks.",
  },
  {
    id: "minimax-m3.1-flash",
    name: "MiniMax M3.1 Flash",
    provider: "MiniMax",
    inp: 0.15, out: 0.60, cache: 0.015,
    score: 73.7, scoreLbl: "DeepSWE 73.7% · 200+ tok/s",
    context: "256K+", open: false, tier: "budget",
    bestFor: ["developer", "everyday", "volume"],
    noteEs: "Sorpresa en calidad/precio para código real (73.7% en DeepSWE) a costo de modelo económico.",
    noteEn: "Standout value for real-repo coding (73.7% DeepSWE) at budget-tier pricing.",
  },
  {
    id: "mercury-3",
    name: "Mercury 3 (Difusión)",
    provider: "Inception",
    inp: 0.20, out: 0.70, cache: 0.02,
    score: 52.0, scoreLbl: "1,068 tok/s (difusión)",
    context: "1M", open: false, tier: "budget",
    bestFor: ["everyday", "volume"],
    noteEs: "Generación por difusión en paralelo a 1,068 tok/s: respuestas casi instantáneas para uso diario.",
    noteEn: "Parallel diffusion LLM at 1,068 tok/s: near-instant responses for everyday and interactive apps.",
  },
  {
    id: "gemini-3.8-flash",
    name: "Gemini 3.8 Flash",
    provider: "Google",
    inp: 0.75, out: 3.75, cache: 0.18,
    score: 56.0, scoreLbl: "Flash multimodal",
    context: "1M", open: false, tier: "balanced",
    bestFor: ["everyday", "analysis"],
    noteEs: "Muy sólido para lectura masiva de documentos, video/audio y uso cotidiano avanzado.",
    noteEn: "Strong all-rounder for long documents, multimodal input, and advanced everyday tasks.",
  },
  {
    id: "gpt-6.1-terra",
    name: "GPT-6.1 Terra",
    provider: "OpenAI",
    inp: 1.00, out: 5.00, cache: 0.05,
    score: 50.3, scoreLbl: "TB4 50.3% · 1.05M ctx",
    context: "1.05M", open: false, tier: "balanced",
    bestFor: ["developer", "analysis"],
    noteEs: "Mitad de precio que Sol con caché muy barata ($0.05/1M): gran balance para agentes de código.",
    noteEn: "Half the price of Sol with cheap cache ($0.05/1M): strong mid-tier balance for coding agents.",
  },
  {
    id: "mistral-large-4",
    name: "Mistral Large 4",
    provider: "Mistral",
    inp: 1.36, out: 4.18, cache: 1.36,
    score: 61.7, scoreLbl: "DeepSWE 61.7% · TB4 28.3%",
    context: "256K+", open: true, tier: "balanced",
    bestFor: ["analysis"],
    noteEs: "1T parámetros (52B activos); sin tarifa de caché reducida publicada, lo que encarece sesiones largas.",
    noteEn: "1T MoE (52B active); without discounted cache pricing, long agent sessions cost more.",
  },
  {
    id: "gpt-6.1-sol",
    name: "GPT-6.1 Sol",
    provider: "OpenAI",
    inp: 2.00, out: 10.00, cache: 0.10,
    score: 62.0, scoreLbl: "Default Codex CLI",
    context: "1M", open: false, tier: "balanced",
    bestFor: ["developer", "everyday"],
    noteEs: "Modelo por defecto en Codex CLI: casi la potencia de Astra a una quinta parte del costo.",
    noteEn: "Default model in Codex CLI: near-Astra capability at one-fifth of the cost.",
  },
  {
    id: "gemini-4-argon",
    name: "Gemini 4 Argon (intro)",
    provider: "Google",
    inp: 2.00, out: 10.00, cache: 0.10,
    score: 77.9, scoreLbl: "DeepSWE 77.9% · 95% caché",
    context: "1M salida", open: false, tier: "flagship",
    bestFor: ["developer", "analysis"],
    noteEs: "Puntaje más alto en DeepSWE (77.9%) con 95% de descuento en caché; acceso todavía limitado.",
    noteEn: "Top DeepSWE score (77.9%) with 95% cache discount; currently in limited preview access.",
  },
  {
    id: "kimi-k3.1-pro",
    name: "Kimi K3.1 Pro",
    provider: "Moonshot",
    inp: 2.00, out: 10.00, cache: 0.20,
    score: 65.7, scoreLbl: "TB4 65.7% · 1M ctx",
    context: "1M", open: true, tier: "flagship",
    bestFor: ["developer", "analysis"],
    noteEs: "Clase 3T con modo Highspeed y promesa de pesos abiertos; compite de tú a tú con Sonnet/Opus.",
    noteEn: "3T-class model with Highspeed mode and open-weight commitment; rivals Sonnet and Opus.",
  },
  {
    id: "claude-sonnet-5.5",
    name: "Claude Sonnet 5.5",
    provider: "Anthropic",
    inp: 2.00, out: 10.00, cache: 0.20,
    score: 70.6, scoreLbl: "TB4 70.6% (caché est.)",
    context: "1M", open: false, tier: "flagship",
    bestFor: ["developer", "everyday"],
    noteEs: "Líder en Terminal-Bench 4.0 (70.6%) con relación calidad/costo sobresaliente para desarrollo diario.",
    noteEn: "Leader on Terminal-Bench 4.0 (70.6%) with standout quality-per-dollar for daily engineering.",
  },
  {
    id: "claude-opus-5.5",
    name: "Claude Opus 5.5",
    provider: "Anthropic",
    inp: 4.00, out: 20.00, cache: 0.20,
    score: 66.4, scoreLbl: "TB4 66.4%",
    context: "1M", open: false, tier: "flagship",
    bestFor: ["developer", "analysis"],
    noteEs: "Potencia de gama alta de Anthropic para arquitectura compleja y razonamiento profundo.",
    noteEn: "Anthropic flagship for deep architecture work and complex multi-step reasoning.",
  },
  {
    id: "claude-fable-5.1",
    name: "Claude Fable 5.1",
    provider: "Anthropic",
    inp: 10.00, out: 50.00, cache: 0.25,
    score: 72.0, scoreLbl: "Tope creativo / razon.",
    context: "1M", open: false, tier: "flagship",
    bestFor: ["analysis"],
    noteEs: "Gama ultra premium de Anthropic con recorte del 75% en lectura de caché.",
    noteEn: "Ultra-premium Anthropic tier featuring a 75% cache-read price cut.",
  },
  {
    id: "gpt-6-astra",
    name: "GPT-6 Astra",
    provider: "OpenAI",
    inp: 10.00, out: 50.00, cache: 1.00,
    score: 58.2, scoreLbl: "TB4 58.2%",
    context: "1M", open: false, tier: "flagship",
    bestFor: ["analysis"],
    noteEs: "El más costoso de la tabla ($10/$50): conviene reservarlo solo para tareas donde otros fallen.",
    noteEn: "Most expensive model on the chart ($10/$50): best reserved for edge cases where cheaper models fail.",
  },
];

export const TOKEN_PROFILES = {
  developer: { inK: 200, cacheK: 1800, outK: 60, budget: 100, unitEs: "sesiones", unitEn: "sessions" },
  everyday: { inK: 15, cacheK: 5, outK: 6, budget: 10, unitEs: "chats", unitEn: "chats" },
  analysis: { inK: 500, cacheK: 100, outK: 20, budget: 25, unitEs: "análisis", unitEn: "docs" },
  volume: { inK: 50, cacheK: 400, outK: 15, budget: 50, unitEs: "tareas", unitEn: "runs" },
};
const PROFILES = TOKEN_PROFILES;

export { PROVIDER_COLORS };

const esc = (s) =>
  (s || "").toString().replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function fmtCost(v) {
  if (v < 0.001) return `$${v.toFixed(5)}`;
  if (v < 0.01) return `$${v.toFixed(4)}`;
  if (v < 1) return `$${v.toFixed(3)}`;
  return `$${v.toFixed(2)}`;
}

export function createTokenChart({ getLang, onModelsChange } = {}) {
  let savedCustom = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(CUSTOM_MODELS_KEY) || "[]");
    if (Array.isArray(parsed)) savedCustom = parsed;
  } catch {}

  const state = {
    view: "bars", // "bars" | "scatter"
    profile: "developer",
    inK: 200,
    cacheK: 1800,
    outK: 60,
    selectedProviders: new Set(), // empty = all
    tier: "all",
    sort: "cheapest",
    includeLiveOr: false,
    logScale: true,
    selectedId: "claude-sonnet-5.5",
    liveModels: [],
    customModels: savedCustom,
  };

  function saveCustomModels() {
    try {
      localStorage.setItem(CUSTOM_MODELS_KEY, JSON.stringify(state.customModels));
    } catch {}
    if (typeof onModelsChange === "function") onModelsChange(getAllModelsForSim());
  }

  function getAllModelsForSim() {
    return BASE_MODELS.concat(state.customModels, state.liveModels);
  }

  const $ = (s) => document.querySelector(s);

  function budgetInfo() {
    const p = PROFILES[state.profile];
    if (p) return p;
    return { budget: 100, unitEs: "sesiones", unitEn: "sessions" };
  }

  function parseLiveOpenRouter(items = []) {
    const existingNames = new Set(BASE_MODELS.map((m) => m.name.toLowerCase()));
    const out = [];
    const seen = new Set();
    for (const it of items) {
      if (!String(it.id || "").startsWith("or-")) continue;
      if (seen.has(it.id)) continue;
      const pm = String(it.r || "").match(/\$([\d.]+)\s+entrada\s*\/\s*\$([\d.]+)\s+salida\s*\/\s*(?:\$([\d.]+)|n\/d)\s+cache/i);
      if (!pm) continue;
      const inp = Number(pm[1]);
      const outP = Number(pm[2]);
      if (!Number.isFinite(inp) || !Number.isFinite(outP) || (inp === 0 && outP === 0)) continue;
      const cache = pm[3] ? Number(pm[3]) : inp;
      const cleanName = String(it.t || "").replace(/^Nuevo en OpenRouter:\s*/i, "").trim().slice(0, 34);
      if (!cleanName || existingNames.has(cleanName.toLowerCase())) continue;
      seen.add(it.id);
      const rawProv = String(it.p || "OpenRouter");
      const provMap = { openai: "OpenAI", anthropic: "Anthropic", google: "Google", deepseek: "DeepSeek", moonshotai: "Moonshot", minimax: "MiniMax", mistralai: "Mistral", inception: "Inception" };
      const provider = provMap[rawProv.toLowerCase()] || "OpenRouter";
      const tier = inp <= 0.35 ? "budget" : inp <= 2.2 ? "balanced" : "flagship";
      out.push({
        id: it.id,
        name: `${cleanName} (Live)`,
        provider,
        inp,
        out: outP,
        cache: Number.isFinite(cache) ? cache : inp,
        score: null,
        scoreLbl: "OpenRouter Live",
        context: (String(it.r || "").match(/Contexto:\s*([\d,]+)/i)?.[1] || "n/d"),
        open: /open|llama|qwen|deepseek|mistral|gemma/i.test(cleanName),
        tier,
        bestFor: tier === "budget" ? ["everyday", "volume"] : ["developer"],
        noteEs: `Detectado recientemente en OpenRouter (${it.f}). Precio en vivo tomado del catálogo de la API.`,
        noteEn: `Recently listed on OpenRouter (${it.f}). Live pricing pulled directly from the API feed.`,
        isLive: true,
      });
      if (out.length >= 12) break;
    }
    state.liveModels = out;
  }

  function getPool() {
    const baseAndCustom = BASE_MODELS.concat(state.customModels);
    return state.includeLiveOr ? baseAndCustom.concat(state.liveModels) : baseAndCustom;
  }

  function renderPrimer() {
    const lang = getLang() === "en" ? "en" : "es";
    const p = PRIMER_CONTENT[lang];
    const sum = $("#tePrimerSum");
    const body = $("#tePrimerBody");
    if (!sum || !body) return;
    sum.textContent = p.summary;
    body.innerHTML = `<div class="primer-grid">${p.items
      .map(
        (it) => `
      <div class="primer-item">
        <div class="primer-title"><span>${it.icon}</span><span>${esc(it.title)}</span></div>
        <p>${esc(it.body)}</p>
      </div>`
      )
      .join("")}</div>`;
  }

  function renderCustomList() {
    const isEn = getLang() === "en";
    const el = $("#teCustomList");
    if (!el) return;
    $("#cmName").placeholder = isEn ? "Model name (e.g. Qwen3-Coder local, GPT-5 mini)" : "Nombre (ej. Qwen3-Coder local, GPT-5 mini)";
    $("#cmProv").placeholder = isEn ? "Provider (e.g. Local, OpenAI)" : "Proveedor (ej. Local, OpenAI)";
    $("#cmIn").placeholder = isEn ? "Input $/1M" : "Entrada $/1M";
    $("#cmOut").placeholder = isEn ? "Output $/1M" : "Salida $/1M";
    $("#cmCache").placeholder = isEn ? "Cache $/1M (opt.)" : "Caché $/1M (opc.)";
    $("#cmScore").placeholder = isEn ? "Score % (opt.)" : "Puntaje % (opc.)";

    if (!state.customModels.length) {
      el.innerHTML = `<span class="muted" style="font-size:12px">${
        isEn
          ? "Add any custom or local model ($0/$0/$0) to compare it on the chart and use it in the Project Simulator below."
          : "Añade cualquier modelo propio o local ($0/$0/$0) para compararlo en la gráfica y usarlo en el Simulador de Proyecto."
      }</span>`;
      return;
    }
    el.innerHTML = state.customModels
      .map(
        (m) =>
          `<span class="chip on" style="display:inline-flex;align-items:center;gap:6px">${esc(m.name)} ($${m.inp}/$${m.out}) <button type="button" data-del-cm="${esc(m.id)}" style="border:none;background:transparent;color:inherit;cursor:pointer;font-weight:700;padding:0" title="${isEn ? "Remove" : "Eliminar"}">✕</button></span>`
      )
      .join("");
  }

  function computeRows() {
    const { inK, cacheK, outK } = state;
    const bInfo = budgetInfo();

    let rows = getPool()
      .filter((m) => {
        if (state.selectedProviders.size && !state.selectedProviders.has(m.provider)) return false;
        if (state.tier === "open" && !m.open) return false;
        if (["budget", "balanced", "flagship"].includes(state.tier) && m.tier !== state.tier) return false;
        return true;
      })
      .map((m) => {
        const cIn = (inK / 1000) * m.inp;
        const cCache = (cacheK / 1000) * m.cache;
        const cOut = (outK / 1000) * m.out;
        const total = cIn + cCache + cOut;
        const countForBudget = total > 0 ? Math.floor(bInfo.budget / total) : 0;
        const valueIdx = m.score && total > 0 ? m.score / Math.pow(total + 0.02, 0.42) : 0;
        return { ...m, cIn, cCache, cOut, total, countForBudget, valueIdx };
      });

    if (state.sort === "expensive") {
      rows.sort((a, b) => b.total - a.total);
    } else if (state.sort === "quality") {
      rows.sort((a, b) => (b.score || 0) - (a.score || 0) || a.total - b.total);
    } else if (state.sort === "value") {
      rows.sort((a, b) => b.valueIdx - a.valueIdx || a.total - b.total);
    } else {
      rows.sort((a, b) => a.total - b.total);
    }
    return rows;
  }

  function renderProviders() {
    const isEn = getLang() === "en";
    const provs = [...new Set(getPool().map((m) => m.provider))];
    const allOn = state.selectedProviders.size === 0;
    const html = [
      `<button class="chip${allOn ? " on" : ""}" data-prov="__all">${isEn ? "All AIs" : "Todas las IAs"}</button>`,
      ...provs.map((p) => {
        const on = state.selectedProviders.has(p);
        const col = PROVIDER_COLORS[p] || "#64748b";
        return `<button class="chip${on ? " on" : ""}" data-prov="${esc(p)}"><span class="te-prov-dot" style="background:${col};margin-right:5px"></span>${esc(p)}</button>`;
      }),
    ].join("");
    $("#teProviders").innerHTML = html;
  }

  function renderInspector(rows, minCost) {
    const isEn = getLang() === "en";
    const loc = isEn ? "en-US" : "es-MX";
    const bInfo = budgetInfo();
    const unit = isEn ? bInfo.unitEn : bInfo.unitEs;
    const el = $("#teInspector");
    if (!rows.length) {
      el.innerHTML = `<div class="muted">${isEn ? "No models match the active filters." : "Ningún modelo coincide con los filtros activos."}</div>`;
      return;
    }
    let m = rows.find((r) => r.id === state.selectedId);
    if (!m) {
      m = rows[0];
      state.selectedId = m.id;
    }
    const mult = minCost > 0 ? m.total / minCost : 1;
    const col = PROVIDER_COLORS[m.provider] || "#10b981";
    const note = isEn ? m.noteEn : m.noteEs;
    const openBadge = m.open
      ? `<span class="tag st-disponible">${isEn ? "Open weights" : "Pesos abiertos"}</span>`
      : `<span class="tag">${isEn ? "Proprietary API" : "API cerrada"}</span>`;

    el.innerHTML = `
      <div>
        <div class="meta" style="margin-bottom:4px">
          <span class="te-prov-dot" style="background:${col}"></span>
          <span class="prov-badge">${esc(m.provider)}</span>
          ${openBadge}
          <span class="tag">${esc(m.scoreLbl)}</span>
          <span class="tag">${isEn ? "Context" : "Contexto"}: ${esc(m.context)}</span>
        </div>
        <h3 class="te-ins-title">${esc(m.name)}</h3>
        <p class="muted" style="margin:0;font-size:13.2px;line-height:1.45">${esc(note)}</p>
      </div>
      <div class="te-ins-grid">
        <div class="te-ins-stat">
          <span>${isEn ? "Total cost" : "Costo total"}</span>
          <b style="color:var(--acc)">${fmtCost(m.total)}</b>
        </div>
        <div class="te-ins-stat">
          <span>${unit} / $${bInfo.budget}</span>
          <b>~${m.countForBudget.toLocaleString(loc)}</b>
        </div>
        <div class="te-ins-stat">
          <span>${isEn ? "vs. cheapest" : "vs. más barato"}</span>
          <b>${mult <= 1.05 ? "1× (🏆)" : `${mult.toFixed(1)}×`}</b>
        </div>
        <div class="te-ins-stat">
          <span style="color:#3b82f6">${isEn ? "Input share" : "Entrada"}</span>
          <b>${fmtCost(m.cIn)}</b>
        </div>
        <div class="te-ins-stat">
          <span style="color:#10b981">${isEn ? "Cache share" : "Caché"}</span>
          <b>${fmtCost(m.cCache)}</b>
        </div>
        <div class="te-ins-stat">
          <span style="color:#f59e0b">${isEn ? "Output share" : "Salida"}</span>
          <b>${fmtCost(m.cOut)}</b>
        </div>
      </div>`;
  }

  function renderBars(rows, minCost, maxCost) {
    const isEn = getLang() === "en";
    const wrap = $("#teBarsView");
    if (!rows.length) {
      wrap.innerHTML = `<div class="empty">${isEn ? "No AIs match the selected filters." : "No hay IAs que coincidan con estos filtros."}</div>`;
      return;
    }
    const denom = Math.max(maxCost, 0.0001);
    const activeProfile = PROFILES[state.profile] ? state.profile : "developer";

    wrap.innerHTML = rows
      .map((r) => {
        const wIn = (r.cIn / denom) * 100;
        const wCache = (r.cCache / denom) * 100;
        const wOut = (r.cOut / denom) * 100;
        const mult = minCost > 0 ? r.total / minCost : 1;
        const col = PROVIDER_COLORS[r.provider] || "#64748b";
        const isRec = r.bestFor?.includes(activeProfile);
        const sel = r.id === state.selectedId ? " selected" : "";

        return `
          <div class="te-bar-row${sel}" data-mid="${esc(r.id)}" tabindex="0" role="button">
            <div class="te-bar-label">
              <span class="te-bar-name">${esc(r.name)}</span>
              <span class="te-bar-prov">
                <span class="te-prov-dot" style="background:${col}"></span>
                <span>${esc(r.provider)}</span>
                ${isRec ? `<span class="te-badge-rec">${isEn ? "Ideal" : "Ideal"}</span>` : ""}
              </span>
            </div>
            <div class="te-bar-track" title="${esc(r.name)}: ${fmtCost(r.total)}">
              <div class="te-seg te-seg-in" style="width:${Math.max(wIn, r.cIn > 0 ? 0.6 : 0).toFixed(2)}%"></div>
              <div class="te-seg te-seg-cache" style="width:${Math.max(wCache, r.cCache > 0 ? 0.6 : 0).toFixed(2)}%"></div>
              <div class="te-seg te-seg-out" style="width:${Math.max(wOut, r.cOut > 0 ? 0.6 : 0).toFixed(2)}%"></div>
            </div>
            <div class="te-bar-val">
              <span>${fmtCost(r.total)}</span>
              <span class="te-bar-mult">${mult <= 1.05 ? (isEn ? "cheapest" : "más barato") : `${mult.toFixed(1)}×`}</span>
            </div>
          </div>`;
      })
      .join("");
  }

  function renderScatter(rows) {
    const isEn = getLang() === "en";
    const wrap = $("#teScatterView");
    const scored = rows.filter((r) => typeof r.score === "number" && r.total > 0);
    if (scored.length < 2) {
      wrap.innerHTML = `<div class="empty">${isEn ? "Select at least 2 benchmarked models to plot Quality vs. Cost." : "Selecciona al menos 2 modelos con puntaje para ver el mapa Calidad vs. Costo."}</div>`;
      return;
    }

    const W = 780;
    const H = 340;
    const pad = { top: 24, right: 34, bottom: 44, left: 56 };
    const innerW = W - pad.left - pad.right;
    const innerH = H - pad.top - pad.bottom;

    const minX = Math.min(...scored.map((r) => r.total));
    const maxX = Math.max(...scored.map((r) => r.total));
    const minY = Math.max(0, Math.floor((Math.min(...scored.map((r) => r.score)) - 8) / 10) * 10);
    const maxY = Math.min(100, Math.ceil((Math.max(...scored.map((r) => r.score)) + 6) / 10) * 10);

    const xScale = (val) => {
      if (state.logScale) {
        const lo = Math.log10(Math.max(minX * 0.8, 0.0001));
        const hi = Math.log10(Math.max(maxX * 1.15, minX * 1.5));
        const t = hi === lo ? 0.5 : (Math.log10(Math.max(val, 0.0001)) - lo) / (hi - lo);
        return pad.left + t * innerW;
      }
      const hi = Math.max(maxX * 1.08, minX + 0.01);
      return pad.left + ((val - 0) / hi) * innerW;
    };
    const yScale = (val) => pad.top + innerH - ((val - minY) / Math.max(maxY - minY, 1)) * innerH;

    // Pareto efficient frontier (sorted cheapest -> most expensive, strictly increasing score)
    const byCost = scored.slice().sort((a, b) => a.total - b.total || b.score - a.score);
    const pareto = [];
    let bestScore = -1;
    for (const r of byCost) {
      if (r.score > bestScore) {
        pareto.push(r);
        bestScore = r.score;
      }
    }
    const paretoPath = pareto.map((r, i) => `${i === 0 ? "M" : "L"} ${xScale(r.total).toFixed(1)} ${yScale(r.score).toFixed(1)}`).join(" ");

    // Grid lines
    const yTicks = [];
    for (let y = minY; y <= maxY; y += 10) yTicks.push(y);
    const xTicks = [minX, Math.sqrt(minX * maxX), maxX];

    const gridSvg = [
      ...yTicks.map((y) => {
        const py = yScale(y).toFixed(1);
        return `<line x1="${pad.left}" y1="${py}" x2="${W - pad.right}" y2="${py}" stroke="var(--line)" stroke-dasharray="3 3"/>
                <text x="${pad.left - 8}" y="${Number(py) + 4}" text-anchor="end" font-size="10.5" fill="var(--mute)" font-family="var(--font-mono)">${y}%</text>`;
      }),
      ...xTicks.map((x) => {
        const px = xScale(x).toFixed(1);
        return `<line x1="${px}" y1="${pad.top}" x2="${px}" y2="${H - pad.bottom}" stroke="var(--line)" stroke-dasharray="3 3"/>
                <text x="${px}" y="${H - pad.bottom + 16}" text-anchor="middle" font-size="10.5" fill="var(--mute)" font-family="var(--font-mono)">${fmtCost(x)}</text>`;
      }),
    ].join("");

    const dotsSvg = scored
      .map((r) => {
        const cx = xScale(r.total);
        const cy = yScale(r.score);
        const col = PROVIDER_COLORS[r.provider] || "#10b981";
        const isSel = r.id === state.selectedId;
        const alignRight = cx > W - 150;
        const lx = alignRight ? cx - 11 : cx + 11;
        const anchor = alignRight ? "end" : "start";
        return `
          <g>
            ${isSel ? `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="13" fill="${col}" opacity="0.22"/>` : ""}
            <circle class="te-dot" data-mid="${esc(r.id)}" cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${isSel ? 8.5 : 6.5}" fill="${col}" stroke="var(--surface)" stroke-width="2">
              <title>${esc(r.name)} (${esc(r.provider)}) · ${fmtCost(r.total)} · ${r.score}%</title>
            </circle>
            <text class="te-dot-label" x="${lx.toFixed(1)}" y="${(cy + 3.5).toFixed(1)}" text-anchor="${anchor}" font-weight="${isSel ? "700" : "500"}">${esc(r.name)}</text>
          </g>`;
      })
      .join("");

    wrap.innerHTML = `
      <div class="te-scatter-head">
        <span>${isEn ? "Top-left = highest quality at lowest cost. Dashed green line = Pareto efficient frontier." : "Arriba-izquierda = mayor calidad al menor costo. Línea punteada = frontera eficiente."}</span>
        <button class="btn-sm" id="teScaleToggle">${state.logScale ? (isEn ? "Scale: Log (switch to Linear)" : "Escala: Log (cambiar a Lineal)") : (isEn ? "Scale: Linear (switch to Log)" : "Escala: Lineal (cambiar a Log)")}</button>
      </div>
      <svg class="te-svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="Quality vs Cost Scatter Chart">
        ${gridSvg}
        <line x1="${pad.left}" y1="${H - pad.bottom}" x2="${W - pad.right}" y2="${H - pad.bottom}" stroke="var(--line-strong)"/>
        <line x1="${pad.left}" y1="${pad.top}" x2="${pad.left}" y2="${H - pad.bottom}" stroke="var(--line-strong)"/>
        ${pareto.length >= 2 ? `<path d="${paretoPath}" fill="none" stroke="var(--acc)" stroke-width="2" stroke-dasharray="6 4" opacity="0.8"/>` : ""}
        ${dotsSvg}
        <text x="${pad.left + innerW / 2}" y="${H - 6}" text-anchor="middle" font-size="11.5" fill="var(--mute)">${isEn ? "Estimated cost per usage (USD)" : "Costo estimado por uso (USD)"} →</text>
        <text x="14" y="${pad.top + innerH / 2}" text-anchor="middle" font-size="11.5" fill="var(--mute)" transform="rotate(-90 14 ${pad.top + innerH / 2})">${isEn ? "Benchmark quality score" : "Puntaje de calidad"} ↑</text>
      </svg>`;
  }

  function renderTable(rows) {
    const isEn = getLang() === "en";
    const loc = isEn ? "en-US" : "es-MX";
    const bInfo = budgetInfo();
    const unit = isEn ? bInfo.unitEn : bInfo.unitEs;
    $("#thBudgetCount").textContent = `${unit} / $${bInfo.budget}`;

    $("#calcBody").innerHTML = rows
      .map((r) => {
        const col = PROVIDER_COLORS[r.provider] || "#64748b";
        const sel = r.id === state.selectedId ? ' style="background:var(--acc-soft)"' : "";
        return `
          <tr data-mid="${esc(r.id)}"${sel}>
            <td><b>${esc(r.name)}</b></td>
            <td><span class="te-prov-dot" style="background:${col};margin-right:5px"></span>${esc(r.provider)}</td>
            <td class="num">$${r.inp.toFixed(2)}</td>
            <td class="num">$${r.out.toFixed(2)}</td>
            <td class="num">$${r.cache.toFixed(3)}</td>
            <td class="num" style="color:var(--acc);font-weight:700">${fmtCost(r.total)}</td>
            <td class="num">~${r.countForBudget.toLocaleString(loc)}</td>
          </tr>`;
      })
      .join("");
  }

  function render() {
    const isEn = getLang() === "en";
    const loc = isEn ? "en-US" : "es-MX";
    $("#valIn").textContent = `${state.inK.toLocaleString(loc)}K`;
    $("#valCache").textContent = `${state.cacheK.toLocaleString(loc)}K`;
    $("#valOut").textContent = `${state.outK.toLocaleString(loc)}K`;
    $("#slIn").value = state.inK;
    $("#slCache").value = state.cacheK;
    $("#slOut").value = state.outK;

    document.querySelectorAll(".te-profile-btn").forEach((b) => b.classList.toggle("on", b.dataset.profile === state.profile));
    document.querySelectorAll(".te-view-btn").forEach((b) => b.classList.toggle("on", b.dataset.teView === state.view));
    document.querySelectorAll("#teSortPills button").forEach((b) => b.classList.toggle("on", b.dataset.sort === state.sort));
    document.querySelectorAll("#teTiers button[data-tier]").forEach((b) => b.classList.toggle("on", b.dataset.tier === state.tier));
    $("#teLiveOrBtn").classList.toggle("on", state.includeLiveOr);
    $("#teLegend").classList.toggle("hidden", state.view !== "bars");
    $("#teBarsView").classList.toggle("hidden", state.view !== "bars");
    $("#teScatterView").classList.toggle("hidden", state.view !== "scatter");

    renderPrimer();
    renderCustomList();
    renderProviders();
    const rows = computeRows();

    if (rows.length) {
      const byCost = rows.slice().sort((a, b) => a.total - b.total);
      const cheapest = byCost[0];
      const expensive = byCost[byCost.length - 1];
      const spread = cheapest.total > 0 ? expensive.total / cheapest.total : 1;
      const bestVal = rows.slice().sort((a, b) => b.valueIdx - a.valueIdx)[0];

      $("#teCheapestVal").textContent = fmtCost(cheapest.total);
      $("#teCheapestName").textContent = cheapest.name;
      $("#teExpensiveVal").textContent = fmtCost(expensive.total);
      $("#teExpensiveName").textContent = expensive.name;
      $("#teSpreadVal").textContent = `${spread.toFixed(0)}×`;
      $("#teSpreadSub").textContent = isEn
        ? `${expensive.name} vs ${cheapest.name}`
        : `Diferencia entre extremo alto y bajo`;
      $("#teBestValScore").textContent = bestVal.score ? `${bestVal.score}%` : fmtCost(bestVal.total);
      $("#teBestValName").textContent = `${bestVal.name} (${fmtCost(bestVal.total)})`;

      if (state.view === "bars") renderBars(rows, cheapest.total, expensive.total);
      else renderScatter(rows);
      renderInspector(rows, cheapest.total);
    } else {
      $("#teCheapestVal").textContent = "—";
      $("#teCheapestName").textContent = "—";
      $("#teExpensiveVal").textContent = "—";
      $("#teExpensiveName").textContent = "—";
      $("#teSpreadVal").textContent = "—";
      $("#teSpreadSub").textContent = "—";
      $("#teBestValScore").textContent = "—";
      $("#teBestValName").textContent = "—";
      renderBars([], 0, 1);
      renderScatter([]);
      renderInspector([], 0);
    }

    renderTable(rows);
  }

  function selectModel(mid) {
    if (!mid || mid === state.selectedId) return;
    state.selectedId = mid;
    render();
  }

  // Wire events
  $("#teProfiles").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-profile]");
    if (!btn) return;
    const p = PROFILES[btn.dataset.profile];
    if (!p) return;
    state.profile = btn.dataset.profile;
    state.inK = p.inK;
    state.cacheK = p.cacheK;
    state.outK = p.outK;
    render();
  });

  ["#slIn", "#slCache", "#slOut"].forEach((sel) => {
    $(sel).addEventListener("input", () => {
      state.profile = "custom";
      state.inK = Number($("#slIn").value);
      state.cacheK = Number($("#slCache").value);
      state.outK = Number($("#slOut").value);
      render();
    });
  });

  document.querySelector(".te-view-switch").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-te-view]");
    if (!btn) return;
    state.view = btn.dataset.teView;
    render();
  });

  $("#teProviders").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-prov]");
    if (!btn) return;
    const p = btn.dataset.prov;
    if (p === "__all") {
      state.selectedProviders.clear();
    } else {
      if (state.selectedProviders.has(p)) state.selectedProviders.delete(p);
      else state.selectedProviders.add(p);
    }
    render();
  });

  $("#teTiers").addEventListener("click", (e) => {
    if (e.target.closest("#teAddCustomToggle")) {
      $("#teCustomWrap").classList.toggle("hidden");
      return;
    }
    const liveBtn = e.target.closest("#teLiveOrBtn");
    if (liveBtn) {
      state.includeLiveOr = !state.includeLiveOr;
      render();
      return;
    }
    const btn = e.target.closest("button[data-tier]");
    if (!btn) return;
    state.tier = btn.dataset.tier;
    render();
  });

  $("#teCustomForm").addEventListener("submit", (e) => {
    e.preventDefault();
    const name = $("#cmName").value.trim();
    if (!name) return;
    const provider = $("#cmProv").value.trim() || "Custom";
    const inp = Math.max(0, Number($("#cmIn").value) || 0);
    const out = Math.max(0, Number($("#cmOut").value) || 0);
    const cacheRaw = $("#cmCache").value.trim();
    const cache = cacheRaw === "" ? inp * 0.1 : Math.max(0, Number(cacheRaw) || 0);
    const scoreRaw = $("#cmScore").value.trim();
    const score = scoreRaw === "" ? null : Math.min(100, Math.max(0, Number(scoreRaw)));
    const open = $("#cmOpen").checked;
    const tier = inp <= 0.35 ? "budget" : inp <= 2.2 ? "balanced" : "flagship";

    const newModel = {
      id: `custom-${Date.now().toString(36)}`,
      name,
      provider,
      inp,
      out,
      cache,
      score: Number.isFinite(score) ? score : null,
      scoreLbl: Number.isFinite(score) ? `Custom ${score}%` : "IA personalizada",
      context: "custom",
      open,
      tier,
      bestFor: tier === "budget" ? ["everyday", "volume", "developer"] : ["developer", "analysis"],
      noteEs: `Modelo personalizado agregado por ti ($${inp} entrada / $${out} salida / $${cache.toFixed(3)} caché por 1M).`,
      noteEn: `Custom model added by you ($${inp} input / $${out} output / $${cache.toFixed(3)} cache per 1M).`,
      isCustom: true,
    };

    state.customModels.push(newModel);
    state.selectedId = newModel.id;
    state.selectedProviders.clear();
    state.tier = "all";
    $("#teCustomForm").reset();
    saveCustomModels();
    render();
  });

  $("#teCustomList").addEventListener("click", (e) => {
    const del = e.target.closest("button[data-del-cm]");
    if (!del) return;
    state.customModels = state.customModels.filter((m) => m.id !== del.dataset.delCm);
    saveCustomModels();
    render();
  });

  $("#teSortPills").addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-sort]");
    if (!btn) return;
    state.sort = btn.dataset.sort;
    render();
  });

  $("#teBarsView").addEventListener("click", (e) => {
    const row = e.target.closest(".te-bar-row[data-mid]");
    if (row) selectModel(row.dataset.mid);
  });
  $("#teBarsView").addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      const row = e.target.closest(".te-bar-row[data-mid]");
      if (row) {
        e.preventDefault();
        selectModel(row.dataset.mid);
      }
    }
  });

  $("#teScatterView").addEventListener("click", (e) => {
    if (e.target.closest("#teScaleToggle")) {
      state.logScale = !state.logScale;
      render();
      return;
    }
    const dot = e.target.closest(".te-dot[data-mid]");
    if (dot) selectModel(dot.dataset.mid);
  });

  $("#calcBody").addEventListener("click", (e) => {
    const tr = e.target.closest("tr[data-mid]");
    if (tr) selectModel(tr.dataset.mid);
  });

  return {
    render,
    getAllModels: getAllModelsForSim,
    setProfile(profileKey) {
      const p = PROFILES[profileKey];
      if (!p) return;
      state.profile = profileKey;
      state.inK = p.inK;
      state.cacheK = p.cacheK;
      state.outK = p.outK;
      render();
    },
    setLiveItems(items) {
      parseLiveOpenRouter(items);
      if (typeof onModelsChange === "function") onModelsChange(getAllModelsForSim());
      if (state.includeLiveOr) render();
    },
  };
}
