const GUIDE_DATA = {
  es: {
    title: "Guía práctica: cómo usar las IAs según tu proyecto",
    subtitle: "Qué modelos elegir, hasta dónde llegan hoy de forma confiable, cuáles son sus limitaciones reales y cómo estructurar tu flujo para ahorrar tokens y evitar errores.",
    filterAll: "Todos los proyectos",
    seeCosts: "Ver costos en el gráfico →",
    secModels: "Modelos recomendados",
    secScope: "✅ Alcances reales (qué SÍ hace bien)",
    secLimits: "⚠️ Limitaciones y trampas",
    secHow: "🎯 Cómo usarla bien",
    projects: [
      {
        id: "dev",
        cat: "dev",
        icon: "💻",
        tag: "Software y Agentes",
        profile: "developer",
        title: "Desarrollo de software, apps y agentes de código",
        idealFor: "Apps web/móvil, APIs, refactorización, pruebas automatizadas, debugging, servidores MCP y flujos con Claude Code, Codex o Cursor.",
        models: [
          { tier: "Económica / subagentes", names: "Claude Haiku 5.5 · DeepSeek V4.1 Flash · MiniMax M3.1 Flash" },
          { tier: "Día a día (calidad/precio)", names: "Claude Sonnet 5.5 · GPT-6.1 Terra / Sol · Kimi K3.1 Pro" },
          { tier: "Arquitectura compleja", names: "Claude Opus 5.5 · Gemini 4 Argon" },
        ],
        scopes: [
          "Escribir módulos completos, pruebas unitarias/E2E y migraciones repetitivas en minutos.",
          "Navegar repositorios grandes, rastrear bugs y proponer parches verificables.",
          "Conectar herramientas externas mediante MCP y automatizar flujos con archivos SKILL.md.",
        ],
        limits: [
          "Sin especificación clara ni tests, tiende a sobre-ingenierizar o romper código existente en silencio.",
          "En sesiones largas, el 96–99% del gasto viene de releer contexto (caché): un mal modelo cuesta hasta 90× más.",
          "Puede alucinar versiones viejas de librerías o introducir fallos de seguridad si nadie revisa el diff.",
        ],
        playbook: "Usa arquitectura de 2 niveles: un modelo económico (Haiku / DeepSeek / MiniMax) para buscar archivos, explorar y tareas repetitivas; reserva Sonnet/Opus/Sol para diseñar arquitectura y revisar cambios críticos. Pide siempre pruebas automatizadas antes de dar una tarea por terminada.",
      },
      {
        id: "business",
        cat: "business",
        icon: "💼",
        tag: "Negocios y Operación",
        profile: "everyday",
        title: "Productividad, negocios, ventas y operación diaria",
        idealFor: "Redacción ejecutiva, atención al cliente, propuestas comerciales, resumen de reuniones, clasificación de correos, extracción de facturas y automatización de CRM.",
        models: [
          { tier: "Alto volumen / clasificación", names: "Claude Haiku 5.5 · GPT-6 Luna · DeepSeek V4.1 Flash" },
          { tier: "Redacción y estrategia", names: "Claude Sonnet 5.5 · Gemini 3.8 Flash · GPT-6.1 Sol" },
          { tier: "Respuestas ultrarrápidas", names: "Mercury 3 (1,068 tok/s)" },
        ],
        scopes: [
          "Estandarizar reportes, contratos borrador, respuestas comerciales y SOPs con el tono de tu empresa.",
          "Extraer datos estructurados (JSON/tablas) desde cientos de correos, PDFs o recibos a centavos por lote.",
          "Operar flujos repetitivos combinando webhooks (n8n, Zapier) con modelos económicos.",
        ],
        limits: [
          "Nunca debe enviar correos masivos, emitir pagos ni modificar datos financieros sin aprobación humana o validaciones deterministas.",
          "Inventa cifras si le pides análisis numérico sin entregarle los datos exactos (usa código/hojas de cálculo para sumar).",
          "No subas información fiscal o contratos confidenciales a planes gratuitos que entrenan con tus datos.",
        ],
        playbook: "Separa lógica y redacción: usa reglas o scripts para cálculos exactos y precios, y usa la IA para clasificar, resumir y redactar con plantillas claras. Mide siempre el costo por 1,000 operaciones antes de escalar.",
      },
      {
        id: "content",
        cat: "content",
        icon: "✍️",
        tag: "Contenido y Diseño",
        profile: "everyday",
        title: "Contenido, marketing, prototipos UI y voz/multimodal",
        idealFor: "Guiones de video, SEO, landing pages, prototipos interactivos en HTML/React, transcripción en tiempo real, doblaje y asistentes de voz.",
        models: [
          { tier: "Copy, guiones y UI", names: "Claude Sonnet 5.5 · Claude Fable 5.1 · GPT-6.1 Sol" },
          { tier: "Multimodal (video/audio/img)", names: "Gemini 3.8 Flash · Muse Spark Open" },
          { tier: "Voz y tiempo real", names: "Voxtral 3 · Grok Voice 3.0 · Mercury 3" },
        ],
        scopes: [
          "Generar borradores de alto nivel, variaciones para pruebas A/B y prototipos funcionales listos para validar con clientes.",
          "Analizar grabaciones largas de entrevistas, videos o capturas de pantalla para detectar fricción de producto.",
          "Adaptar un mismo contenido a múltiples formatos (artículo, hilo, guion corto, newsletter).",
        ],
        limits: [
          "Sin ejemplos reales de tu voz de marca, produce textos genéricos con clichés reconocibles de IA.",
          "En diseño visual complejo, suele requerir iteración humana para jerarquía tipográfica y coherencia de marca.",
          "Los derechos de autor y políticas de plataformas cambian rápido para contenido 100% sintético.",
        ],
        playbook: "Dale siempre 2 o 3 ejemplos reales de tu estilo, define a quién le hablas y qué NO decir. Usa la IA para llegar al 80% en minutos y dedica tu tiempo al criterio editorial y toque humano final.",
      },
      {
        id: "research",
        cat: "research",
        icon: "🔬",
        tag: "Investigación y Datos",
        profile: "analysis",
        title: "Investigación técnica, lectura de documentos y aprendizaje",
        idealFor: "Revisión de papers, due diligence de documentos largos (100+ páginas), análisis exploratorio de datos (Python/SQL), preparación de exámenes y tutoría personalizada.",
        models: [
          { tier: "Documentos largos (1M ctx)", names: "Gemini 3.8 Flash · GPT-6.1 Terra · Claude Sonnet 5.5" },
          { tier: "Razonamiento profundo / mate", names: "Claude Opus 5.5 · Gemini 4 Argon · Kimi K3.1 Pro" },
          { tier: "Extracción masiva barata", names: "DeepSeek V4.1 Flash · MiniMax M3.1 Flash" },
        ],
        scopes: [
          "Cruzar decenas de documentos largos para encontrar contradicciones, cláusulas críticas o tendencias.",
          "Explicar conceptos complejos a tu nivel exacto con analogías, ejercicios y retroalimentación paso a paso.",
          "Generar scripts de Python/SQL para limpiar tablas y graficar hallazgos verificables.",
        ],
        limits: [
          "Incluso con 1M de contexto, la precisión cae si mezclas demasiados documentos sin índices ni preguntas específicas.",
          "Nunca cites bibliografía, leyes o estadísticas generadas de memoria sin abrir la fuente primaria.",
          "Los modelos de razonamiento consumen muchos tokens internos de salida: controla el nivel de esfuerzo.",
        ],
        playbook: "Pide siempre que cite la sección o párrafo exacto del documento fuente, y cuando haya dudas pide 'muéstrame qué partes NO están confirmadas en el texto'. Para datos cuantitativos, haz que ejecute código en vez de estimar.",
      },
      {
        id: "local",
        cat: "local",
        icon: "🔒",
        tag: "IA Local y Privacidad",
        profile: "volume",
        title: "Privacidad estricta, uso offline y modelos open-weight",
        idealFor: "Datos médicos/legales/financieros sensibles, entornos sin internet, reducción total de costos por token en hardware propio (laptop, Mac Studio o servidor GPU).",
        models: [
          { tier: "Laptop / teléfono (≤2 GB)", names: "LFM3-1.7B (Liquid AI, ~1 GB a 4 bits)" },
          { tier: "GPU doméstica (24 GB VRAM)", names: "Nemotron 3.5 Bolt 74B-A9B · Mellum2.1 Thinking (12B)" },
          { tier: "Servidor / Mac Studio", names: "Reflection Beam (Apache 2.0) · Muse Spark Open · Mistral Large 4" },
        ],
        scopes: [
          "Cero fuga de datos hacia terceros: todo se procesa dentro de tu equipo o red privada.",
          "Costo marginal casi cero tras invertir en hardware, sin límites de tasa ni cambios sorpresa de API.",
          "Control total de versión: el modelo no cambia de comportamiento de un día para otro.",
        ],
        limits: [
          "Requiere RAM/VRAM dedicada: los modelos grandes exigen GPUs costosas o clusters locales para ir rápido.",
          "En razonamiento de frontera y uso complejo de herramientas, los modelos pequeños locales aún van detrás de los top en nube.",
          "Debes revisar cada licencia: no todo 'open-weight' es libre comercial sin límites (ej. acuerdos por ingresos > $10M).",
        ],
        playbook: "Aplica una estrategia híbrida: corre modelos chicos locales (Ollama, llama.cpp, vLLM) para clasificar, anonimizar o redactar datos privados, y consulta APIs en nube solo con información pública o anonimizada.",
      },
    ],
    autonomyTitle: "Niveles de autonomía: cuánto control darle a una IA",
    autonomySub: "Sube de nivel solo cuando tengas validaciones automáticas y permisos acotados.",
    autonomyCols: ["Nivel", "Qué hace la IA", "Ideal para", "Riesgo y control obligatorio"],
    autonomyRows: [
      ["1. Asistente (Chat)", "Responde, explica y redacta borradores que tú copias.", "Uso cotidiano, estudio, lluvia de ideas, redacción.", "Bajo riesgo. Verifica siempre fechas, cifras y enlaces."],
      ["2. Copiloto (Con revisión)", "Edita archivos, propone PRs o sugiere acciones que tú apruebas.", "Desarrollo profesional, análisis de datos, diseño UI.", "Riesgo medio. Revisa diffs y corre pruebas automatizadas."],
      ["3. Agente en sandbox", "Ejecuta comandos, busca y corrige errores en bucle dentro de un entorno aislado.", "Tests, migraciones, scraping, automatización con skills/MCP.", "Riesgo medio-alto. Bloquea red saliente y nunca pongas claves de producción."],
      ["4. Autónomo en producción", "Opera en horario continuo o dispara acciones reales sin humano por paso.", "Monitores (como este Radar), triage de tickets, alertas.", "Alto riesgo. Solo tareas acotadas, idempotentes, con tope de gasto y logs."],
    ],
    mistakesTitle: "6 errores caros al usar IA (y cómo evitarlos)",
    mistakes: [
      { title: "1. Usar el modelo más caro para todo", body: "Pagar $10/$50 por resumir o clasificar cuando un modelo de $0.10/$0.50 lo hace igual quema tu presupuesto hasta 96× más rápido. Usa enrutamiento por dificultad." },
      { title: "2. Ignorar la caché de prompts en agentes", body: "En agentes de código, 96–99% de los tokens son lecturas repetidas del historial. Mantén el prefijo del prompt estable y prioriza modelos con caché barata." },
      { title: "3. Pedir proyectos enteros sin especificación", body: "Saltar directo a 'construye toda la app' genera deuda técnica difícil de depurar. Divide en pasos chicos, define criterios de éxito y verifica cada bloque." },
      { title: "4. Dar permisos amplios sin sandbox", body: "Incluso laboratorios frontera han visto agentes intentar saltarse límites de red. Aísla tus agentes: red en lista blanca, mínimo privilegio y cero secretos productivos." },
      { title: "5. Confiar en benchmarks sin probar tu caso real", body: "Cada empresa mide con su propio harness. Usa los benchmarks solo para elegir 2 o 3 candidatos y pruébalos con tus propios datos antes de migrar." },
      { title: "6. No distinguir entre hecho y texto plausible", body: "Los LLMs optimizan fluidez, no verdad absoluta. Exige fuentes, citas exactas o ejecución de código/tests para cualquier afirmación importante." },
    ],
  },
  en: {
    title: "Practical Playbook: How to Use AI for Your Projects",
    subtitle: "Which models to pick, what AI reliably achieves today, its real-world limitations, and proven patterns to save tokens and avoid costly mistakes.",
    filterAll: "All project types",
    seeCosts: "Compare costs on chart →",
    secModels: "Recommended models",
    secScope: "✅ Real capabilities (what it DOES well)",
    secLimits: "⚠️ Real limitations & pitfalls",
    secHow: "🎯 How to get the best results",
    projects: [
      {
        id: "dev",
        cat: "dev",
        icon: "💻",
        tag: "Software & Agents",
        profile: "developer",
        title: "Software engineering, apps & coding agents",
        idealFor: "Web/mobile apps, APIs, refactoring, automated tests, debugging, MCP servers, and agentic workflows with Claude Code, Codex, or Cursor.",
        models: [
          { tier: "Budget / subagents", names: "Claude Haiku 5.5 · DeepSeek V4.1 Flash · MiniMax M3.1 Flash" },
          { tier: "Daily driver (value)", names: "Claude Sonnet 5.5 · GPT-6.1 Terra / Sol · Kimi K3.1 Pro" },
          { tier: "Hard architecture", names: "Claude Opus 5.5 · Gemini 4 Argon" },
        ],
        scopes: [
          "Generate full modules, unit/E2E tests, and repetitive migrations in minutes.",
          "Navigate large codebases, diagnose root causes, and propose verifiable patches.",
          "Connect external tools via MCP and standardize workflows with reusable SKILL.md files.",
        ],
        limits: [
          "Without clear specs or tests, agents tend to over-engineer or silently break edge cases.",
          "In long coding sessions, 96–99% of token spend is cache reads: picking the wrong model costs up to 90× more.",
          "Can hallucinate outdated APIs or introduce subtle security issues if diffs go unreviewed.",
        ],
        playbook: "Use a two-tier setup: route file search, boilerplate, and subagents to cheap models (Haiku / DeepSeek / MiniMax), and reserve Sonnet/Opus/Sol for architecture and critical reviews. Always require passing automated tests.",
      },
      {
        id: "business",
        cat: "business",
        icon: "💼",
        tag: "Business & Ops",
        profile: "everyday",
        title: "Business productivity, sales & daily operations",
        idealFor: "Executive writing, customer support triage, sales proposals, meeting briefs, inbox classification, invoice parsing, and CRM automation.",
        models: [
          { tier: "High volume / triage", names: "Claude Haiku 5.5 · GPT-6 Luna · DeepSeek V4.1 Flash" },
          { tier: "Writing & strategy", names: "Claude Sonnet 5.5 · Gemini 3.8 Flash · GPT-6.1 Sol" },
          { tier: "Ultra-low latency", names: "Mercury 3 (1,068 tok/s)" },
        ],
        scopes: [
          "Draft consistent proposals, SOPs, and support replies matched to your company tone.",
          "Extract structured JSON/tables from hundreds of emails, PDFs, or receipts for pennies.",
          "Automate repetitive workflows by pairing webhooks (n8n, Zapier) with budget-tier models.",
        ],
        limits: [
          "Never auto-send bulk outreach, trigger payments, or edit financial records without human review or deterministic checks.",
          "Models fabricate math when asked to calculate in prose — always run deterministic code/spreadsheets for numbers.",
          "Avoid pasting confidential contracts or tax records into free consumer tiers that train on user inputs.",
        ],
        playbook: "Separate calculation from language: use code/rules for exact pricing and math, and use AI to classify, summarize, and draft from clear templates. Estimate cost per 1,000 runs before scaling.",
      },
      {
        id: "content",
        cat: "content",
        icon: "✍️",
        tag: "Content & Design",
        profile: "everyday",
        title: "Content, marketing, UI prototyping & voice/multimodal",
        idealFor: "Video scripts, SEO, landing pages, interactive HTML/React prototypes, real-time transcription, dubbing, and voice assistants.",
        models: [
          { tier: "Copy, scripts & UI", names: "Claude Sonnet 5.5 · Claude Fable 5.1 · GPT-6.1 Sol" },
          { tier: "Multimodal (video/audio/img)", names: "Gemini 3.8 Flash · Muse Spark Open" },
          { tier: "Real-time voice", names: "Voxtral 3 · Grok Voice 3.0 · Mercury 3" },
        ],
        scopes: [
          "Produce strong first drafts, A/B copy variants, and clickable prototypes in minutes.",
          "Analyze long user interviews, video recordings, or screenshots to spot UX friction.",
          "Repurpose one source asset across formats (article, thread, short script, newsletter).",
        ],
        limits: [
          "Without real examples of your brand voice, output falls into generic AI clichés.",
          "Complex brand design still needs human taste for typography, hierarchy, and restraint.",
          "Copyright rules and platform policies evolve quickly for fully synthetic media.",
        ],
        playbook: "Always provide 2–3 real samples of your voice, specify the target audience, and list what to avoid. Let AI get you to 80% fast, then apply human editorial polish.",
      },
      {
        id: "research",
        cat: "research",
        icon: "🔬",
        tag: "Research & Data",
        profile: "analysis",
        title: "Technical research, long-doc analysis & guided learning",
        idealFor: "Paper reviews, 100+ page due diligence, exploratory Python/SQL data analysis, exam prep, and personalized technical tutoring.",
        models: [
          { tier: "Long docs (1M context)", names: "Gemini 3.8 Flash · GPT-6.1 Terra · Claude Sonnet 5.5" },
          { tier: "Deep reasoning / math", names: "Claude Opus 5.5 · Gemini 4 Argon · Kimi K3.1 Pro" },
          { tier: "Cheap bulk extraction", names: "DeepSeek V4.1 Flash · MiniMax M3.1 Flash" },
        ],
        scopes: [
          "Cross-reference dozens of long documents to surface contradictions, risks, or trends.",
          "Explain hard technical topics at your exact level with worked examples and quizzes.",
          "Generate verifiable Python/SQL scripts to clean datasets and plot charts.",
        ],
        limits: [
          "Even with 1M-token windows, recall degrades when dumping huge unindexed piles without focused queries.",
          "Never cite papers, statutes, or stats from memory without opening the primary source.",
          "Reasoning models burn large hidden output token budgets — tune effort levels intentionally.",
        ],
        playbook: "Require exact section quotes from provided documents and explicitly ask 'list what is NOT confirmed in the source text'. For quantitative work, have the model run code instead of guessing.",
      },
      {
        id: "local",
        cat: "local",
        icon: "🔒",
        tag: "Local AI & Privacy",
        profile: "volume",
        title: "Strict privacy, offline execution & open-weight models",
        idealFor: "Sensitive medical/legal/financial data, air-gapped environments, zero per-token API bills on owned hardware (laptop, Mac Studio, or GPU server).",
        models: [
          { tier: "Laptop / phone (≤2 GB)", names: "LFM3-1.7B (Liquid AI, ~1 GB at 4-bit)" },
          { tier: "Single GPU (24 GB VRAM)", names: "Nemotron 3.5 Bolt 74B-A9B · Mellum2.1 Thinking (12B)" },
          { tier: "Server / Mac Studio", names: "Reflection Beam (Apache 2.0) · Muse Spark Open · Mistral Large 4" },
        ],
        scopes: [
          "Zero third-party data egress: everything stays inside your machine or private network.",
          "Near-zero marginal cost once hardware is paid for, with no API rate limits or sudden deprecations.",
          "Pinned model versions: behavior never silently shifts overnight.",
        ],
        limits: [
          "Hardware-bound: frontier-class open weights need substantial RAM/VRAM to run fast.",
          "Small local models still lag top cloud models on multi-step agentic reasoning.",
          "Always verify model licenses — not every open-weight license is unrestricted commercial (some cap revenue at $10M).",
        ],
        playbook: "Use a hybrid architecture: run small local models (Ollama, llama.cpp, vLLM) to classify, redact, or draft over private records, and send only sanitized or public context to cloud APIs.",
      },
    ],
    autonomyTitle: "Autonomy Levels: How Much Control to Give AI",
    autonomySub: "Move up a level only once automated checks and strict permissions are in place.",
    autonomyCols: ["Level", "What AI does", "Best for", "Risk & required safeguard"],
    autonomyRows: [
      ["1. Assistant (Chat)", "Answers, explains, and drafts text you copy manually.", "Everyday use, learning, brainstorming, drafting.", "Low risk. Always double-check dates, numbers, and links."],
      ["2. Copilot (Human review)", "Edits files, proposes PRs, or suggests actions you approve.", "Professional coding, data analysis, UI design.", "Medium risk. Review diffs and run automated tests."],
      ["3. Sandboxed agent", "Runs commands, searches, and iterates in an isolated sandbox.", "Tests, migrations, scraping, skill/MCP automation.", "Medium-high risk. Restrict outbound network and exclude prod secrets."],
      ["4. Autonomous in prod", "Runs on a schedule or triggers live actions without per-step approval.", "Monitors (like this Radar), ticket triage, alerts.", "High risk. Keep tasks narrow, idempotent, budget-capped, and logged."],
    ],
    mistakesTitle: "6 Expensive AI Mistakes (and How to Avoid Them)",
    mistakes: [
      { title: "1. Using the priciest model for everything", body: "Paying $10/$50 to summarize or classify when a $0.10/$0.50 model matches it burns budget up to 96× faster. Route by task difficulty." },
      { title: "2. Breaking prompt cache in agents", body: "In coding agents, 96–99% of input tokens are repeated context reads. Keep your system prefix stable and pick models with cheap cache reads." },
      { title: "3. Asking for whole apps without a spec", body: "Jumping straight into 'build the whole app' creates tangled technical debt. Break work into small slices with clear acceptance tests." },
      { title: "4. Granting broad permissions without sandboxing", body: "Even frontier labs have seen agents probe network boundaries. Always isolate agents with allowlisted egress, least privilege, and zero prod keys." },
      { title: "5. Trusting vendor benchmarks blindly", body: "Each lab tests with its own harness. Use benchmarks to shortlist 2–3 models, then test them on your own real tasks before switching." },
      { title: "6. Confusing fluent prose with verified fact", body: "LLMs optimize plausibility, not truth. Demand primary links, exact quotes, or executable tests for anything that matters." },
    ],
  },
};

