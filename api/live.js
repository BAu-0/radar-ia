import fs from "node:fs";
import path from "node:path";

const UA = { "User-Agent": "radar-ia-vercel/2.0" };
const FETCH_TIMEOUT_MS = 7000;

const GITHUB_REPOS = [
  ["Anthropic", "anthropics/claude-code"],
  ["OpenAI", "openai/codex"],
  ["Vercel", "vercel-labs/skills"],
  ["Google", "google-gemini/gemini-cli"],
  ["Ollama", "ollama/ollama"],
  ["vLLM", "vllm-project/vllm"],
];

const BLOGS = [
  ["OpenAI", "https://openai.com/news/rss.xml"],
  ["Google", "https://blog.google/innovation-and-ai/technology/ai/rss/"],
  ["Hugging Face", "https://huggingface.co/blog/feed.xml"],
  ["Simon Willison", "https://simonwillison.net/atom/everything/"],
];

const HN_QUERIES = [
  "LLM", "Claude", "GPT", "Gemini", "DeepSeek", "Qwen",
  "Kimi", "Mistral", "agent", "MCP", "skills", "open weights",
];

const PRERELEASE = /alpha|beta|rc\d|nightly|preview/i;
const HN_RE = /\b(?:LLMs?|Claude|GPT\S*|Gemini|DeepSeek|Qwen\S*|Kimi|Mistral|agents?|agentic|MCP|skills?|open[- ]weights?|tokens?)\b/i;
const BLOG_RE = /\b(?:models?|agents?|skills?|claude|gpt\S*|gemini|reasoning|tokens?|open|launch\w*|introducing)\b/i;
const BLOG_FUERTE = /\b(?:introducing|launch\w*|releas\w*|gpt-?\S*|gemini\s?\S*|new model|open[- ]weights?)\b/i;
const BLOGS_ALERTA = new Set(["OpenAI", "Google"]);

const CATS_RE = {
  skills: /\b(?:skills?|plugins?|mcp|SKILL\.md)\b/i,
  agentes: /\b(?:agents?|agentic|computer use|harness)\b/i,
  economia: /\b(?:pric(?:e|es|ing)|costs?|cheaper|cache|tokens? (?:cost|price|usage|budget|efficiency))\b/i,
  razonamiento: /\b(?:reasoning|thinking|test-time|chain-of-thought|proofs?)\b/i,
  local: /\b(?:open[- ]weights?|gguf|ollama|llama\.cpp|on-device|locally)\b/i,
  voz: /\b(?:voice|speech|tts|audio)\b/i,
  seguridad: /\b(?:security|jailbreak|vulnerab\w*|exploit\w*|safety)\b/i,
  modelos: /\b(?:new model|model release|releases?|launch\w*|introducing)\b/i,
};

function decodeEntities(str = "") {
  return String(str)
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function cleanText(raw = "", max = 300) {
  return decodeEntities(raw)
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function catsFor(text) {
  const found = Object.entries(CATS_RE)
    .filter(([, re]) => re.test(text))
    .map(([k]) => k);
  return found.length ? found : ["actualizaciones"];
}

function makeItem({ id, date, prov, title, summary, url, cats, probar = "", d = 3, al = false, g = "" }) {
  const it = {
    id,
    f: date.toISOString().slice(0, 10),
    p: prov,
    t: String(title || "").slice(0, 200),
    r: String(summary || "").slice(0, 400),
    u: url,
    x: probar,
    c: cats && cats.length ? cats : catsFor(`${title} ${summary}`),
    d,
  };
  if (al) it.al = 1;
  if (g) it.g = g;
  return it;
}

async function fetchText(url) {
  const res = await fetch(url, {
    headers: UA,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
}

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: UA,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function extractTag(block, tag) {
  const re = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${tag}>`, "i");
  const m = block.match(re);
  return m ? decodeEntities(m[1]).trim() : "";
}

function extractAtomLink(block) {
  const alt = block.match(/<link[^>]*rel=["']alternate["'][^>]*href=["']([^"']+)["']/i);
  if (alt) return decodeEntities(alt[1]);
  const any = block.match(/<link[^>]*href=["']([^"']+)["']/i);
  return any ? decodeEntities(any[1]) : "";
}

function parseDateSafe(str) {
  if (!str) return null;
  const t = Date.parse(str.trim());
  return Number.isNaN(t) ? null : new Date(t);
}

async function fetchOpenRouter(sinceMs) {
  const data = await fetchJson("https://openrouter.ai/api/v1/models");
  const list = Array.isArray(data?.data) ? data.data : [];
  const out = [];
  for (const m of list) {
    if (!m || !m.id) continue;
    const createdMs = Number(m.created || 0) * 1000;
    if (!createdMs || createdMs < sinceMs) continue;
    const pr = m.pricing || {};
    const perM = (k) => {
      const v = Number(pr[k]);
      return Number.isFinite(v) ? `$${(v * 1e6).toFixed(3)}` : "n/d";
    };
    const precio = `${perM("prompt")} entrada / ${perM("completion")} salida / ${perM("input_cache_read")} cache por 1M`;
    out.push(makeItem({
      id: `or-${m.id}`,
      date: new Date(createdMs),
      prov: m.id.split("/")[0],
      title: `Nuevo en OpenRouter: ${m.name || m.id}`,
      summary: `${precio}. Contexto: ${m.context_length || "n/d"} tokens.`,
      url: `https://openrouter.ai/${m.id}`,
      cats: ["modelos", "economia"],
      probar: `model="${m.id}" en https://openrouter.ai/api/v1`,
      al: !m.id.includes(":"),
    }));
  }
  return out;
}

