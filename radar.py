"""radar.py v7 - busca novedades de IA y las ACUMULA en nuevos.js / nuevos.json (30 dias).
radar-ia.html carga nuevos.js solo si esta en la misma carpeta.
Guarda radar_estado.json con la hora de la ultima corrida EXITOSA DE CADA FUENTE: si la PC estuvo apagada
o una fuente fallo, la siguiente corrida revisa esa fuente desde ahi (hasta --max-horas).
Solo usa la libreria estandar de Python 3.9+.
Uso: python radar.py [--horas 24] [--dias 30] [--max-horas 168] [--ntfy TEMA]
"""
import argparse, html, json, os, re, sys, time, urllib.parse, urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime

UA = {"User-Agent": "radar-ia/4.0"}
ATOM = "{http://www.w3.org/2005/Atom}"
FALLOS = set()  # fuentes que fallaron en esta corrida: su marca de tiempo NO avanza
HORAS_TRACCION = 48  # fuentes con umbral de popularidad miran siempre 48 h atras (id estable = sin duplicados)

# 1) Releases de herramientas (Atom de GitHub)
GITHUB = {
    "Anthropic": "anthropics/claude-code",
    "OpenAI": "openai/codex",
    "Vercel": "vercel-labs/skills",
    "Google": "google-gemini/gemini-cli",
    "Ollama": "ollama/ollama",
    "vLLM": "vllm-project/vllm",
}
# 2) Repos NUEVOS de skills/plugins/MCP (busqueda de GitHub, 1 llamada por tema)
GH_TOPICS = ["agent-skills", "claude-code", "mcp-server"]
GH_MIN_STARS = 2
GH_ALERTA_STARS = 50   # repo nuevo con tantas estrellas = "alerta del radar" (sale en Estado = Alertas del radar)
HN_ALERTA_PTS = 100    # idem para Hacker News
BLOGS_ALERTA = ("OpenAI", "Google")  # un post de estos blogs es alerta solo si su titulo ademas cumple BLOG_FUERTE
BLOG_FUERTE = re.compile(r"\b(introducing|launch\w*|releas\w*|gpt-?\S*|gemini\s?\S*|new model|open[- ]weights?)", re.I)
AYUDA_TRUNC = ("la marca de esta fuente no avanza. Para salir de este atasco: python radar.py --max-horas 24 "
               "(acorta la ventana y pierde lo anterior a 24 h) o sube el umbral de esa fuente")
GH_POR_PAGINA = 100   # maximo de la API por pagina; gh_nuevos pagina y parte la ventana en el tiempo si hace falta
GH_MAX_LLAMADAS = 12  # presupuesto de busquedas por tema y corrida (sin token GitHub permite 10 por minuto: GH_PAUSA = 6 s)
GH_PAUSA = 6
HF_LIMITE = 100       # modelos por organizacion y consulta; si la pagina sale llena y aun llega a 'since', se avisa
HN_POR_PAGINA = 100
HN_MAX_PAGINAS = 5
# 3) Hugging Face: (a) lo ultimo de organizaciones que sigues, (b) tendencia de los ultimos 14 dias.
# Nota: sort=createdAt SIN filtro de organizacion devuelve casi solo repos con 0 likes, por eso no se usa.
HF_ORGS = ["Qwen", "deepseek-ai", "mistralai", "meta-llama", "google", "nvidia", "LiquidAI",
           "moonshotai", "MiniMaxAI", "zai-org", "openai", "microsoft", "ibm-granite", "allenai"]
