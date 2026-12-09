import { TOKEN_PROFILES, PROVIDER_COLORS } from "/token-chart.js";

const SIM_STORAGE_KEY = "radarIA.projectScenario.v1";

const SIM_PRESETS = {
  saas_multi: {
    nameEs: "🚀 App / SaaS Dev (Multi-IA)",
    nameEn: "🚀 App / SaaS Dev (Multi-AI)",
    rows: [
      { roleEs: "Arquitectura y PRs críticos", roleEn: "Architecture & critical PRs", modelId: "claude-sonnet-5.5", profile: "developer", runs: 15, users: 1 },
      { roleEs: "Subagentes, tests y refactor", roleEn: "Subagents, tests & refactors", modelId: "claude-haiku-5.5", profile: "developer", runs: 60, users: 1 },
      { roleEs: "Lectura de docs y logs", roleEn: "Docs & logs analysis", modelId: "deepseek-v4.1-flash", profile: "analysis", runs: 30, users: 1 },
    ],
  },
  single_premium: {
    nameEs: "💎 Todo en 1 modelo tope",
    nameEn: "💎 All-in-one flagship",
    rows: [
      { roleEs: "Todo el desarrollo en Astra", roleEn: "All engineering on Astra", modelId: "gpt-6-astra", profile: "developer", runs: 75, users: 1 },
      { roleEs: "Lectura de docs en Astra", roleEn: "Doc analysis on Astra", modelId: "gpt-6-astra", profile: "analysis", runs: 30, users: 1 },
    ],
  },
  business_ops: {
    nameEs: "💼 Negocio y Operación diaria",
    nameEn: "💼 Business & Daily Ops",
    rows: [
      { roleEs: "Chat diario y propuestas", roleEn: "Daily chat & proposals", modelId: "gpt-6.1-sol", profile: "everyday", runs: 120, users: 3 },
      { roleEs: "Clasificación / extracción masiva", roleEn: "Bulk triage & extraction", modelId: "deepseek-v4.1-flash", profile: "volume", runs: 400, users: 1 },
      { roleEs: "Revisión de contratos largos", roleEn: "Long contract review", modelId: "gemini-3.8-flash", profile: "analysis", runs: 25, users: 1 },
    ],
  },
  content_studio: {
    nameEs: "🎨 Contenido y Producto",
    nameEn: "🎨 Content & Product Studio",
    rows: [
      { roleEs: "Guiones, copy y prototipos UI", roleEn: "Scripts, copy & UI prototypes", modelId: "claude-sonnet-5.5", profile: "everyday", runs: 150, users: 2 },
      { roleEs: "Variaciones rápidas / borradores", roleEn: "Fast drafts & variations", modelId: "mercury-3", profile: "volume", runs: 300, users: 1 },
    ],
  },
};

const esc = (s) =>
  (s || "").toString().replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

