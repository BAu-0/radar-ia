import { translateTexts } from "./_lib/translator.js";

const MAX_ITEMS = 40;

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
    res.status(200).json({ to, translations: [], detected: [] });
    return;
  }

  const { translations, detected } = await translateTexts(rawTexts, to, 600);
  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ to, translations, detected });
}