HF_TREND_DIAS = 14
HF_TREND_MIN_LIKES = 20
# 4) Blogs de laboratorios (RSS/Atom; si una URL cambia, solo se avisa en stderr)
BLOGS = {
    "OpenAI": "https://openai.com/news/rss.xml",
    "Google": "https://blog.google/innovation-and-ai/technology/ai/rss/",
    "Hugging Face": "https://huggingface.co/blog/feed.xml",
    "Simon Willison": "https://simonwillison.net/atom/everything/",
}
# 5) arXiv (RSS diario)
ARXIV = ["cs.CL", "cs.AI", "cs.LG"]
ARXIV_MAX_POR_CAT = 8
# 6) Hacker News (API de Algolia): HN_QUERIES son las busquedas; HN_RE confirma con palabras completas
HN_QUERIES = ["LLM", "Claude", "GPT", "Gemini", "DeepSeek", "Qwen", "Kimi", "Mistral",
              "agent", "MCP", "skills", "open weights", "tokens"]
HN_MIN_POINTS = 8

PRERELEASE = re.compile(r"alpha|beta|rc\d|nightly|preview", re.I)


def rx(patrones):
    """Compila patrones como palabras completas (\\b): 'agents?' no etiqueta 'reagent'."""
    return re.compile(r"\b(?:" + "|".join(patrones) + r")\b", re.I)


HN_RE = rx([r"LLMs?", r"Claude", r"GPT\S*", r"Gemini", r"DeepSeek", r"Qwen\S*", r"Kimi", r"Mistral",
            r"agents?", r"agentic", r"MCP", r"skills?", r"open[- ]weights?", r"tokens?"])
BLOG_RE = rx([r"models?", r"agents?", r"skills?", r"claude", r"gpt\S*", r"gemini", r"reasoning",
              r"tokens?", r"open", r"launch\w*", r"introducing"])
ARXIV_RE = rx([r"reasoning", r"test-time", r"chain-of-thought", r"agents?", r"skills?", r"kv cache",
               r"speculative", r"distillation", r"token efficiency", r"diffusion language"])

CATS_KW = {
    "skills": [r"skills?", r"plugins?", r"mcp", r"SKILL\.md"],
    "agentes": [r"agents?", r"agentic", r"computer use", r"harness"],
    "economia": [r"pric(?:e|es|ing)", r"costs?", r"cheaper", r"cache", r"tokens? (?:cost|price|usage|budget|efficiency)"],
    "razonamiento": [r"reasoning", r"thinking", r"test-time", r"chain-of-thought", r"proofs?"],
    "local": [r"open[- ]weights?", r"gguf", r"ollama", r"llama\.cpp", r"on-device", r"locally"],
    "voz": [r"voice", r"speech", r"tts", r"audio"],
    "seguridad": [r"security", r"jailbreak", r"vulnerab\w*", r"exploit\w*", r"safety"],
    "modelos": [r"new model", r"model release", r"releases?", r"launch\w*", r"introducing"],
}
CATS_RE = {c: rx(k) for c, k in CATS_KW.items()}


def get(url, timeout=20):
    req = urllib.request.Request(url, headers=UA)
    with urllib.request.urlopen(req, timeout=timeout) as r:  # sigue redirecciones 301/302
        return r.read()


def limpia(txt, n=300):
    """Quita etiquetas HTML y entidades de un resumen de feed."""
    txt = re.sub(r"<[^>]+>", " ", html.unescape(txt or ""))
    return re.sub(r"\s+", " ", txt).strip()[:n]


def cats_for(text):
    found = [c for c, r in CATS_RE.items() if r.search(text)]
    return found or ["actualizaciones"]


def parse_fecha(txt):
    """ISO o RFC-822 -> datetime con zona; None si no se puede."""
    txt = (txt or "").strip()
    if not txt:
        return None
    try:
        d = datetime.fromisoformat(txt.replace("Z", "+00:00"))
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except ValueError:
        pass
    try:
        d = parsedate_to_datetime(txt)
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)
    except (TypeError, ValueError):
        return None


def item(id_, fecha, prov, titulo, resumen, url, cats=None, probar="", d=3, al=False, g=""):
    """al = alerta del radar (regla simple de fuente/popularidad, NO un juicio de calidad);
    g = grupo: el HTML muestra una sola tarjeta (la mas reciente) por grupo, por ejemplo por repo de releases."""
    it = {"id": id_, "f": fecha[:10], "p": prov, "t": titulo[:200], "r": resumen[:400],
          "u": url, "x": probar, "c": cats or cats_for(titulo + " " + resumen), "d": d}
    if al:
        it["al"] = 1
    if g:
        it["g"] = g
    return it


