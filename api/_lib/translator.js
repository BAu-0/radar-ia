const UA = { "User-Agent": "radar-ia-vercel/2.0" };
const FETCH_TIMEOUT_MS = 7500;
const CHUNK_CHAR_LIMIT = 2000;
const SEP = "\n⟪7391⟫\n";
const SEP_RE = /\s*⟪\s*7391\s*⟫\s*/;

const memCache = new Map();
const MAX_CACHE = 3000;

function cacheSet(key, val) {
  if (memCache.size >= MAX_CACHE) {
    const firstKey = memCache.keys().next().value;
    memCache.delete(firstKey);
  }
  memCache.set(key, val);
}

const SCRIPT_PATTERNS = [
  ["ko", /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/g],
  ["ja", /[\u3040-\u309f\u30a0-\u30ff]/g],
  ["zh-CN", /[\u3400-\u4dbf\u4e00-\u9fff]/g],
  ["ru", /[\u0400-\u04ff]/g],
  ["ar", /[\u0600-\u06ff]/g],
  ["hi", /[\u0900-\u097f]/g],
  ["th", /[\u0e00-\u0e7f]/g],
  ["el", /[\u0370-\u03ff]/g],
  ["iw", /[\u0590-\u05ff]/g],
];

export function detectScriptLang(text = "") {
  let bestLang = "auto";
  let bestCount = 0;
  for (const [code, re] of SCRIPT_PATTERNS) {
    const matches = text.match(re);
    const count = matches ? matches.length : 0;
    if (count > bestCount) {
      bestCount = count;
      bestLang = code;
    }
  }
  if (bestLang === "zh-CN" && /[\u3040-\u309f\u30a0-\u30ff]/.test(text)) return "ja";
  if (bestLang === "zh-CN" && /[\uac00-\ud7af]/.test(text)) return "ko";
  return bestCount >= 2 ? bestLang : "auto";
}

export function hasForeignNonLatin(text = "") {
  return /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af\u0400-\u04ff\u0600-\u06ff\u0900-\u097f\u0e00-\u0e7f\u0370-\u03ff\u0590-\u05ff]{2,}/.test(text);
}

function hasSignificantEnglishWords(text = "") {
  const m = text.match(/\b(?:the|and|for|with|from|using|without|engine|server|agent|agents|plugin|model|models|open[- ]source|local|zero|multi|desktop|framework|tool|tools|guide|automation|memory|workflow|lightweight)\b/gi);
  return m && m.length >= 2;
}

export function splitRepoPrefix(text = "") {
  const m = text.match(/^([A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+:\s+)(.+)$/s);
  if (m) return { prefix: m[1], body: m[2] };
  return { prefix: "", body: text };
}

async function googleTranslateRaw(text, from, to) {
  const params = new URLSearchParams({
    client: "gtx",
    sl: from || "auto",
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
  const translated = data[0].map((part) => (Array.isArray(part) ? part[0] || "" : "")).join("");
  const detected = typeof data[2] === "string" ? data[2] : from;
  return { translated, detected };
}

async function myMemoryTranslateSingle(text, from, to) {
  const src = from && from !== "auto" ? from : to === "es" ? "en" : "es";
  const params = new URLSearchParams({ q: text.slice(0, 480), langpair: `${src}|${to}` });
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

async function translateSingleBody(body, from, to) {
  let out = body;
  let detected = from;
  try {
    const res = await googleTranslateRaw(body, from, to);
    out = res.translated || body;
    detected = res.detected || from;
  } catch {
    try {
      out = await myMemoryTranslateSingle(body, from, to);
    } catch {
      return { text: body, detected: from };
    }
  }
  if (to === "es" && from !== "auto" && from !== "en" && hasSignificantEnglishWords(out)) {
    try {
      const pass2 = await googleTranslateRaw(out, "en", "es");
      if (pass2.translated) out = pass2.translated;
    } catch {}
  }
  return { text: out, detected };
}

async function translateGroup(bodies, from, to) {
  if (bodies.length === 1) {
    return [await translateSingleBody(bodies[0], from, to)];
  }
  try {
    const joined = bodies.join(SEP);
    const { translated, detected } = await googleTranslateRaw(joined, from, to);
    const parts = translated.split(SEP_RE);
    if (parts.length === bodies.length) {
      return Promise.all(
        parts.map(async (p, i) => {
          let text = p && p.trim() ? p.trim() : bodies[i];
          if (from !== "auto" && hasForeignNonLatin(text)) {
            return translateSingleBody(bodies[i], from, to);
          }
          if (to === "es" && from !== "auto" && from !== "en" && hasSignificantEnglishWords(text)) {
            try {
              const p2 = await googleTranslateRaw(text, "en", "es");
              if (p2.translated) text = p2.translated;
            } catch {}
          }
          return { text, detected: from !== "auto" ? from : detected };
        })
      );
    }
  } catch {}

  const out = [];
  for (let i = 0; i < bodies.length; i += 4) {
    const slice = bodies.slice(i, i + 4);
    const res = await Promise.all(slice.map((b) => translateSingleBody(b, from, to)));
    out.push(...res);
  }
  return out;
}

export async function translateTexts(rawTexts, to = "es", maxChar = 700) {
  const target = to === "en" ? "en" : "es";
  const normalized = rawTexts.map((t) => String(t ?? "").trim().slice(0, maxChar));
  const results = new Array(normalized.length);
  const detected = new Array(normalized.length).fill("");
  const bySourceLang = new Map();

  for (let i = 0; i < normalized.length; i++) {
    const t = normalized[i];
    if (!t) {
      results[i] = "";
      continue;
    }
    const key = `v2::${target}::${t}`;
    if (memCache.has(key)) {
      const hit = memCache.get(key);
      results[i] = hit.text;
      detected[i] = hit.detected;
      continue;
    }
    const { prefix, body: cleanBody } = splitRepoPrefix(t);
    const srcLang = detectScriptLang(cleanBody);
    if (!bySourceLang.has(srcLang)) bySourceLang.set(srcLang, []);
    bySourceLang.get(srcLang).push({ idx: i, orig: t, prefix, body: cleanBody, srcLang });
  }

  const allJobs = [];
  for (const [srcLang, entries] of bySourceLang.entries()) {
    let chunk = [];
    let curLen = 0;
    for (const e of entries) {
      if (chunk.length && curLen + e.body.length + SEP.length > CHUNK_CHAR_LIMIT) {
        allJobs.push({ srcLang, chunk });
        chunk = [];
        curLen = 0;
      }
      chunk.push(e);
      curLen += e.body.length + SEP.length;
    }
    if (chunk.length) allJobs.push({ srcLang, chunk });
  }

  await Promise.all(
    allJobs.map(async ({ srcLang, chunk }) => {
      const bodies = chunk.map((e) => e.body);
      const translatedList = await translateGroup(bodies, srcLang, target);
      chunk.forEach((e, j) => {
        const itemRes = translatedList[j] || { text: e.body, detected: srcLang };
        const finalText = e.prefix + itemRes.text;
        const finalLang = srcLang !== "auto" ? srcLang : (itemRes.detected || "");
        results[e.idx] = finalText;
        detected[e.idx] = finalLang;
        if (finalText && finalText !== e.orig) {
          cacheSet(`v2::${target}::${e.orig}`, { text: finalText, detected: finalLang });
        }
      });
    })
  );

  return { translations: results, detected };
}