async function fetchGithubReleases(sinceMs) {
  const results = await Promise.allSettled(
    GITHUB_REPOS.map(async ([prov, repo]) => {
      const xml = await fetchText(`https://github.com/${repo}/releases.atom`);
      const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) || [];
      const items = [];
      for (const en of entries) {
        const dt = parseDateSafe(extractTag(en, "updated"));
        if (!dt || dt.getTime() < sinceMs) continue;
        const title = cleanText(extractTag(en, "title"), 120);
        if (!title || PRERELEASE.test(title)) continue;
        const link = extractAtomLink(en) || `https://github.com/${repo}/releases`;
        const notes = cleanText(extractTag(en, "content"), 250);
        items.push(makeItem({
          id: `gh-${repo}-${title}`,
          date: dt,
          prov,
          title: `${repo} ${title}`,
          summary: notes || "Nueva versión publicada en GitHub.",
          url: link,
          cats: ["actualizaciones"],
          d: repo.endsWith("/skills") ? 4 : 3,
          al: repo.endsWith("/skills"),
          g: `gh-${repo}`,
        }));
      }
      return items;
    })
  );
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

async function fetchHfTrending() {
  const cutoffMs = Date.now() - 14 * 86400_000;
  const data = await fetchJson("https://huggingface.co/api/models?sort=trendingScore&direction=-1&limit=30");
  const out = [];
  for (const m of Array.isArray(data) ? data : []) {
    if (!m) continue;
    const mid = m.id || m.modelId;
    if (!mid) continue;
    const dt = parseDateSafe(m.createdAt);
    const likes = Number(m.likes || 0);
    if (!dt || dt.getTime() < cutoffMs || likes < 20) continue;
    out.push(makeItem({
      id: `hf-${mid}`,
      date: dt,
      prov: mid.split("/")[0],
      title: `Hugging Face: ${mid}`,
      summary: `${likes} likes; ${m.downloads || 0} descargas.`,
      url: `https://huggingface.co/${mid}`,
      cats: ["modelos", "local"],
      probar: `huggingface-cli download ${mid}`,
      al: true,
    }));
  }
  return out;
}

async function fetchHackerNews(sinceMs) {
  const ts = Math.floor(sinceMs / 1000);
  const results = await Promise.allSettled(
    HN_QUERIES.map((kw) => {
      const params = new URLSearchParams({
        query: kw,
        tags: "story",
        hitsPerPage: "50",
        numericFilters: `created_at_i>${ts},points>=8`,
      });
      return fetchJson(`https://hn.algolia.com/api/v1/search_by_date?${params}`);
    })
  );
  const seen = new Set();
  const out = [];
  for (const r of results) {
    if (r.status !== "fulfilled") continue;
    const hits = Array.isArray(r.value?.hits) ? r.value.hits : [];
    for (const h of hits) {
      if (!h?.objectID || !h.created_at || seen.has(h.objectID)) continue;
      if (!HN_RE.test(h.title || "")) continue;
      seen.add(h.objectID);
      const dt = parseDateSafe(h.created_at);
      if (!dt) continue;
      const pts = Number(h.points || 0);
      out.push(makeItem({
        id: `hn-${h.objectID}`,
        date: dt,
        prov: "Hacker News",
        title: h.title,
        summary: `${pts} puntos en HN. Comentarios: https://news.ycombinator.com/item?id=${h.objectID}`,
        url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
        al: pts >= 100,
      }));
    }
  }
  return out;
}