def github(since):
    out = []
    for prov, repo in GITHUB.items():
        try:
            root = ET.fromstring(get(f"https://github.com/{repo}/releases.atom"))
        except Exception as e:
            print(f"[github] {repo}: {e}", file=sys.stderr)
            FALLOS.add("github")
            continue
        for en in root.findall(f"{ATOM}entry"):
            fecha = parse_fecha(en.findtext(f"{ATOM}updated", ""))
            if not fecha or fecha < since:
                continue
            title = en.findtext(f"{ATOM}title", "").strip()
            if PRERELEASE.search(title):
                continue
            link = en.find(f"{ATOM}link").get("href")
            notas = limpia(en.findtext(f"{ATOM}content", ""), 250)
            d = 4 if repo.endswith("/skills") else 3
            out.append(item(f"gh-{repo}-{title}", fecha.isoformat(), prov, f"{repo} {title}",
                            notas or "Nueva version publicada en GitHub.", link, ["actualizaciones"], d=d,
                            al=repo.endswith("/skills"), g=f"gh-{repo}"))
    return out


def _gh_buscar(topic, a, b, min_stars, estado):
    """Repos con topic creados entre a y b (datetime UTC). Pagina hasta 1000 resultados (tope de la API);
    si una ventana tiene mas de 1000, la parte en dos mitades. estado['n'] cuenta las llamadas y estado['mal'] marca incompleto."""
    if estado["n"] >= GH_MAX_LLAMADAS:
        estado["mal"] = True
        return []
    rango = f"{a:%Y-%m-%dT%H:%M:%SZ}..{b:%Y-%m-%dT%H:%M:%SZ}"
    out, pagina = [], 1
    while True:
        if estado["n"] > 0:
            time.sleep(1.5 if os.environ.get("GITHUB_TOKEN") else GH_PAUSA)  # 30/min con token, 10/min sin token
        estado["n"] += 1
        q = urllib.parse.urlencode({"q": f"topic:{topic} created:{rango} stars:>={min_stars}", "sort": "stars",
                                    "order": "desc", "per_page": GH_POR_PAGINA, "page": pagina})
        hdr = dict(UA)
        if os.environ.get("GITHUB_TOKEN"):
            hdr["Authorization"] = "Bearer " + os.environ["GITHUB_TOKEN"]
        try:
            req = urllib.request.Request(f"https://api.github.com/search/repositories?{q}", headers=hdr)
            with urllib.request.urlopen(req, timeout=20) as r:
                data = json.loads(r.read())
        except Exception as e:
            print(f"[gh-nuevos] {topic}: {e}", file=sys.stderr)
            estado["mal"] = True
            return out
        items = data.get("items") if isinstance(data, dict) else None
        total = data.get("total_count") if isinstance(data, dict) else None
        if not isinstance(items, list) or not isinstance(total, int):
            estado["mal"] = True
            return out
        if total > 1000 and (b - a) > timedelta(hours=1):
            mid = a + (b - a) / 2
            return _gh_buscar(topic, a, mid, min_stars, estado) + _gh_buscar(topic, mid + timedelta(seconds=1), b, min_stars, estado)
        out += items
        if len(out) >= min(total, 1000) or len(items) < GH_POR_PAGINA:
            if total > 1000:
                print(f"AVISO: gh_nuevos {topic}: ventana de 1 h con {total} repos, solo se leen 1000", file=sys.stderr)
            return out
        pagina += 1