function fmtMoney(v) {
  if (v < 0.01) return `$${v.toFixed(4)}`;
  if (v < 1) return `$${v.toFixed(3)}`;
  return `$${v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function fmtTokensM(totalK) {
  const m = totalK / 1000;
  return m >= 100 ? `${m.toFixed(0)}M` : `${m.toFixed(1)}M`;
}

export function createProjectSimulator({ getLang, getModels }) {
  const $ = (s) => document.querySelector(s);

  function loadInitialRows() {
    try {
      const saved = JSON.parse(localStorage.getItem(SIM_STORAGE_KEY) || "null");
      if (Array.isArray(saved) && saved.length) return saved;
    } catch {}
    return clonePreset("saas_multi");
  }

  function clonePreset(key) {
    const isEn = getLang() === "en";
    const p = SIM_PRESETS[key] || SIM_PRESETS.saas_multi;
    return p.rows.map((r, idx) => ({
      id: `sr-${Date.now().toString(36)}-${idx}`,
      role: isEn ? r.roleEn : r.roleEs,
      modelId: r.modelId,
      profile: r.profile,
      runs: r.runs,
      users: r.users,
      inK: TOKEN_PROFILES[r.profile]?.inK ?? 100,
      cacheK: TOKEN_PROFILES[r.profile]?.cacheK ?? 500,
      outK: TOKEN_PROFILES[r.profile]?.outK ?? 30,
    }));
  }

  let rows = loadInitialRows();
  let activePreset = "";

  function save() {
    try {
      localStorage.setItem(SIM_STORAGE_KEY, JSON.stringify(rows));
    } catch {}
  }

  function getRowTokens(row) {
    if (row.profile !== "custom" && TOKEN_PROFILES[row.profile]) {
      const p = TOKEN_PROFILES[row.profile];
      return { inK: p.inK, cacheK: p.cacheK, outK: p.outK };
    }
    return {
      inK: Math.max(0, Number(row.inK) || 0),
      cacheK: Math.max(0, Number(row.cacheK) || 0),
      outK: Math.max(0, Number(row.outK) || 0),
    };
  }

  function compute() {
    const models = getModels();
    const byId = new Map(models.map((m) => [m.id, m]));
    const fallbackModel = models[0];
    const astraModel = byId.get("gpt-6-astra") || { inp: 10, out: 50, cache: 1, name: "GPT-6 Astra" };

    let totalMonthly = 0;
    let totalInK = 0;
    let totalCacheK = 0;
    let totalOutK = 0;
    let totalAstra = 0;
    let totalUsers = 0;

    const computedRows = rows.map((row) => {
      const m = byId.get(row.modelId) || fallbackModel;
      const { inK, cacheK, outK } = getRowTokens(row);
      const runs = Math.max(0, Number(row.runs) || 0);
      const users = Math.max(1, Number(row.users) || 1);
      const mult = runs * users;

      const unitCost = (inK / 1000) * m.inp + (cacheK / 1000) * m.cache + (outK / 1000) * m.out;
      const monthlyCost = unitCost * mult;
      const astraUnit = (inK / 1000) * astraModel.inp + (cacheK / 1000) * astraModel.cache + (outK / 1000) * astraModel.out;

      totalMonthly += monthlyCost;
      totalInK += inK * mult;
      totalCacheK += cacheK * mult;
      totalOutK += outK * mult;
      totalAstra += astraUnit * mult;
      totalUsers = Math.max(totalUsers, users);

      return { row, model: m, inK, cacheK, outK, runs, users, unitCost, monthlyCost };
    });

    return {
      computedRows,
      totalMonthly,
      totalYearly: totalMonthly * 12,
      totalInK,
      totalCacheK,
      totalOutK,
      totalTokensK: totalInK + totalCacheK + totalOutK,
      totalAstra,
      savings: Math.max(0, totalAstra - totalMonthly),
      savingsPct: totalAstra > 0 ? Math.max(0, ((totalAstra - totalMonthly) / totalAstra) * 100) : 0,
      maxUsers: totalUsers || 1,
    };
  }

  function render() {
    const root = $("#projectSimRoot");
    if (!root) return;
    const isEn = getLang() === "en";
    const models = getModels();
    const calc = compute();

    const profileOpts = [
      ["developer", isEn ? "💻 Developer (Agent)" : "💻 Developer (Agente)"],
      ["everyday", isEn ? "☕ Everyday (Chat)" : "☕ Cotidiano (Chat)"],
      ["analysis", isEn ? "📄 Doc Analysis" : "📄 Análisis docs"],
      ["volume", isEn ? "⚡ High Volume / Subagent" : "⚡ Subagentes / volumen"],
      ["custom", isEn ? "🎚️ Custom tokens" : "🎚️ Tokens personalizados"],
    ];

    const presetButtons = Object.entries(SIM_PRESETS)
      .map(
        ([k, p]) =>
          `<button type="button" class="preset${activePreset === k ? " on" : ""}" data-sim-preset="${k}">${esc(isEn ? p.nameEn : p.nameEs)}</button>`
      )
      .join("");

    const rowsHtml = calc.computedRows
      .map(({ row, model, monthlyCost, inK, cacheK, outK }) => {
        const modelOptions = models
          .map((m) => `<option value="${esc(m.id)}"${m.id === model.id ? " selected" : ""}>${esc(m.name)} ($${m.inp}/$${m.out})</option>`)
          .join("");
        const profOptions = profileOpts
          .map(([v, lbl]) => `<option value="${v}"${v === row.profile ? " selected" : ""}>${esc(lbl)}</option>`)
          .join("");

        return `
          <div class="sim-row" data-rid="${esc(row.id)}">
            <div>
              <span class="sim-field-lbl">${isEn ? "Task / role in project" : "Tarea / rol en tu proyecto"}</span>
              <input type="text" data-sf="role" value="${esc(row.role)}" placeholder="${isEn ? "e.g. Coding agent" : "ej. Agente principal"}">
            </div>
            <div>
              <span class="sim-field-lbl">${isEn ? "AI Model" : "Modelo de IA"}</span>
              <select data-sf="modelId">${modelOptions}</select>
            </div>
            <div>
              <span class="sim-field-lbl">${isEn ? "How you use it" : "Cómo la usas"}</span>
              <select data-sf="profile">${profOptions}</select>
            </div>
            <div>
              <span class="sim-field-lbl">${isEn ? "Runs / mo" : "Usos / mes"}</span>
              <input type="number" min="0" step="1" data-sf="runs" value="${row.runs}">
            </div>
            <div>
              <span class="sim-field-lbl">${isEn ? "People" : "Personas"}</span>
              <input type="number" min="1" step="1" data-sf="users" value="${row.users}">
            </div>
            <div class="sim-row-cost">
              ${fmtMoney(monthlyCost)}<span class="muted" style="font-size:10px;display:block">/ ${isEn ? "mo" : "mes"}</span>
            </div>
            <button type="button" class="sim-del" data-sim-del="${esc(row.id)}" title="${isEn ? "Remove task" : "Quitar fila"}">✕</button>
            ${
              row.profile === "custom"
                ? `<div class="sim-custom-toks">
                     <div><span class="sim-field-lbl">${isEn ? "Input K tokens" : "Entrada (K tokens)"}</span><input type="number" min="0" step="5" data-sf="inK" value="${inK}"></div>
                     <div><span class="sim-field-lbl">${isEn ? "Cache K tokens" : "Caché (K tokens)"}</span><input type="number" min="0" step="10" data-sf="cacheK" value="${cacheK}"></div>
                     <div><span class="sim-field-lbl">${isEn ? "Output K tokens" : "Salida (K tokens)"}</span><input type="number" min="0" step="2" data-sf="outK" value="${outK}"></div>
                   </div>`
                : ""
            }
          </div>`;
      })
      .join("");

    // Distribution bar
    const denom = Math.max(calc.totalMonthly, 0.0001);
    const segs = calc.computedRows
      .filter((r) => r.monthlyCost > 0)
      .map((r) => {
        const pct = (r.monthlyCost / denom) * 100;
        const col = PROVIDER_COLORS[r.model.provider] || "#64748b";
        return { pct, col, label: `${r.row.role || r.model.name} (${pct.toFixed(0)}%)`, cost: r.monthlyCost };
      });

    root.innerHTML = `
      <div class="sim-card">
        <div class="sim-head">
          <div>
            <h2 style="margin:0 0 4px">${isEn ? "🧪 Multi-AI Project Economics Simulator" : "🧪 Simulador de economía de tu proyecto (Multi-IA)"}</h2>
            <p class="muted" style="margin:0;font-size:13.3px">
              ${
                isEn
                  ? "Combine as many AIs as you use across your project (including custom models you added above) to estimate your real monthly & annual budget."
                  : "Combina todas las IAs que usas en tu proyecto (incluyendo las personalizadas que agregaste arriba) y calcula el costo real mensual y anual según cómo las utilizas."
              }
            </p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button type="button" class="btn-sm primary" id="simAddRowBtn">${isEn ? "+ Add AI / task" : "+ Añadir IA / tarea"}</button>
            <button type="button" class="btn-sm" id="simCopyBtn">${isEn ? "Copy budget summary" : "Copiar presupuesto"}</button>
          </div>
        </div>

        <div class="te-section-lbl">${isEn ? "Quick project templates" : "Escenarios de ejemplo (1 clic)"}</div>
        <div class="sim-presets">${presetButtons}</div>

        <div class="sim-rows" id="simRows">${rowsHtml}</div>

        <div class="te-kpis" style="margin-bottom:8px">
          <div class="te-kpi">
            <span class="te-kpi-lbl">${isEn ? "💵 Estimated monthly cost" : "💵 Costo mensual estimado"}</span>
            <span class="te-kpi-val acc">${fmtMoney(calc.totalMonthly)}</span>
            <span class="te-kpi-sub">${isEn ? "All tasks combined" : "Todas las IAs combinadas"}</span>
          </div>
          <div class="te-kpi">
            <span class="te-kpi-lbl">${isEn ? "📆 Annual projection" : "📆 Proyección anual"}</span>
            <span class="te-kpi-val">${fmtMoney(calc.totalYearly)}</span>
            <span class="te-kpi-sub">12 ${isEn ? "months at current volume" : "meses al volumen actual"}</span>
          </div>
          <div class="te-kpi">
            <span class="te-kpi-lbl">${isEn ? "🧮 Monthly token volume" : "🧮 Volumen mensual"}</span>
            <span class="te-kpi-val">${fmtTokensM(calc.totalTokensK)}</span>
            <span class="te-kpi-sub">${fmtTokensM(calc.totalInK)} in · ${fmtTokensM(calc.totalCacheK)} caché · ${fmtTokensM(calc.totalOutK)} out</span>
          </div>
          <div class="te-kpi">
            <span class="te-kpi-lbl">${isEn ? "👤 Cost per person" : "👤 Costo por persona"}</span>
            <span class="te-kpi-val">${fmtMoney(calc.totalMonthly / calc.maxUsers)}</span>
            <span class="te-kpi-sub">${isEn ? `Peak team size: ${calc.maxUsers}` : `Equipo máx.: ${calc.maxUsers}`}</span>
          </div>
        </div>

        ${
          segs.length
            ? `<div class="sim-dist-bar">
                 ${segs.map((s) => `<div class="sim-dist-seg" style="width:${s.pct.toFixed(2)}%;background:${s.col}" title="${esc(s.label)} · ${fmtMoney(s.cost)}"></div>`).join("")}
               </div>
               <div class="sim-dist-legend">
                 ${segs.map((s) => `<span class="te-leg-item"><i class="te-swatch" style="background:${s.col}"></i>${esc(s.label)}</span>`).join("")}
               </div>`
            : ""
        }

        ${
          calc.totalAstra > 0 && calc.savings > 0.05
            ? `<div class="sim-savings">
                 <span>${
                   isEn
                     ? `💡 <b>Multi-AI Savings:</b> You save <b>${fmtMoney(calc.savings)}/mo (${calc.savingsPct.toFixed(0)}%)</b> compared to running this exact workload on GPT-6 Astra alone (${fmtMoney(calc.totalAstra)}/mo).`
                     : `💡 <b>Ahorro Multi-IA:</b> Ahorras <b>${fmtMoney(calc.savings)}/mes (${calc.savingsPct.toFixed(0)}%)</b> frente a correr exactamente este mismo proyecto usando solo GPT-6 Astra (${fmtMoney(calc.totalAstra)}/mes).`
                 }</span>
               </div>`
            : ""
        }
      </div>`;
  }

  function buildCopySummary() {
    const isEn = getLang() === "en";
    const calc = compute();
    const lines = [
      isEn ? "### AI Project Token Budget (Radar IA)" : "### Presupuesto de IA del Proyecto (Radar IA)",
      ...calc.computedRows.map(
        (r) =>
          `- **${r.row.role || r.model.name}** (${r.model.name} · ${r.row.profile} · ${r.runs}×/mes · ${r.users}p): ${fmtMoney(r.monthlyCost)}/mes`
      ),
      "",
      isEn
        ? `**Total:** ${fmtMoney(calc.totalMonthly)}/month (${fmtMoney(calc.totalYearly)}/year) · ${fmtTokensM(calc.totalTokensK)} tokens/month`
        : `**Total:** ${fmtMoney(calc.totalMonthly)}/mes (${fmtMoney(calc.totalYearly)}/año) · ${fmtTokensM(calc.totalTokensK)} tokens/mes`,
    ];
    return lines.join("\n");
  }

  // Event delegation on #projectSimRoot
  document.addEventListener("click", (e) => {
    const root = $("#projectSimRoot");
    if (!root || !root.contains(e.target)) return;

    const presetBtn = e.target.closest("button[data-sim-preset]");
    if (presetBtn) {
      activePreset = presetBtn.dataset.simPreset;
      rows = clonePreset(activePreset);
      save();
      render();
      return;
    }

    if (e.target.closest("#simAddRowBtn")) {
      const isEn = getLang() === "en";
      const models = getModels();
      activePreset = "";
      rows.push({
        id: `sr-${Date.now().toString(36)}`,
        role: isEn ? "New AI task" : "Nueva tarea con IA",
        modelId: models[0]?.id || "claude-haiku-5.5",
        profile: "everyday",
        runs: 50,
        users: 1,
        inK: 15,
        cacheK: 5,
        outK: 6,
      });
      save();
      render();
      return;
    }

    const delBtn = e.target.closest("button[data-sim-del]");
    if (delBtn) {
      if (rows.length <= 1) return;
      activePreset = "";
      rows = rows.filter((r) => r.id !== delBtn.dataset.simDel);
      save();
      render();
      return;
    }

    const copyBtn = e.target.closest("#simCopyBtn");
    if (copyBtn) {
      const txt = buildCopySummary();
      const done = () => {
        const prev = copyBtn.textContent;
        copyBtn.textContent = getLang() === "en" ? "Copied!" : "¡Copiado!";
        setTimeout(() => (copyBtn.textContent = prev), 1400);
      };
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(txt).then(done);
      else window.prompt("Budget:", txt);
    }
  });

  document.addEventListener("change", (e) => {
    const rowEl = e.target.closest("#simRows .sim-row");
    if (!rowEl) return;
    const field = e.target.dataset?.sf;
    if (!field) return;
    const target = rows.find((r) => r.id === rowEl.dataset.rid);
    if (!target) return;

    activePreset = "";
    if (field === "runs" || field === "users" || field === "inK" || field === "cacheK" || field === "outK") {
      target[field] = Math.max(field === "users" ? 1 : 0, Number(e.target.value) || 0);
    } else if (field === "profile") {
      target.profile = e.target.value;
      if (TOKEN_PROFILES[target.profile]) {
        target.inK = TOKEN_PROFILES[target.profile].inK;
        target.cacheK = TOKEN_PROFILES[target.profile].cacheK;
        target.outK = TOKEN_PROFILES[target.profile].outK;
      }
    } else {
      target[field] = e.target.value;
    }
    save();
    render();
  });

  return { render };
}