async function fetchBlogs(sinceMs) {
  const results = await Promise.allSettled(
    BLOGS.map(async ([prov, url]) => {
      const xml = await fetchText(url);
      const blocks = [
        ...(xml.match(/<item[\s>][\s\S]*?<\/item>/gi) || []),
        ...(xml.match(/<entry[\s>][\s\S]*?<\/entry>/gi) || []),
      ];
      const items = [];
      for (const b of blocks) {
        const title = cleanText(extractTag(b, "title"), 200);
        const dt = parseDateSafe(
          extractTag(b, "pubDate") || extractTag(b, "updated") || extractTag(b, "published")
        );
        if (!dt || dt.getTime() < sinceMs || !BLOG_RE.test(title)) continue;
        const link = cleanText(extractTag(b, "link"), 400) || extractAtomLink(b) || url;
        const summary = cleanText(extractTag(b, "description") || extractTag(b, "summary"), 300);
        items.push(makeItem({
          id: `blog-${link}`,
          date: dt,
          prov,
          title,
          summary: summary || `Publicado en el blog de ${prov}.`,
          url: link,
          al: BLOGS_ALERTA.has(prov) && BLOG_FUERTE.test(title),
        }));
      }
      return items;
    })
  );
  return results.flatMap((r) => (r.status === "fulfilled" ? r.value : []));
}

function readArchive() {
  const dataDir = path.join(process.cwd(), "public", "data");
  let items = [];
  let meta = null;
  try {
    items = JSON.parse(fs.readFileSync(path.join(dataDir, "nuevos.json"), "utf-8"));
    if (!Array.isArray(items)) items = [];
  } catch {
    items = [];
  }
  try {
    meta = JSON.parse(fs.readFileSync(path.join(dataDir, "meta.json"), "utf-8"));
  } catch {
    meta = null;
  }
  return { items, meta };
}

export default async function handler(req, res) {
  const startedAt = Date.now();
  const now = new Date();
  const fresh = req.query?.fresh === "1" || (req.url && req.url.includes("fresh=1"));

  const { items: archiveItems, meta } = readArchive();
  const archiveIds = new Set(archiveItems.map((i) => i.id));

  const since72h = Date.now() - 72 * 3600_000;
  const since48h = Date.now() - 48 * 3600_000;
  const since14d = Date.now() - 14 * 86400_000;

  const jobs = [
    ["openrouter", () => fetchOpenRouter(since72h)],
    ["github", () => fetchGithubReleases(since14d)],
    ["hf_trending", () => fetchHfTrending()],
    ["hn", () => fetchHackerNews(since48h)],
    ["blogs", () => fetchBlogs(since14d)],
  ];

  const liveSources = {};
  const liveItems = [];

  const settled = await Promise.all(
    jobs.map(async ([name, fn]) => {
      const t0 = Date.now();
      try {
        const rows = await fn();
        return { name, ok: true, count: rows.length, ms: Date.now() - t0, rows };
      } catch (err) {
        return { name, ok: false, count: 0, ms: Date.now() - t0, error: String(err?.message || err), rows: [] };
      }
    })
  );

  for (const s of settled) {
    liveSources[s.name] = { ok: s.ok, count: s.count, ms: s.ms, ...(s.error ? { error: s.error } : {}) };
    liveItems.push(...s.rows);
  }

  const byId = new Map();
  for (const it of archiveItems) {
    if (it && it.id) byId.set(it.id, it);
  }
  let liveAdded = 0;
  for (const it of liveItems) {
    if (!archiveIds.has(it.id)) liveAdded++;
    byId.set(it.id, it);
  }

  const cutoffStr = new Date(Date.now() - 30 * 86400_000).toISOString().slice(0, 10);
  const merged = [...byId.values()]
    .filter((i) => (i.f || "") >= cutoffStr)
    .sort((a, b) => (b.f || "").localeCompare(a.f || ""));

  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    fresh
      ? "public, s-maxage=30, stale-while-revalidate=60"
      : "public, s-maxage=300, stale-while-revalidate=600"
  );

  res.status(200).json({
    updatedAt: now.toISOString(),
    archiveUpdatedAt: meta?.updatedAt || null,
    durationMs: Date.now() - startedAt,
    liveAdded,
    total: merged.length,
    alerts: merged.filter((i) => i.al).length,
    liveSources,
    archiveSources: meta?.sources || {},
    items: merged,
  });
}