def _readme_resumen(full_name, branch="main"):
    """Extrae el primer parrafo o subtitulo util del README.md cuando un repo no tiene description."""
    repo_short = full_name.split("/")[-1].lower()
    for br in (branch or "main", "main", "master"):
        try:
            raw = get(f"https://raw.githubusercontent.com/{full_name}/{br}/README.md", timeout=8).decode("utf-8", "ignore")
        except Exception:
            continue
        raw = re.sub(r"```[\s\S]*?```", "\n", raw)
        raw = re.sub(r"<[^>]+>", " ", raw)
        for line in raw.splitlines():
            s = re.sub(r"!\[[^\]]*\]\([^)]+\)", "", line)
            s = re.sub(r"\[([^\]]*)\]\([^)]+\)", r"\1", s)
            s = re.sub(r"https?://\S+", "", s)
            s = re.sub(r"^#+\s*", "", s).replace("*", "").replace("`", "").strip(" -:|>")
            s = re.sub(r"\s+", " ", s).strip()
            has_cjk = bool(re.search(r"[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]", s))
            min_len = 14 if has_cjk else 28
            if len(s) < min_len:
                continue
            if re.match(r"^(?:license|mit|apache|table of contents|badges?|install|usage|built by|created by|made by|powered by|author|demo|screenshot|english|中文|한국어)\b", s, re.I):
                continue
            # Evita lineas que solo repiten el nombre del repo (ej. "buying-guide-cn（工作名）")
            if repo_short in s.lower() and len(s) < len(repo_short) + 16:
                continue
            return s[:140]
    return ""


def _desc_repo(r, topic):
    desc = (r.get("description") or "").strip()
    if desc and not re.match(r"^(?:sin descripci[oó]n|no description|none|n/a)$", desc, re.I):
        return desc[:140]
    from_readme = _readme_resumen(r["full_name"], r.get("default_branch") or "main")
    if from_readme:
        return from_readme
    # Respaldo descriptivo basado en nombre humanizado, lenguaje y tema (nunca 'sin descripcion')
    slug = r["full_name"].split("/")[-1]
    humano = re.sub(r"[-_]+", " ", slug).strip()
    lang = r.get("language") or ""
    rol = "Servidor MCP" if topic == "mcp-server" else ("Skill de agentes IA" if topic == "agent-skills" else "Herramienta para Claude Code")
    extra = f" en {lang}" if lang else ""
    return f"{rol} ({humano}){extra}"


def gh_nuevos(since):
    """Repos de skills/plugins/MCP creados desde 'since'. Si hay mas de 100, pagina; si hay mas de 1000, parte la ventana en el tiempo
    (asi los repos nuevos de 2 a 10 estrellas no quedan fuera por ordenar por estrellas). Solo falla si se acaba el presupuesto de llamadas o la API responde mal."""
    out = []
    ahora = datetime.now(timezone.utc)
    for topic in GH_TOPICS:
        estado = {"n": 0, "mal": False}
        repos = _gh_buscar(topic, since.astimezone(timezone.utc).replace(microsecond=0), ahora.replace(microsecond=0), GH_MIN_STARS, estado)
        if estado["mal"]:
            print(f"AVISO: gh_nuevos {topic} incompleta ({estado['n']} llamadas): la marca de esta fuente no avanza", file=sys.stderr)
            FALLOS.add("gh_nuevos")
        for r in repos:
            if not isinstance(r, dict) or "full_name" not in r:
                continue
            fecha = parse_fecha(r.get("created_at")) or since
            cat = ["skills"] if topic == "agent-skills" else ["skills", "agentes"]
            estrellas = r.get("stargazers_count", 0)
            desc = _desc_repo(r, topic)
            out.append(item(f"ghrepo-{r['full_name']}", fecha.isoformat(), "GitHub (repo nuevo)",
                            f"{r['full_name']}: {desc}",
                            f"Repo nuevo con tema {topic}; {estrellas} estrellas.",
                            r["html_url"], cat, f"git clone {r['clone_url']}",
                            d=3, al=estrellas >= GH_ALERTA_STARS))
    return out


