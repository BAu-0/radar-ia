# Radar IA — Periódico y Monitor Continuo de Inteligencia Artificial

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2FBAu-0%2Fradar-ia)

Sistema integral y autónomo para el seguimiento en tiempo real, curaduría y análisis de novedades sobre Inteligencia Artificial: modelos LLM y multimodales, agentes autónomos, frameworks de skills, MCP y economía de tokens.

---

## Arquitectura de Actualización Constante (Vercel + GitHub Actions)

Este proyecto combina **dos capas automáticas** sin costo de servidores:

1. **API en tiempo real en Vercel (`/api/live`)**
   - Consulta en paralelo OpenRouter, Hacker News (Algolia), GitHub Releases, Hugging Face Trending y blogs oficiales (OpenAI, Google AI, Hugging Face, Simon Willison).
   - Fusiona los hallazgos en vivo sobre el archivo histórico de 30 días con caché CDN de 5 minutos (`s-maxage=300, stale-while-revalidate=600`).
   - La interfaz web consulta `/api/live` automáticamente cada 5 minutos con contador regresivo, indicador **EN VIVO** y botón manual **Actualizar ahora**.

2. **Barrido horario completo vía GitHub Actions (`.github/workflows/update-radar.yml`)**
   - Ejecuta `radar.py` cada hora (`cron: "0 * * * *"`) usando `GITHUB_TOKEN`.
   - Cubre las 7 fuentes completas (incluyendo búsqueda paginada de repos nuevos por tema en GitHub, 14 organizaciones de Hugging Face y arXiv).
   - Actualiza `public/data/nuevos.json`, `public/data/radar_estado.json` y `public/data/meta.json` (además de mantener `nuevos.json`/`nuevos.js` para uso local offline). Al detectar cambios, hace commit automático a `main` y Vercel redespliega en segundos.

---

## Estructura del Proyecto

- `public/index.html`, `public/styles.css`, `public/app.js`: Aplicación web moderna lista para Vercel (modo claro/oscuro, barra en vivo, calculadora interactiva de costos por sesión de agente y tablero de estado de fuentes).
- `public/data/curated.js`: 42 notas editoriales curadas y verificadas.
- `public/data/nuevos.json`, `meta.json`, `radar_estado.json`: Snapshot horario del radar servido como archivos estáticos rápidos.
- `api/live.js`: Función Serverless de Vercel (Node.js 20+, cero dependencias externas) para agregación en vivo.
- `vercel.json`: Configuración de salida estática (`public`), función serverless (`api/live.js`) y headers de caché.
- `.github/workflows/update-radar.yml`: Automatización horaria en GitHub Actions.
- `radar.py`: Motor de rastreo en Python estándar (3.9+).
- `radar-ia.html`, `curadas.js`, `actualizar_radar.bat`, `abrir_periodico.bat`, `instalar_tarea_programada.ps1`: Modo local offline heredado, totalmente compatible.

---

## Desarrollo Local

```bash
# 1. Ejecutar el servidor local (sirve public/ y /api/live)
npm run dev
# Abre http://localhost:3000

# 2. Forzar un barrido completo del radar
npm run radar
```

---

## Despliegue en Vercel

1. Haz clic en el botón **Deploy with Vercel** arriba, o importa el repositorio `BAu-0/radar-ia` desde [vercel.com/new](https://vercel.com/new).
2. Vercel detectará `vercel.json` automáticamente (`outputDirectory: public` + función `/api/live`), sin comandos de build adicionales ni variables obligatorias.
3. Cada hora, GitHub Actions actualizará el archivo histórico y Vercel publicará la actualización automáticamente; entre horas, `/api/live` mantiene el sitio actualizado cada 5 minutos.

---

## Fuentes Monitoreadas

1. **GitHub Releases Oficiales**: Anthropic Claude Code, OpenAI Codex, Vercel Skills, Gemini CLI, Ollama, vLLM.
2. **Repositorios Nuevos en GitHub**: Temas `agent-skills`, `claude-code` y `mcp-server`.
3. **Hugging Face**: 14 organizaciones líderes (OpenAI, DeepSeek, Qwen, Mistral, Meta, Google, NVIDIA, Liquid AI, Moonshot, MiniMax, etc.) y modelos en tendencia.
4. **Blogs de Laboratorios**: OpenAI, Google AI, Hugging Face, Simon Willison.
5. **Comunidad Técnica**: Hacker News (API de Algolia).
6. **Investigación**: arXiv (`cs.CL`, `cs.AI`, `cs.LG`).
7. **Economía de Tokens y API**: Catálogo en tiempo real de OpenRouter.
