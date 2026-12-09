const UA = { "User-Agent": "radar-ia-vercel/2.0" };
const FETCH_TIMEOUT_MS = 7000;
const MAX_ITEMS = 40;
const MAX_CHAR_PER_ITEM = 600;
const CHUNK_CHAR_LIMIT = 2400;
const SEP = "\n⟪7391⟫\n";
const SEP_RE = /\s*⟪\s*7391\s*⟫\s*/;

// Warm-instance memory cache on Vercel
const memCache = new Map();
const MAX_CACHE = 2500;

function cacheSet(key, val) {
  if (memCache.size >= MAX_CACHE) {
    const firstKey = memCache.keys().next().value;
    memCache.delete(firstKey);
  }
  memCache.set(key, val);
}

async function googleTranslateRaw(text, to) {
  const params = new URLSearchParams({
    client: "gtx",
    sl: "auto",
    tl: to,
    dt: "t",
    q: text,
  });
  const res = await fetch(`https://translate.googleapis.com/translate_a/single?${params}`, {
    headers: UA,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`Google HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data) || !Array.isArray(data[0])) {
    throw new Error("Unexpected Google response");
  }
  return data[0].map((part) => (Array.isArray(part) ? part[0] || "" : "")).join("");
}

async function myMemoryTranslateSingle(text, to) {
  const from = to === "es" ? "en" : "es";
  const params = new URLSearchParams({ q: text.slice(0, 480), langpair: `${from}|${to}` });
  const res = await fetch(`https://api.mymemory.translated.net/get?${params}`, {
    headers: UA,
    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`MyMemory HTTP ${res.status}`);
  const data = await res.json();
  const out = data?.responseData?.translatedText;
  if (!out || /MYMEMORY WARNING/i.test(out)) throw new Error("MyMemory limit");
  return out;
}

async function translateSingle(text, to) {
  try {
    return await googleTranslateRaw(text, to);
  } catch {
    try {
      return await myMemoryTranslateSingle(text, to);
    } catch {
      return text;
    }
  }
}

async function translateChunk(items, to) {
  if (items.length === 1) {
    return [await translateSingle(items[0], to)];
  }
  try {
    const joined = items.join(SEP);
    const translatedJoined = await googleTranslateRaw(joined, to);
    const parts = translatedJoined.split(SEP_RE);
    if (parts.length === items.length) {
      return parts.map((p, i) => (p && p.trim() ? p.trim() : items[i]));
    }
  } catch {
    // Fall through to individual fallback
  }
  // Safe fallback preserving exact 1-to-1 alignment
  const out = [];
  for (let i = 0; i < items.length; i += 4) {
    const slice = items.slice(i, i + 4);
    const res = await Promise.all(slice.map((t) => translateSingle(t, to)));
    out.push(...res);
  }
  return out;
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

  const to = body?.to === "en" ? "en" : "es";
  const rawTexts = Array.isArray(body?.texts) ? body.texts.slice(0, MAX_ITEMS) : [];
  if (!rawTexts.length) {
    res.status(200).json({ to, translations: [] });
    return;
  }

  const normalized = rawTexts.map((t) => String(t ?? "").trim().slice(0, MAX_CHAR_PER_ITEM));
  const results = new Array(normalized.length);
  const pendingIndices = [];

  for (let i = 0; i < normalized.length; i++) {
    const t = normalized[i];
    if (!t) {
      results[i] = "";
      continue;
    }
    const key = `${to}::${t}`;
    if (memCache.has(key)) {
      results[i] = memCache.get(key);
    } else {
      pendingIndices.push(i);
    }
  }

  // Group uncached items into bounded character chunks
  const chunks = [];
  let curChunk = [];
  let curLen = 0;
  for (const idx of pendingIndices) {
    const txt = normalized[idx];
    if (curChunk.length && curLen + txt.length + SEP.length > CHUNK_CHAR_LIMIT) {
      chunks.push(curChunk);
      curChunk = [];
      curLen = 0;
    }
    curChunk.push(idx);
    curLen += txt.length + SEP.length;
  }
  if (curChunk.length) chunks.push(curChunk);

  await Promise.all(
    chunks.map(async (idxChunk) => {
      const texts = idxChunk.map((i) => normalized[i]);
      const translated = await translateChunk(texts, to);
      idxChunk.forEach((origIdx, j) => {
        const val = translated[j] ?? normalized[origIdx];
        results[origIdx] = val;
        if (val && val !== normalized[origIdx]) {
          cacheSet(`${to}::${normalized[origIdx]}`, val);
        }
      });
    })
  );

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ to, translations: results });
}