def _hf_item(m, fecha, al=False):
    mid = m.get("id") or m.get("modelId") or "desconocido/desconocido"
    likes = m.get("likes") or 0
    return item(f"hf-{mid}", fecha.isoformat(), mid.split("/")[0], f"Hugging Face: {mid}",
                f"{likes} likes; {m.get('downloads') or 0} descargas.",
                f"https://huggingface.co/{mid}", ["modelos", "local"],
                f"huggingface-cli download {mid}", d=3, al=al)


def hf(since):
    """(a) modelos nuevos de las organizaciones de HF_ORGS desde 'since'; (b) tendencia reciente."""
    out = []
    for org in HF_ORGS:
        q = urllib.parse.urlencode({"author": org, "sort": "createdAt", "direction": -1, "limit": HF_LIMITE})
        try:
            data = json.loads(get(f"https://huggingface.co/api/models?{q}"))
        except Exception as e:
            print(f"[hf] {org}: {e}", file=sys.stderr); FALLOS.add("hf"); continue
        fechas = []
        for m in (data if isinstance(data, list) else []):
            if not isinstance(m, dict):
                continue
            fecha = parse_fecha(m.get("createdAt"))
            if fecha:
                fechas.append(fecha)
            if fecha and fecha >= since:
                out.append(_hf_item(m, fecha))
        # pagina llena y hasta el ultimo modelo leido sigue dentro del tramo: puede haber mas viejos sin leer
        if isinstance(data, list) and len(data) >= HF_LIMITE and fechas and min(fechas) >= since:
            print(f"AVISO: hf {org} truncada (>= {HF_LIMITE} modelos desde {since:%Y-%m-%d %H:%M}); "
                  + AYUDA_TRUNC, file=sys.stderr)
            FALLOS.add("hf")
    # tendencia: no exige que sea de las ultimas horas, sino de los ultimos HF_TREND_DIAS dias;
    # el id estable evita duplicados entre corridas
    corte = datetime.now(timezone.utc) - timedelta(days=HF_TREND_DIAS)
    q = urllib.parse.urlencode({"sort": "trendingScore", "direction": -1, "limit": 30})
    try:
        data = json.loads(get(f"https://huggingface.co/api/models?{q}"))
    except Exception as e:
        print(f"[hf] trending: {e}", file=sys.stderr); FALLOS.add("hf"); data = []
    for m in (data if isinstance(data, list) else []):
        if not isinstance(m, dict):
            continue
        fecha = parse_fecha(m.get("createdAt"))
        if fecha and fecha >= corte and (m.get("likes") or 0) >= HF_TREND_MIN_LIKES:
            out.append(_hf_item(m, fecha, al=True))  # ya esta en tendencia: es alerta
    return out


def blogs(since):
    out = []
    for prov, url in BLOGS.items():
        try:
            root = ET.fromstring(get(url))
        except Exception as e:
            print(f"[blog] {prov}: {e}", file=sys.stderr); FALLOS.add("blogs"); continue
        for it in list(root.iter("item")) + list(root.iter(f"{ATOM}entry")):
            title = (it.findtext("title") or it.findtext(f"{ATOM}title") or "").strip()
            fecha = parse_fecha(it.findtext("pubDate") or it.findtext(f"{ATOM}updated") or it.findtext(f"{ATOM}published"))
            if not fecha or fecha < since or not BLOG_RE.search(title):
                continue
            link = (it.findtext("link") or "").strip()
            if not link:
                le = it.find(f"{ATOM}link")
                link = le.get("href") if le is not None else url
            resumen = limpia(it.findtext("description") or it.findtext(f"{ATOM}summary") or "", 300)
            out.append(item(f"blog-{link}", fecha.isoformat(), prov, title,
                            resumen or f"Publicado en el blog de {prov}.", link, al=(prov in BLOGS_ALERTA and bool(BLOG_FUERTE.search(title)))))
    return out


