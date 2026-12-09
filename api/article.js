import { translateTexts, detectScriptLang } from "./_lib/translator.js";

const UA = { "User-Agent": "radar-ia-vercel/2.0" };
const TIMEOUT_MS = 6500;
const articleCache = new Map();
const MAX_CACHE = 400;

function setCache(key, value) {
  if (articleCache.size >= MAX_CACHE) {
    articleCache.delete(articleCache.keys().next().value);
  }
  articleCache.set(key, { value, at: Date.now() });
}

function getCache(key) {
  const hit = articleCache.get(key);
  if (!hit) return null;
  if (Date.now() - hit.at > 30 * 60_000) {
    articleCache.delete(key);
    return null;
  }
  return hit.value;
}

async function fetchJsonSafe(url, extraHeaders = {}) {
  const res = await fetch(url, {
    headers: { ...UA, ...extraHeaders },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function fetchTextSafe(url, extraHeaders = {}) {
  const res = await fetch(url, {
    headers: { ...UA, ...extraHeaders },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

function stripMarkdown(md = "") {
  return String(md)
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!\[[^\]]*\]\([^)]+\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/[*_`~>|]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isEmptyDesc(s = "") {
  const clean = String(s || "").trim();
  return clean.length < 4 || /^(?:sin descripci[oó]n|no description|none|n\/a|tbd|wip|\.+|-+)$/i.test(clean);
}

function humanizeSlug(slug = "") {
  const name = String(slug).split("/").pop() || slug;
  const acronyms = new Set(["ai", "ia", "mcp", "ppt", "pdf", "cli", "api", "sdk", "ui", "ux", "llm", "rag", "cad", "dwg", "aaa", "cn", "sql", "db"]);
  return name
    .replace(/[-_]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((w) => (acronyms.has(w.toLowerCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1)))
    .join(" ");
}

function extractReadmeHeadline(md = "", repoSlug = "") {
  const repoShort = String(repoSlug).split("/").pop()?.toLowerCase() || "";
  const cleaned = md.replace(/```[\s\S]*?```/g, "\n").replace(/<[^>]+>/g, " ");
  for (const line of cleaned.split(/\r?\n/)) {
    const s = line
      .replace(/!\[[^\]]*\]\([^)]+\)/g, "")
      .replace(/\[([^\]]*)\]\([^)]+\)/g, "$1")
      .replace(/https?:\/\/\S+/g, "")
      .replace(/^#+\s*/, "")
      .replace(/[*_`~>|]/g, "")
      .replace(/\s+/g, " ")
      .trim()
      .replace(/^[-:|]+|[-:|]+$/g, "")
      .trim();
    const hasCjk = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/.test(s);
    if (s.length < (hasCjk ? 14 : 28)) continue;
    if (/^(?:license|mit|apache|table of contents|badges?|install|installation|usage|quick ?start|overview|requirements|built by|created by|made by|powered by|author|demo)\b/i.test(s)) continue;
    if (repoShort && s.toLowerCase().includes(repoShort) && s.length < repoShort.length + 16) continue;
    return s.slice(0, 140);
  }
  return "";
}

function extractReadmeParagraphs(md = "") {
  const withoutCode = md.replace(/```[\s\S]*?```/g, "\n\n").replace(/<[^>]+>/g, " ");
  const blocks = withoutCode
    .split(/\n{2,}/)
    .map((b) => stripMarkdown(b))
    .filter((b) => b.length >= 45 && !/^badge|^shield|^license|^copyright|^table of contents/i.test(b));
  return blocks.slice(0, 4);
}

function extractReadmeCodeBlocks(md = "") {
  const blocks = [];
  const skipLangs = new Set(["mermaid", "dot", "graphviz", "diff", "markdown", "md", "html", "css", "svg"]);
  const re = /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g;
  let m;
  while ((m = re.exec(md)) !== null && blocks.length < 3) {
    const lang = (m[1] || "").toLowerCase();
    if (skipLangs.has(lang)) continue;
    const code = m[2].trim();
    if (!code || code.length < 10 || code.length > 650) continue;
    if (/^\s*(?:flowchart|graph\s+[A-Z]{2}|sequenceDiagram|classDiagram)/i.test(code)) continue;
    // Skip non-code prose/prompts in CJK/Korean inside fenced blocks
    if (/[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]{4,}/.test(code) && !/"mcpServers"|npm |npx |pip |git clone|curl |import /.test(code)) {
      continue;
    }
    if (/(npm|npx|pip|uv |git clone|claude|codex|mcp|curl |python|import |skills |ollama|docker|"mcpServers"|"command")/i.test(code)) {
      blocks.push({ lang: lang || "bash", code });
    }
  }
  return blocks;
}

function extractHtmlSummary(html = "") {
  const metaDesc =
    html.match(/<meta[^>]+(?:name|property)=["'](?:og:description|description|twitter:description)["'][^>]+content=["']([^"']+)["']/i)?.[1] ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:name|property)=["'](?:og:description|description|twitter:description)["']/i)?.[1] ||
    "";
  const body = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ");
  const pMatches = [...body.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
    .map((m) => m[1].replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim())
    .filter((p) => p.length >= 60 && !/cookie|privacy policy|subscribe|sign up|javascript/i.test(p))
    .slice(0, 3);
  return {
    metaDesc: metaDesc.replace(/&quot;/g, '"').replace(/&amp;/g, "&").replace(/&#39;/g, "'").trim(),
    paragraphs: pMatches,
  };
}

function classifyKind(item) {
  const id = String(item.id || "");
  const url = String(item.u || "");
  if (id.startsWith("ghrepo-") || (/github\.com\/[^/]+\/[^/]+\/?$/i.test(url) && !url.includes("/releases"))) {
    return "github_repo";
  }
  if (id.startsWith("gh-") || /github\.com\/[^/]+\/[^/]+\/releases/i.test(url)) {
    return "github_release";
  }
  if (id.startsWith("hf-") || /huggingface\.co\/[^/]+\/[^/]+/i.test(url)) {
    return "huggingface";
  }
  if (id.startsWith("or-") || /openrouter\.ai\//i.test(url)) {
    return "openrouter";
  }
  if (id.startsWith("arxiv-") || /arxiv\.org\//i.test(url)) {
    return "arxiv";
  }
  if (id.startsWith("hn-")) {
    return "hackernews";
  }
  if (item.e && item.e !== "sin-revisar") {
    return "curated";
  }
  return "blog";
}

function makeEditorialPrefix(item, kind, lang) {
  const isEs = lang === "es";
  const cats = Array.isArray(item.c) ? item.c : [];
  const text = `${item.t || ""} ${item.r || ""}`.toLowerCase();

  if (kind === "github_repo") {
    if (text.includes("mcp") || cats.includes("skills") && text.includes("mcp-server")) {
      return isEs ? "Servidor MCP" : "MCP Server";
    }
    if (text.includes("skill") || cats.includes("skills")) {
      return isEs ? "Skill de IA" : "AI Skill";
    }
    if (cats.includes("agentes")) {
      return isEs ? "Herramienta para agentes" : "Agent Tool";
    }
    return isEs ? "Proyecto open source" : "Open-Source Project";
  }
  if (kind === "github_release") return isEs ? "Actualización" : "Release";
  if (kind === "huggingface") return isEs ? "Modelo abierto" : "Open Model";
  if (kind === "openrouter") return isEs ? "Nuevo modelo en API" : "New API Model";
  if (kind === "arxiv") return isEs ? "Investigación IA" : "AI Research";
  if (kind === "hackernews") return isEs ? "Tendencia en comunidad" : "Community Spotlight";
  return isEs ? "Novedad IA" : "AI News";
}

async function enrichGitHubRepo(item) {
  const m = String(item.u || "").match(/github\.com\/([^/]+)\/([^/#?]+)/i);
  if (!m) return {};
  const owner = m[1];
  const repo = m[2].replace(/\.git$/, "");
  const ghHeaders = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {};

  const [metaRes, readmeRes] = await Promise.allSettled([
    fetchJsonSafe(`https://api.github.com/repos/${owner}/${repo}`, ghHeaders),
    fetchTextSafe(`https://raw.githubusercontent.com/${owner}/${repo}/HEAD/README.md`)
      .catch(() => fetchTextSafe(`https://raw.githubusercontent.com/${owner}/${repo}/main/README.md`))
      .catch(() => fetchTextSafe(`https://raw.githubusercontent.com/${owner}/${repo}/master/README.md`)),
  ]);

  const meta = metaRes.status === "fulfilled" ? metaRes.value : {};
  const readme = readmeRes.status === "fulfilled" ? readmeRes.value : "";

  return {
    repoSlug: `${owner}/${repo}`,
    description: !isEmptyDesc(meta.description) ? meta.description : "",
    readmeHeadline: extractReadmeHeadline(readme, `${owner}/${repo}`),
    stars: meta.stargazers_count,
    forks: meta.forks_count,
    language: meta.language || "",
    license: meta.license?.spdx_id && meta.license.spdx_id !== "NOASSERTION" ? meta.license.spdx_id : "",
    topics: Array.isArray(meta.topics) ? meta.topics.slice(0, 8) : [],
    homepage: meta.homepage || "",
    paragraphs: extractReadmeParagraphs(readme),
    codeBlocks: extractReadmeCodeBlocks(readme),
  };
}

async function enrichHuggingFace(item) {
  const m = String(item.u || "").match(/huggingface\.co\/([^/]+\/[^/#?]+)/i);
  if (!m) return {};
  const modelId = m[1];
  const [metaRes, readmeRes] = await Promise.allSettled([
    fetchJsonSafe(`https://huggingface.co/api/models/${modelId}`),
    fetchTextSafe(`https://huggingface.co/${modelId}/raw/main/README.md`),
  ]);
  const meta = metaRes.status === "fulfilled" ? metaRes.value : {};
  const readme = readmeRes.status === "fulfilled" ? readmeRes.value.replace(/^---[\s\S]*?---/, "") : "";

  return {
    modelId,
    pipelineTag: meta.pipeline_tag || "",
    library: meta.library_name || "",
    likes: meta.likes,
    downloads: meta.downloads,
    tags: Array.isArray(meta.tags) ? meta.tags.filter((t) => !t.includes(":")).slice(0, 8) : [],
    licenseTag: (Array.isArray(meta.tags) ? meta.tags.find((t) => t.startsWith("license:")) : "")?.replace("license:", "") || "",
    paragraphs: extractReadmeParagraphs(readme),
    codeBlocks: extractReadmeCodeBlocks(readme),
  };
}

async function enrichArxiv(item) {
  const m = String(item.u || "").match(/arxiv\.org\/(?:abs|pdf)\/([0-9]+\.[0-9]+(?:v\d+)?)/i);
  if (!m) return {};
  const arxivId = m[1];
  try {
    const xml = await fetchTextSafe(`https://export.arxiv.org/api/query?id_list=${arxivId}`);
    const entry = xml.match(/<entry>[\s\S]*?<\/entry>/i)?.[0] || "";
    const summary = entry.match(/<summary>([\s\S]*?)<\/summary>/i)?.[1]?.replace(/\s+/g, " ").trim() || "";
    const authors = [...entry.matchAll(/<name>([^<]+)<\/name>/gi)].map((x) => x[1].trim()).slice(0, 5);
    return {
      arxivId,
      abstract: summary,
      authors,
      pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf`,
    };
  } catch {
    return { arxivId, pdfUrl: `https://arxiv.org/pdf/${arxivId}.pdf` };
  }
}

async function enrichWebPage(item) {
  const url = String(item.u || "");
  if (!/^https?:\/\//i.test(url)) return {};
  try {
    const html = await fetchTextSafe(url);
    return extractHtmlSummary(html);
  } catch {
    return {};
  }
}

async function tryGeminiBrief(item, kind, enriched, lang) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  const targetLang = lang === "en" ? "English" : "Spanish (neutral, natural, journalistic)";
  const contextText = JSON.stringify({
    title: item.t,
    summary: item.r,
    provider: item.p,
    date: item.f,
    url: item.u,
    tryIt: item.x,
    kind,
    enriched: {
      ...enriched,
      paragraphs: (enriched.paragraphs || []).slice(0, 3).map((p) => p.slice(0, 500)),
      codeBlocks: (enriched.codeBlocks || []).slice(0, 2),
      abstract: enriched.abstract ? enriched.abstract.slice(0, 1000) : undefined,
    },
  });

  const prompt = `You are a senior AI technology journalist writing for Radar IA.
Given the raw item and fetched source data below, return ONLY valid JSON in ${targetLang} with this exact shape:
{
  "headline": "Short, catchy, clear news headline (max 95 chars, e.g. 'Skill para Claude Code que automatiza...' — NO raw owner/repo prefix)",
  "simpleSummary": "2-3 sentences in plain, accessible language explaining what this is and why a reader should care.",
  "technicalSummary": "2-4 sentences explaining how it works technically (architecture, stack, pricing, benchmarks, requirements, or key technical changes).",
  "technicalBullets": ["3 to 5 concise factual technical bullets from the data"],
  "examples": [
    { "title": "Practical use case title", "description": "1-2 sentences explaining how to use it", "code": "Optional runnable command/snippet or prompt example" }
  ]
}
Provide 2 or 3 concrete, actionable examples grounded strictly in the provided data (never invent fake URLs or fake benchmarks).
DATA:
${contextText}`;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(12000),
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: { responseMimeType: "application/json", temperature: 0.3 },
        }),
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed?.headline && parsed?.simpleSummary) return parsed;
  } catch {}
  return null;
}

function buildOpenRouterSpecs(item) {
  const modelMatch = String(item.x || "").match(/model="([^"]+)"/);
  const modelId = modelMatch ? modelMatch[1] : String(item.u || "").replace(/^https?:\/\/openrouter\.ai\//i, "");
  const priceMatch = String(item.r || "").match(/\$?([\d.]+|n\/d)\s+entrada\s*\/\s*\$?([\d.]+|n\/d)\s+salida\s*\/\s*\$?([\d.]+|n\/d)\s+cache/i);
  const ctxMatch = String(item.r || "").match(/Contexto:\s*([\d,]+|n\/d)/i);
  return {
    modelId,
    inputPrice: priceMatch ? priceMatch[1] : "n/d",
    outputPrice: priceMatch ? priceMatch[2] : "n/d",
    cachePrice: priceMatch ? priceMatch[3] : "n/d",
    context: ctxMatch ? ctxMatch[1] : "n/d",
  };
}

async function buildStructuredBrief(item, kind, enriched, lang) {
  const isEs = lang === "es";
  const prefixLabel = makeEditorialPrefix(item, kind, lang);

  // Prepare raw pieces to translate in one clean pass
  const repoSlugMatch = String(item.t || "").match(/^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+):\s*(.+)$/s);
  let rawCoreTitle = repoSlugMatch
    ? repoSlugMatch[2].trim()
    : String(item.t || "")
        .replace(/^Nuevo en OpenRouter:\s*/i, "")
        .replace(/^Hugging Face:\s*/i, "")
        .trim();

  const slugForFallback = enriched.repoSlug || repoSlugMatch?.[1] || "";
  if (isEmptyDesc(rawCoreTitle)) {
    rawCoreTitle =
      enriched.description ||
      enriched.readmeHeadline ||
      (enriched.paragraphs?.[0] ? enriched.paragraphs[0].slice(0, 120) : "") ||
      (isEs
        ? `${humanizeSlug(slugForFallback)} — ${prefixLabel.toLowerCase()} para flujos de IA${enriched.language ? ` (${enriched.language})` : ""}`
        : `${humanizeSlug(slugForFallback)} — ${prefixLabel.toLowerCase()} for AI workflows${enriched.language ? ` (${enriched.language})` : ""}`);
  }

  const rawDesc =
    enriched.description ||
    enriched.abstract ||
    enriched.metaDesc ||
    (enriched.paragraphs?.[0] || "") ||
    enriched.readmeHeadline ||
    (!isEmptyDesc(item.r) ? item.r : "") ||
    rawCoreTitle;

  const rawTechPara =
    (enriched.paragraphs && enriched.paragraphs.length > 1 ? enriched.paragraphs.slice(0, 2).join(" ") : enriched.paragraphs?.[0]) ||
    enriched.abstract ||
    item.r ||
    "";

  const needsTranslate =
    (isEs && (kind !== "curated" || detectScriptLang(rawCoreTitle + " " + rawDesc) !== "auto")) ||
    (!isEs && (kind === "curated" || detectScriptLang(rawCoreTitle + " " + rawDesc) !== "auto"));

  let trTitle = rawCoreTitle;
  let trDesc = rawDesc;
  let trTech = rawTechPara;
  let detectedLang = detectScriptLang(rawCoreTitle + " " + rawDesc);

  if (needsTranslate) {
    const toTranslate = [rawCoreTitle, rawDesc, rawTechPara];
    const { translations, detected } = await translateTexts(toTranslate, lang, 900);
    trTitle = translations[0] || rawCoreTitle;
    trDesc = translations[1] || rawDesc;
    trTech = translations[2] || rawTechPara;
    if (detected[0]) detectedLang = detected[0];
  }

  // Clean attractive headline
  let headline = trTitle;
  if (kind === "github_repo") {
    const shortBody = trTitle.length > 105 ? trTitle.slice(0, 102).replace(/\s+\S*$/, "") + "…" : trTitle;
    headline = `${prefixLabel}: ${shortBody}`;
  } else if (kind === "huggingface") {
    headline = isEs ? `Modelo abierto ${enriched.modelId || rawCoreTitle}` : `Open model ${enriched.modelId || rawCoreTitle}`;
  } else if (kind === "openrouter") {
    headline = isEs ? `Disponible en API: ${trTitle}` : `Now on API: ${trTitle}`;
  } else if (kind === "github_release") {
    headline = isEs ? `Nueva versión: ${item.t}` : `New release: ${item.t}`;
  }

  // Section 1: Plain-language simple summary
  let simpleSummary = "";
  if (kind === "github_repo") {
    const slug = enriched.repoSlug || repoSlugMatch?.[1] || item.p;
    simpleSummary = isEs
      ? `Este proyecto abierto (${slug}) funciona como ${prefixLabel.toLowerCase()}: ${trDesc || trTitle}. Te permite incorporar esta capacidad directamente en tus agentes de IA sin tener que programarla desde cero.`
      : `This open-source project (${slug}) works as an ${prefixLabel.toLowerCase()}: ${trDesc || trTitle}. It lets you plug this capability directly into your AI agent workflows without building it from scratch.`;
  } else if (kind === "github_release") {
    simpleSummary = isEs
      ? `${item.p} publicó una actualización oficial (${item.t}). ${trDesc || "Trae mejoras, correcciones y nuevas capacidades listas para instalar en tu entorno local."}`
      : `${item.p} shipped an official update (${item.t}). ${trDesc || "It brings improvements, fixes, and new capabilities ready to update in your local setup."}`;
  } else if (kind === "huggingface") {
    const task = enriched.pipelineTag || (isEs ? "generación y procesamiento de IA" : "AI generation & inference");
    simpleSummary = isEs
      ? `Nuevo modelo con pesos abiertos publicado en Hugging Face (${enriched.modelId || rawCoreTitle}) enfocado en ${task}. Permite descargarlo, probarlo localmente o desplegarlo en tu propia infraestructura sin depender de una API cerrada.`
      : `New open-weight model published on Hugging Face (${enriched.modelId || rawCoreTitle}) focused on ${task}. You can download weights, test locally, or self-host it without relying on a closed API.`;
  } else if (kind === "openrouter") {
    const specs = buildOpenRouterSpecs(item);
    simpleSummary = isEs
      ? `${trTitle} ya está disponible a través de la API unificada de OpenRouter, lo que te permite probarlo de inmediato usando el formato estándar compatible con OpenAI sin abrir cuentas nuevas con cada proveedor.`
      : `${trTitle} is now live via OpenRouter's unified API, letting you test it right away with standard OpenAI-compatible SDKs without setting up a separate vendor account.`;
    if (specs.inputPrice !== "n/d") {
      simpleSummary += isEs
        ? ` Su tarifa publicada es de $${specs.inputPrice} entrada / $${specs.outputPrice} salida por millón de tokens.`
        : ` Listed pricing is $${specs.inputPrice} input / $${specs.outputPrice} output per 1M tokens.`;
    }
  } else if (kind === "arxiv") {
    const firstSentence = trDesc.split(/(?<=[.!?])\s+/).slice(0, 2).join(" ");
    simpleSummary = isEs
      ? `Nuevo artículo científico en arXiv que investiga: ${firstSentence || trTitle}. Es útil para anticipar técnicas que pronto llegarán a modelos y agentes de producción.`
      : `New research paper on arXiv exploring: ${firstSentence || trTitle}. Useful for spotting techniques heading into production AI models and agents.`;
  } else if (kind === "hackernews") {
    simpleSummary = isEs
      ? `Tema en tendencia dentro de la comunidad técnica (Hacker News): ${trTitle}. ${trDesc && !/puntos en HN/i.test(trDesc) ? trDesc : "Generó discusión activa entre ingenieros y desarrolladores de IA."}`
      : `Trending discussion in the technical community (Hacker News): ${trTitle}. ${trDesc && !/points on HN/i.test(trDesc) ? trDesc : "Sparked active debate among AI engineers and builders."}`;
  } else {
    simpleSummary = trDesc || trTitle;
  }

  // Section 2: Technical breakdown + bullets
  const technicalBullets = [];
  let technicalSummary = "";

  if (kind === "github_repo") {
    if (enriched.repoSlug) technicalBullets.push(`${isEs ? "Repositorio" : "Repository"}: ${enriched.repoSlug}`);
    if (enriched.language) technicalBullets.push(`${isEs ? "Lenguaje principal" : "Primary language"}: ${enriched.language}`);
    if (typeof enriched.stars === "number") technicalBullets.push(`${isEs ? "Popularidad" : "Traction"}: ${enriched.stars.toLocaleString()} ★${enriched.forks ? ` · ${enriched.forks} forks` : ""}`);
    if (enriched.license) technicalBullets.push(`${isEs ? "Licencia" : "License"}: ${enriched.license}`);
    if (enriched.topics?.length) technicalBullets.push(`${isEs ? "Etiquetas" : "Topics"}: ${enriched.topics.join(", ")}`);
    technicalSummary = trTech && trTech !== trDesc
      ? trTech.slice(0, 520)
      : isEs
      ? `Implementado como proyecto abierto${enriched.language ? ` en ${enriched.language}` : ""}. Revisa los permisos y dependencias antes de conectarlo a agentes con acceso a tu sistema de archivos o red.`
      : `Built as an open-source project${enriched.language ? ` in ${enriched.language}` : ""}. Review permissions and dependencies before attaching it to agents with file or network access.`;
  } else if (kind === "huggingface") {
    if (enriched.modelId) technicalBullets.push(`Model ID: ${enriched.modelId}`);
    if (enriched.pipelineTag) technicalBullets.push(`${isEs ? "Tarea / Pipeline" : "Task / Pipeline"}: ${enriched.pipelineTag}`);
    if (enriched.library) technicalBullets.push(`${isEs ? "Librería compatible" : "Framework"}: ${enriched.library}`);
    if (typeof enriched.likes === "number") technicalBullets.push(`${enriched.likes} likes · ${(enriched.downloads || 0).toLocaleString()} ${isEs ? "descargas" : "downloads"}`);
    if (enriched.licenseTag) technicalBullets.push(`${isEs ? "Licencia" : "License"}: ${enriched.licenseTag}`);
    if (enriched.tags?.length) technicalBullets.push(`Tags: ${enriched.tags.join(", ")}`);
    technicalSummary = trTech && !/descargas\./i.test(trTech)
      ? trTech.slice(0, 520)
      : isEs
      ? `Pesos alojados en Hugging Face Hub${enriched.library ? ` compatibles con ${enriched.library}` : ""}. Puede ejecutarse mediante inferencia local (vLLM, Ollama o llama.cpp si hay cuantización GGUF) o en GPU en la nube.`
      : `Weights hosted on Hugging Face Hub${enriched.library ? ` compatible with ${enriched.library}` : ""}. Can run via local inference (vLLM, Ollama, or llama.cpp if GGUF weights exist) or cloud GPUs.`;
  } else if (kind === "openrouter") {
    const specs = buildOpenRouterSpecs(item);
    technicalBullets.push(`Model ID: ${specs.modelId}`);
    technicalBullets.push(`${isEs ? "Entrada / Salida (1M tokens)" : "Input / Output (1M tokens)"}: $${specs.inputPrice} / $${specs.outputPrice}`);
    technicalBullets.push(`${isEs ? "Lectura de caché (1M tokens)" : "Cache read (1M tokens)"}: $${specs.cachePrice}`);
    technicalBullets.push(`${isEs ? "Ventana de contexto" : "Context window"}: ${specs.context} tokens`);
    technicalBullets.push(`Endpoint: https://openrouter.ai/api/v1/chat/completions`);
    technicalSummary = isEs
      ? `Accesible vía REST compatible con el SDK de OpenAI cambiando únicamente base_url y el parámetro model. Ideal para comparar latencia y costo efectivo de caché frente a tus modelos actuales.`
      : `Accessible via OpenAI-compatible REST API by swapping only base_url and model. Ideal for benchmarking latency and effective cache cost against your current stack.`;
  } else if (kind === "arxiv") {
    if (enriched.arxivId) technicalBullets.push(`arXiv ID: ${enriched.arxivId}`);
    if (enriched.authors?.length) technicalBullets.push(`${isEs ? "Autores" : "Authors"}: ${enriched.authors.join(", ")}`);
    technicalBullets.push(`${isEs ? "Fecha de publicación" : "Published"}: ${item.f}`);
    technicalSummary = trTech.slice(0, 680);
  } else {
    technicalBullets.push(`${isEs ? "Fuente" : "Source"}: ${item.p}`);
    technicalBullets.push(`${isEs ? "Fecha" : "Date"}: ${item.f}`);
    if (item.c?.length) technicalBullets.push(`${isEs ? "Categorías" : "Categories"}: ${item.c.join(", ")}`);
    technicalSummary = trTech ? trTech.slice(0, 580) : item.r;
  }

  // Section 3: Concrete practical usage examples
  const examples = [];

  if (kind === "github_repo") {
    const slug = enriched.repoSlug || repoSlugMatch?.[1] || "";
    if (enriched.codeBlocks?.length) {
      enriched.codeBlocks.slice(0, 2).forEach((blk, idx) => {
        examples.push({
          title: idx === 0
            ? (isEs ? "Instalación / inicio rápido (del README)" : "Install / Quick Start (from README)")
            : (isEs ? "Ejemplo de uso / configuración" : "Usage / Configuration example"),
          description: isEs
            ? "Extraído directamente de la documentación oficial del repositorio."
            : "Extracted directly from the repository's official documentation.",
          code: blk.code,
          lang: blk.lang || "bash",
        });
      });
    }
    if (!examples.length && slug) {
      const isSkill = /skill/i.test(`${item.t} ${item.r}`) || (item.c || []).includes("skills");
      examples.push({
        title: isEs ? (isSkill ? "Instalar como skill en tu agente" : "Clonar y explorar localmente") : (isSkill ? "Install as an agent skill" : "Clone and explore locally"),
        description: isEs
          ? (isSkill ? "Usa el gestor de skills de Vercel o clona el repositorio para inspeccionar su SKILL.md antes de activarlo." : "Descarga el repositorio para revisar el código fuente y ejecutarlo en un entorno aislado.")
          : (isSkill ? "Use Vercel's skills CLI or clone the repo to audit its SKILL.md before enabling it." : "Clone the repository to inspect its code and test it in a sandboxed environment."),
        code: isSkill ? `npx skills add ${slug}\n# ${isEs ? "o clona manualmente:" : "or clone manually:"}\ngit clone https://github.com/${slug}.git` : `git clone https://github.com/${slug}.git\ncd ${slug.split("/")[1]}`,
        lang: "bash",
      });
    }
    examples.push({
      title: isEs ? "Caso práctico en tu flujo diario" : "Practical workflow example",
      description: isEs
        ? `Pide a tu agente (Claude Code, Codex o Cursor) que revise la documentación de ${slug || "este proyecto"} y cree un flujo piloto sobre un repositorio de pruebas antes de llevarlo a producción.`
        : `Ask your coding agent (Claude Code, Codex, or Cursor) to inspect ${slug || "this project"} and wire up a small pilot on a test repo before adopting it in production.`,
      code: isEs
        ? `"Lee el README de ${slug || item.u} y explícame qué requisitos tiene para integrarlo en mi proyecto actual."`
        : `"Read the README of ${slug || item.u} and outline the steps to integrate it into my current project."`,
      lang: "text",
    });
  } else if (kind === "huggingface") {
    const mid = enriched.modelId || rawCoreTitle;
    examples.push({
      title: isEs ? "Descargar los pesos con Hugging Face CLI" : "Download weights with Hugging Face CLI",
      description: isEs ? "Descarga el modelo a tu máquina o servidor GPU para ejecutarlo sin conexión." : "Download the model locally or onto your GPU server for offline inference.",
      code: `huggingface-cli download ${mid}`,
      lang: "bash",
    });
    examples.push({
      title: isEs ? "Probar inferencia rápida con Python / vLLM" : "Quick inference with Python / vLLM",
      description: isEs ? "Levanta un servidor local compatible con la API de OpenAI para conectar tus agentes." : "Spin up a local OpenAI-compatible server for your agents.",
      code: `vllm serve ${mid} --port 8000`,
      lang: "bash",
    });
  } else if (kind === "openrouter") {
    const specs = buildOpenRouterSpecs(item);
    examples.push({
      title: isEs ? "Llamada rápida vía cURL (OpenRouter)" : "Quick cURL test (OpenRouter)",
      description: isEs ? "Prueba el modelo en segundos desde tu terminal usando tu clave de OpenRouter." : "Test the model in seconds from your terminal using your OpenRouter API key.",
      code: `curl https://openrouter.ai/api/v1/chat/completions \\\n  -H "Authorization: Bearer $OPENROUTER_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{\n    "model": "${specs.modelId}",\n    "messages": [{"role": "user", "content": "${isEs ? "Resume las ventajas de este modelo en 3 puntos" : "Summarize your strengths in 3 bullet points"}"}]\n  }'`,
      lang: "bash",
    });
    examples.push({
      title: isEs ? "Usarlo en tu app con el SDK de OpenAI" : "Use it in code with the OpenAI SDK",
      description: isEs ? "Solo cambia baseURL y el nombre del modelo para evaluar calidad y costo frente a tu proveedor actual." : "Swap baseURL and model to benchmark quality and token cost against your current model.",
      code: `import OpenAI from "openai";\nconst client = new OpenAI({ baseURL: "https://openrouter.ai/api/v1", apiKey: process.env.OPENROUTER_API_KEY });\nconst res = await client.chat.completions.create({\n  model: "${specs.modelId}",\n  messages: [{ role: "user", content: "Hello" }]\n});`,
      lang: "javascript",
    });
  } else if (kind === "arxiv") {
    examples.push({
      title: isEs ? "Evaluar cómo aplicarlo a tu proyecto" : "Apply the paper to your project",
      description: isEs ? "Descarga el PDF oficial y úsalo como contexto técnico para extraer ideas implementables." : "Download the official PDF and feed it to your coding assistant to extract actionable patterns.",
      code: enriched.pdfUrl || item.u,
      lang: "text",
    });
    examples.push({
      title: isEs ? "Prompt sugerido para analizar el paper" : "Suggested prompt to dissect the paper",
      description: isEs ? "Úsalo con tu LLM favorito para traducir el paper en decisiones concretas de ingeniería." : "Use with your favorite LLM to turn the paper into concrete engineering takeaways.",
      code: isEs
        ? `"Resume la arquitectura, limitaciones y en qué casos reales conviene aplicar las técnicas de ${enriched.arxivId || item.u}."`
        : `"Summarize the architecture, limitations, and real-world scenarios where ${enriched.arxivId || item.u} makes sense."`,
      lang: "text",
    });
  } else if (item.x) {
    examples.push({
      title: isEs ? "Cómo probarlo ahora mismo" : "How to try it right now",
      description: isEs ? "Comando o referencia directa incluida en el radar." : "Direct command or reference captured by the radar.",
      code: item.x,
      lang: "bash",
    });
  } else {
    examples.push({
      title: isEs ? "Cómo aprovechar esta noticia" : "How to act on this update",
      description: isEs
        ? "Revisa la fuente completa para validar compatibilidad, precios o cambios en tu flujo actual de agentes y modelos."
        : "Check the full source to verify compatibility, pricing, or workflow impact on your current agents and models.",
      code: item.u,
      lang: "text",
    });
  }

  return {
    headline,
    badgeLabel: prefixLabel,
    repoSlug: enriched.repoSlug || enriched.modelId || "",
    simpleSummary,
    technicalSummary,
    technicalBullets,
    examples,
    originalTitle: item.t,
    originalSummary: item.r,
    detectedLang: detectedLang && detectedLang !== "auto" ? detectedLang : "",
    sourceUrl: item.u,
    sourceUrl2: item.u2 || "",
    hnCommentsUrl: kind === "hackernews" ? `https://news.ycombinator.com/item?id=${String(item.id).replace(/^hn-/, "")}` : "",
    pdfUrl: enriched.pdfUrl || "",
    poweredBy: "live-enrichment",
  };
}

async function readJsonBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  if (typeof req.body === "string") return JSON.parse(req.body);
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf-8");
  return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed. Use POST." });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: "Invalid JSON body" });
    return;
  }

  const item = body?.item;
  const lang = body?.lang === "en" ? "en" : "es";
  if (!item || !item.id || !item.t) {
    res.status(400).json({ error: "Missing item payload" });
    return;
  }

  const cacheKey = `art::${lang}::${item.id}`;
  const cached = getCache(cacheKey);
  if (cached) {
    res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=1800");
    res.status(200).json({ ...cached, cached: true });
    return;
  }

  const kind = classifyKind(item);
  let enriched = {};
  try {
    if (kind === "github_repo") enriched = await enrichGitHubRepo(item);
    else if (kind === "huggingface") enriched = await enrichHuggingFace(item);
    else if (kind === "arxiv") enriched = await enrichArxiv(item);
    else if (kind === "blog" || kind === "hackernews") enriched = await enrichWebPage(item);
  } catch {
    enriched = {};
  }

  // Optional LLM editorial synthesis if GEMINI_API_KEY is configured in Vercel
  const llmBrief = await tryGeminiBrief(item, kind, enriched, lang);
  let brief;
  if (llmBrief) {
    brief = {
      headline: llmBrief.headline,
      badgeLabel: makeEditorialPrefix(item, kind, lang),
      repoSlug: enriched.repoSlug || enriched.modelId || "",
      simpleSummary: llmBrief.simpleSummary,
      technicalSummary: llmBrief.technicalSummary || "",
      technicalBullets: Array.isArray(llmBrief.technicalBullets) ? llmBrief.technicalBullets : [],
      examples: Array.isArray(llmBrief.examples) ? llmBrief.examples : [],
      originalTitle: item.t,
      originalSummary: item.r,
      detectedLang: detectScriptLang(item.t) !== "auto" ? detectScriptLang(item.t) : "",
      sourceUrl: item.u,
      sourceUrl2: item.u2 || "",
      hnCommentsUrl: kind === "hackernews" ? `https://news.ycombinator.com/item?id=${String(item.id).replace(/^hn-/, "")}` : "",
      pdfUrl: enriched.pdfUrl || "",
      poweredBy: "gemini",
    };
  } else {
    brief = await buildStructuredBrief(item, kind, enriched, lang);
  }

  setCache(cacheKey, brief);
  res.setHeader("Cache-Control", "public, s-maxage=900, stale-while-revalidate=1800");
  res.status(200).json(brief);
}