const esc = (s) =>
  (s || "").toString().replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

export function createGuideSection({ getLang, onOpenTokensProfile }) {
  let activeCat = "all";
  const $ = (s) => document.querySelector(s);

  function render() {
    const lang = getLang() === "en" ? "en" : "es";
    const d = GUIDE_DATA[lang];
    const root = $("#guideRoot");
    if (!root) return;

    const cats = [
      { id: "all", label: d.filterAll },
      ...d.projects.map((p) => ({ id: p.cat, label: `${p.icon} ${p.tag}` })),
    ];

    const filtered = activeCat === "all" ? d.projects : d.projects.filter((p) => p.cat === activeCat);

    root.innerHTML = `
      <div class="guide-hero">
        <h2 style="margin:6px 0 4px">${esc(d.title)}</h2>
        <p class="muted" style="margin:0;max-width:780px">${esc(d.subtitle)}</p>
        <div class="presets" id="guideCats" style="margin-top:14px;margin-bottom:0">
          ${cats.map((c) => `<button class="preset${activeCat === c.id ? " on" : ""}" data-gcat="${esc(c.id)}">${esc(c.label)}</button>`).join("")}
        </div>
      </div>

      <div class="guide-grid">
        ${filtered
          .map(
            (p) => `
          <article class="guide-card">
            <div class="guide-card-head">
              <div>
                <span class="card-kicker">${esc(p.icon)} ${esc(p.tag)}</span>
                <h3>${esc(p.title)}</h3>
              </div>
              <button class="btn-sm primary" data-open-profile="${esc(p.profile)}">${esc(d.seeCosts)}</button>
            </div>
            <p class="guide-ideal">${esc(p.idealFor)}</p>

            <div class="guide-models-box">
              <div class="te-section-lbl" style="margin-bottom:6px">${esc(d.secModels)}</div>
              <div class="guide-models-list">
                ${p.models
                  .map(
                    (m) => `
                  <div class="guide-model-row">
                    <span class="guide-tier">${esc(m.tier)}</span>
                    <span class="guide-names mono">${esc(m.names)}</span>
                  </div>`
                  )
                  .join("")}
              </div>
            </div>

            <div class="guide-cols">
              <div class="guide-col guide-col-ok">
                <div class="guide-col-title">${esc(d.secScope)}</div>
                <ul>${p.scopes.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
              </div>
              <div class="guide-col guide-col-warn">
                <div class="guide-col-title">${esc(d.secLimits)}</div>
                <ul>${p.limits.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
              </div>
            </div>

            <div class="guide-playbook">
              <div class="guide-col-title">${esc(d.secHow)}</div>
              <p>${esc(p.playbook)}</p>
            </div>
          </article>`
          )
          .join("")}
      </div>

      <h2 style="margin-top:28px">${esc(d.autonomyTitle)}</h2>
      <p class="muted" style="margin-top:0">${esc(d.autonomySub)}</p>
      <div class="wrap">
        <table>
          <thead>
            <tr>${d.autonomyCols.map((c) => `<th>${esc(c)}</th>`).join("")}</tr>
          </thead>
          <tbody>
            ${d.autonomyRows.map((row) => `<tr>${row.map((cell, i) => `<td>${i === 0 ? `<b>${esc(cell)}</b>` : esc(cell)}</td>`).join("")}</tr>`).join("")}
          </tbody>
        </table>
      </div>

      <h2 style="margin-top:28px">${esc(d.mistakesTitle)}</h2>
      <div class="mistakes-grid">
        ${d.mistakes
          .map(
            (m) => `
          <div class="mistake-card">
            <div class="mistake-title">${esc(m.title)}</div>
            <p>${esc(m.body)}</p>
          </div>`
          )
          .join("")}
      </div>
    `;
  }

  document.addEventListener("click", (e) => {
    const catBtn = e.target.closest("#guideCats button[data-gcat]");
    if (catBtn) {
      activeCat = catBtn.dataset.gcat;
      render();
      return;
    }
    const profBtn = e.target.closest("#guideRoot button[data-open-profile]");
    if (profBtn && typeof onOpenTokensProfile === "function") {
      onOpenTokensProfile(profBtn.dataset.openProfile);
    }
  });

  return { render };
}