def arxiv(since):
    out = []
    hoy = datetime.now(timezone.utc).isoformat()
    for cat in ARXIV:
        try:
            root = ET.fromstring(get(f"https://rss.arxiv.org/rss/{cat}"))
        except Exception as e:
            print(f"[arxiv] {cat}: {e}", file=sys.stderr); FALLOS.add("arxiv"); continue
        n = 0
        for it in root.iter("item"):
            if n >= ARXIV_MAX_POR_CAT:
                break
            title = (it.findtext("title") or "").strip()
            desc = (it.findtext("description") or "").strip()
            if not ARXIV_RE.search(title):
                continue
            # fecha del feed (pubDate); si falta, la del canal; ultimo recurso: hoy
            fecha = parse_fecha(it.findtext("pubDate")) or parse_fecha(root.findtext("channel/pubDate")) or parse_fecha(hoy)
            link = (it.findtext("link") or "").strip()
            out.append(item(f"arxiv-{link.rsplit('/', 1)[-1]}", fecha.isoformat(),
                            "arXiv", title, desc.split("Abstract:")[-1].strip(), link))
            n += 1
    return out


def hn(since):
    out, seen = [], set()
    ts = int(since.timestamp())
    hits = []
    for kw in HN_QUERIES:
        for pagina in range(HN_MAX_PAGINAS):
            q = urllib.parse.urlencode({"query": kw, "tags": "story", "hitsPerPage": HN_POR_PAGINA, "page": pagina,
                                        "numericFilters": f"created_at_i>{ts},points>={HN_MIN_POINTS}"})
            try:
                data = json.loads(get(f"https://hn.algolia.com/api/v1/search_by_date?{q}"))
            except Exception as e:
                print(f"[hn] {kw}: {e}", file=sys.stderr); FALLOS.add("hn"); break
            if not isinstance(data, dict):
                break
            hits += data.get("hits", []) if isinstance(data.get("hits"), list) else []
            total = data.get("nbPages") or 0
            if pagina + 1 >= total:
                break
            if pagina + 1 >= HN_MAX_PAGINAS:
                print(f"AVISO: hn '{kw}' truncada ({total} paginas, se leyeron {HN_MAX_PAGINAS}); "
                      + AYUDA_TRUNC, file=sys.stderr)
                FALLOS.add("hn")
    if True:
        for h in hits:
            if not isinstance(h, dict) or "objectID" not in h or "created_at" not in h:
                continue
            if h["objectID"] in seen or not HN_RE.search(h.get("title") or ""):
                continue
            seen.add(h["objectID"])
            url = h.get("url") or f"https://news.ycombinator.com/item?id={h['objectID']}"
            pts = h.get("points") or 0
            out.append(item(f"hn-{h['objectID']}", h["created_at"], "Hacker News", h["title"],
                            f"{pts} puntos en HN. Comentarios: https://news.ycombinator.com/item?id={h['objectID']}",
                            url, al=pts >= HN_ALERTA_PTS))
    return out


def openrouter(since):
    """Modelos nuevos con precio: la fuente mas rapida para economia de tokens."""
    out = []
    try:
        data = json.loads(get("https://openrouter.ai/api/v1/models"))["data"]
    except Exception as e:
        print(f"[openrouter] {e}", file=sys.stderr)
        FALLOS.add("openrouter")
        return out
    for m in (data if isinstance(data, list) else []):
        if not isinstance(m, dict) or "id" not in m:
            continue
        try:
            created = datetime.fromtimestamp(float(m.get("created") or 0), timezone.utc)
        except (TypeError, ValueError, OverflowError, OSError):
            continue
        if created < since:
            continue
        pr = m.get("pricing") or {}
        def per_m(k):
            try: return f"${float(pr.get(k)) * 1e6:.3f}"
            except (TypeError, ValueError): return "n/d"
        precio = f"{per_m('prompt')} entrada / {per_m('completion')} salida / {per_m('input_cache_read')} cache por 1M"
        out.append(item(f"or-{m['id']}", created.isoformat(), m["id"].split("/")[0], f"Nuevo en OpenRouter: {m.get('name', m['id'])}",
                        f"{precio}. Contexto: {m.get('context_length', 'n/d')} tokens.",
                        f"https://openrouter.ai/{m['id']}", ["modelos", "economia"], f"model=\"{m['id']}\" en https://openrouter.ai/api/v1",
                        al=(":" not in m["id"])))  # variantes (:free, :thinking, :extended...) de un modelo que ya existe no son alerta
    return out


def cargar(path):
    try:
        with open(path, encoding="utf-8") as f:
            data = json.load(f)
        return data if isinstance(data, list) else []
    except (OSError, ValueError):
        return []


def acumular(previas, nuevas, ahora, dias):
    """Une previas + nuevas por id (la nueva gana) y descarta lo mas viejo que 'dias'."""
    por_id = {i["id"]: i for i in previas if isinstance(i, dict) and "id" in i}
    for i in nuevas:
        por_id[i["id"]] = i
    corte = (ahora - timedelta(days=dias)).strftime("%Y-%m-%d")
    res = [i for i in por_id.values() if i.get("f", "") >= corte]
    return sorted(res, key=lambda i: i["f"], reverse=True)


def cargar_estado(path):
    """{fuente: iso} de la ultima corrida exitosa de cada fuente. Acepta el formato viejo {"ultima_ok": iso}."""
    try:
        with open(path, encoding="utf-8") as f:
            d = json.load(f)
    except (OSError, ValueError):
        return {}
    if not isinstance(d, dict):
        return {}
    if isinstance(d.get("ultima_ok"), str):  # formato v3: una sola marca para todas las fuentes
        return {"*": d["ultima_ok"]}
    return {k: v for k, v in d.items() if isinstance(v, str)}


def avisar(nuevas, salida, ntfy):
    """Alertas NUEVAS (no vistas en corridas previas): se agregan a alertas.txt y, si das --ntfy TEMA, llegan al telefono
    con la app ntfy (https://ntfy.sh). El tema es publico: usa un nombre largo e impredecible. Sin TEMA no sale nada de tu PC."""
    if not nuevas:
        return
    ruta = os.path.join(os.path.dirname(os.path.abspath(salida)), "alertas.txt")
    with open(ruta, "a", encoding="utf-8") as f:
        for i in nuevas:
            f.write(f"{i['f'][:16]}  {i['p']}: {i['t']}  {i['u']}\n")
    if ntfy:
        for i in nuevas[:5]:
            try:
                req = urllib.request.Request("https://ntfy.sh/" + urllib.parse.quote(ntfy, safe=""),
                                             data=f"{i['p']}: {i['t']}\n{i['u']}".encode("utf-8"), method="POST")
                urllib.request.urlopen(req, timeout=15).close()
            except Exception as e:
                print(f"[ntfy] {type(e).__name__}: {e}", file=sys.stderr)


def calcular_since(ahora, horas, max_horas, estado, fuente, traccion=False):
    """Revisa desde 'horas' atras, o desde la ultima corrida exitosa DE ESA FUENTE menos 30 min si eso es mas atras.
    Las fuentes con umbral de popularidad (traccion=True) miran ademas al menos HORAS_TRACCION atras."""
    since = ahora - timedelta(hours=horas)
    ultima = parse_fecha(estado.get(fuente) or estado.get("*"))
    if ultima:
        since = min(since, ultima - timedelta(minutes=30))
    if traccion:
        since = min(since, ahora - timedelta(hours=HORAS_TRACCION))
    return max(since, ahora - timedelta(hours=max_horas))


# (nombre, funcion, usa umbral de popularidad)
FUENTES = [("openrouter", openrouter, False), ("github", github, False), ("gh_nuevos", gh_nuevos, True),
           ("hf", hf, True), ("blogs", blogs, False), ("hn", hn, True), ("arxiv", arxiv, False)]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--horas", type=int, default=24)
    ap.add_argument("--dias", type=int, default=30, help="cuanto tiempo se conserva cada nota")
    ap.add_argument("--max-horas", type=int, default=168, help="tope de retroceso tras un hueco")
    ap.add_argument("--ntfy", default="", help="tema de ntfy.sh para recibir las alertas nuevas en el telefono (opcional)")
    ap.add_argument("--salida", default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "nuevos.json"))
    ap.add_argument("--web-dir", default="", help="directorio web opcional (ej. public/data) donde espejar nuevos.json, radar_estado.json y meta.json")
    a = ap.parse_args()
    estado_path = os.path.join(os.path.dirname(os.path.abspath(a.salida)), "radar_estado.json")
    ahora = datetime.now(timezone.utc)
    estado = cargar_estado(estado_path)
    items, desde = [], None
    for nombre, fn, traccion in FUENTES:
        since = calcular_since(ahora, a.horas, a.max_horas, estado, nombre, traccion)
        desde = since if desde is None else min(desde, since)
        try:
            items += fn(since)
        except Exception as e:  # una fuente rota nunca tumba la corrida
            print(f"[{nombre}] error inesperado: {type(e).__name__}: {e}", file=sys.stderr)
            FALLOS.add(nombre)
    previas = cargar(a.salida)
    ids_previos = {i.get("id") for i in previas if isinstance(i, dict)}
    todo = acumular(previas, items, ahora, a.dias)
    with open(a.salida, "w", encoding="utf-8") as f:
        json.dump(todo, f, ensure_ascii=False, indent=1)
    # nuevos.js: lo carga radar-ia.html con <script src>; funciona abriendo el archivo con doble clic
    with open(os.path.splitext(a.salida)[0] + ".js", "w", encoding="utf-8") as f:
        f.write("window.RADAR_NUEVOS = " + json.dumps(todo, ensure_ascii=False) + ";\n")
    # la marca de cada fuente avanza solo si ESA fuente no fallo
    nuevo_estado = {k: v for k, v in estado.items() if k != "*"}
    for nombre, _, _ in FUENTES:
        if nombre not in FALLOS:
            nuevo_estado[nombre] = ahora.isoformat()
        elif nombre not in nuevo_estado and "*" in estado:
            nuevo_estado[nombre] = estado["*"]
    with open(estado_path, "w", encoding="utf-8") as f:
        json.dump(nuevo_estado, f, indent=2)
    # Espejo automatico hacia public/data (si existe o se indica --web-dir) para despliegue web en Vercel
    base_dir = os.path.dirname(os.path.abspath(a.salida))
    web_dir = a.web_dir or (os.path.join(base_dir, "public", "data") if os.path.isdir(os.path.join(base_dir, "public", "data")) else "")
    if web_dir:
        os.makedirs(web_dir, exist_ok=True)
        with open(os.path.join(web_dir, "nuevos.json"), "w", encoding="utf-8") as f:
            json.dump(todo, f, ensure_ascii=False, separators=(",", ":"))
        with open(os.path.join(web_dir, "radar_estado.json"), "w", encoding="utf-8") as f:
            json.dump(nuevo_estado, f, indent=2)
        meta = {
            "updatedAt": ahora.isoformat(),
            "total": len(todo),
            "alerts": sum(1 for i in todo if i.get("al")),
            "failedSources": sorted(FALLOS),
            "sources": nuevo_estado,
        }
        with open(os.path.join(web_dir, "meta.json"), "w", encoding="utf-8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)
    if FALLOS:
        print(f"AVISO: fallaron {sorted(FALLOS)}; esas fuentes repiten su tramo en la proxima corrida.", file=sys.stderr)
    nuevas_reales = sum(1 for i in items if i["id"] not in ids_previos)
    avisar([i for i in items if i.get("al") and i["id"] not in ids_previos], a.salida, a.ntfy)
    print(f"{nuevas_reales} notas nuevas, {len(todo)} acumuladas (desde {desde:%Y-%m-%d %H:%M} UTC) -> {a.salida} y nuevos.js")


if __name__ == "__main__":
    main()