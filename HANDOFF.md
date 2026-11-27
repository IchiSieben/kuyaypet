# HANDOFF — 2026-11-27 (producción `v1.1.1`)

- **Producción:** https://firebrick-cod-910257.hostingersite.com/ = tag `v1.1.1` (`50d767b`, bundle `index-ZBnEwBBG.js`). Historial del 26/27-nov: `v1.0.1` (`7dd75a4`, arreglo del chat SC-2026-003) → `v1.1.0` (`c24ba18`, SC-2026-004) → `v1.1.1` (barra inferior). Suite contra la raíz: 135/135 (27-nov 01:53).
- **Rutas publicadas:** `/v2/` (vista previa de v1.1.1, 135/135), `/cambios/` (presentación, 541 chequeos), `/piloto/` (propuesta de piloto para una ONG). Las tres están en el `navigateFallbackDenylist` del SW.
- **Revertir:** `python deploy_tus.py ../revert-v1.1.0 --only index.html sw.js` (o `../revert-v1.0.1`, `../revert-v1.0.0`), desde `kuyaypet-tools/`. La herramienta purga la CDN; los assets viejos siguen en el servidor.
- **Grupo (ClxNode/KuyayPet):** el código está en las PR #102 (chat) y #104 (SC-004, con `0372203`), ambas sin fusionar. La documentación en las PR #103 y #105, ya fusionadas. Producción va por delante del `main` del grupo hasta que se fusionen #102 y #104.
- **Pendiente:** firmas y decisión del Comité para SC-2026-003 y SC-2026-004; 4 avatares `img/people/u-owner-{02,06,07,12}.webp` que dan 404 (defecto previo). Bitácora completa: `kuyaypet-tools/ESTADO_FINAL.md`.

# HANDOFF — 2026-11-19 (producción `v1.0.0`, cierre del proyecto)

- **Producción:** https://firebrick-cod-910257.hostingersite.com/ = tag `v1.0.0` (`26ea3b7`; `package.json` 1.0.0 en `d5ccad0`, mismo bundle `index-BXqdrcgB.js`). `main` = `d5ccad0`. Mismo `src/` y `tests/` que `ClxNode/KuyayPet` `main` (`cf01fe7`), donde el equipo fusionó #88–#95 y #99 el 19-nov.
- **Qué entró:** HU-14, 15, 22–26 (Sprint 3 parte b), 13 tests de seguridad (`tests/seguridad/`), `RequireAuth` cierra la sesión de cuentas desactivadas y los chats directos solo los abren sus miembros.
- **Tests:** local 22/22 Vitest · 130/130 Playwright (`--workers=1`, 4199). Contra producción: 129/130 + HU-12 (timeout de red) 5/5 al repetir; 26/26 specs de evidencias (HU-06 repetida). Videos: `Gdrive:02-Proyectos/produccion/kuyaypet/videos-hu/v1.0.0-2026-11-19/`.
- **Cómo se desplegó (sin MCP, que no conectó):** `npm run build` → `python ../../kuyaypet-tools/deploy_tus.py dist` (API pública de Hostinger con `HOSTINGER_API_TOKEN`; 235 archivos; shell al final; purga la CDN). Verificar después cada archivo por tamaño contra el origen.
- **Revertir:** `python deploy_tus.py ../../revert-v0.3.1 --only index.html sw.js manifest.webmanifest` (los assets de `v0.3.1-sprint2` siguen en el servidor) y la purga sale sola.
- **Pendiente:** borrar `assets/_probe.txt` del servidor (dueño, hPanel); `Cache-Control: no-cache` para `sw.js` (necesita OK); mover el tag `v1.0.0` a `d5ccad0` solo con OK (comando en `kuyaypet-tools/DECISIONES.md`).

---

# HANDOFF — 2026-10-28 22:30 (guía del Sprint 2 en `/guia-sprint2/`)

- **Publicado:** https://firebrick-cod-910257.hostingersite.com/guia-sprint2/. Se subieron los 31 archivos de `../guia-sprint2/` y el `sw.js` de la raíz, nada más. Playwright contra producción: 16/16 (`scratchpad/verify-guia.cjs`: título, 30 imágenes, navegador con el SW de la raíz, `/next*/` y `/manual/` sin cambios).
- **Qué está en producción:** `c108d41` (v0.3.1-sprint2) + `c578bae` (denylist con `/^\/guia-sprint2\//`), en la rama `hotfix/sw-guia-sprint2`. El mismo commit está en `main` = `0f865fe`. **Para tocar la raíz, construir desde esa rama y no desde `main`**, que tiene los Sprints 1–4: con `main` cambian los nombres de los assets.
- **CDN (lección):** la CDN de Hostinger guarda `sw.js` 7 días (`max-age=604800`). Después de subirlo hay que purgarla con `hosting_cache_clear` (`scope: "cdn"`) y comprobar con `curl -s /sw.js`, **sin** `?cb=`. Antes de esta purga, la CDN seguía entregando el `sw.js` del 25-sep.
- **Revertir el sw.js:** subir `../revert-v0.3-fase1/sw.v0.3.1-sprint2.js` como `sw.js` y purgar la CDN.
- **Pendiente:**
  - El botón "Guía del Sprint 2" en `src/shell/PresenterPanel.tsx`.
  - Si el dueño da el OK, `Cache-Control: no-cache` para `sw.js` en el `.htaccess` de la raíz.
  - El PR #66 del grupo, que va después de #54.

---

# HANDOFF — 2026-10-28 13:45 (Sprint 2 desplegado: `v0.3.1-sprint2`)

- **Producción:** `v0.3.1-sprint2` en la raíz de Hostinger (`index-DQQidj1w.js`), con 54/54 Playwright contra producción. `/next/` (v0.4) y `/next2/` (v0.5) siguen intactos. `main` = `9c6a9a9` (Sprints 1–4).
- **Cómo se desplegó:** `npm run build` desde `main` (con `.env.production`). Después `hosting_files_generate-upload-url`, que es una operación del MCP que no aparece en `search` pero existe. Luego `tus_root.py creds.json dist` (TUS archivo por archivo con **curl**, porque el `urllib` de Python no valida la cadena YE1 de Let's Encrypt). Se rechaza cualquier ruta `next/`/`next2/`, y `index.html`, `sw.js` y `manifest` van al final. Al terminar se borra `creds.json`. **Nunca** `hosting_deploy`: reemplaza el sitio entero.
- **Código idéntico al del grupo:** `kuyaypet-tools/DIFF_REPOS_2026-10-28.txt` (`src`, `tests`, `public` y configs idénticos).
- **Pendiente:**
  - El tag `v0.3.1-sprint2` apunta a `a8ecf24`, que tiene un error de tipos en un spec de evidencias, ya arreglado en `c108d41`. No se movió por la regla de no hacer force-push; el comando está en DECISIONES.
  - Liberar los Sprints 3–4 en ClxNode (`LIBERACION.md`).
- **Lecciones:**
  - Correr `npm run build` después del último cambio: `tsc -b` también compila `tests/` con la configuración de Node, que no tiene tipos del DOM.
  - Las ramas de evidencias de cada sprint se encadenan (S2 → S3 → S4) porque comparten `tests/evidencias/shared.ts`.
  - Un `net::ERR_ABORTED` aislado en un `beforeEach` fue inestabilidad del entorno con 3 servidores a la vez; al repetir pasó 14/14.

---

## HANDOFF anterior — 2026-09-25 17:45 (Fase 1 desplegada: `v0.3-fase1`)

- **Producción:** `v0.3-fase1` en Hostinger y Pages; 21/21 Playwright contra Hostinger. `main` = `fase1-cont`.
- **Hecho:** A–E completos; F: Match cinematográfico, pantalla dividida (ADR-13), barras por factor, stack de 3 cartas, splash, mapa OSM (ADR-14), rendimiento (ADR-15).
- **Pendiente:** Lighthouse móvil 80 → ≥ 90 (LazyMotion, panel de presentador fuera del chunk inicial); transición carta → perfil con `layoutId`; `data/team.json` sin HU asignadas.
- **Lecciones:** los worktrees de agentes nacen de la rama por defecto del remoto, no de la rama local: pedir `git merge fase1-cont` al inicio o integrar a mano. `npm ci` falla en Windows si hay un `vite preview` corriendo (bloquea `node_modules`). CARTO `rastertiles/voyager` ahora exige API key.

## Estado de Fase 0 (histórico)

## Estado
- Fase 0 desplegada: https://firebrick-cod-910257.hostingersite.com/ y https://ichisieben.github.io/kuyaypet/ (Pages se publica solo con cada push).
- Tests: `npm test` (13 Vitest, motor), `npm run test:e2e` (4 Playwright: 3 smoke móviles + tour escritorio). Todos verdes local y contra ambas URLs.
- HU marcadas done (10): 01, 02, 03, 06, 07, 08, 10, 20, 21, 24.

## Pendiente / conocido
- Fase 1: HU-04 filtros, HU-05 cercanía, HU-09 chat grupal (hay hilo semilla de Porotopo), HU-14 guía, HU-15 recuperar contraseña, HU-17 favoritos, HU-18 historial (filas en Perfil marcadas "Fase 1").
- HU-13 casi lista: falta que el click en la notificación abra el perfil del adoptante / chat de la solicitud (hoy va a /responsable).
- Seed: Porotopo (p01) dice "bueno con otras mascotas" pero goodWithDogs=false; hay dos "Nube" (p14, p39). Corregir en scripts/seed.ts.
- Fotos de Luna (p29) reemplazadas a mano; si se borra public/img y se vuelve a correr `npm run images`, vuelven otras.
- `data/team.json` sin HU asignadas → pantalla de créditos dice "HU por asignar".
- Bundle 520 kB (warning de Vite); code-splitting por rol en Fase 4.

## Redesplegar Hostinger
`npm run build` → `C:\Windows\System32\tar.exe -a -cf dist.zip -C dist .` → MCP generateUploadURL + TUS (ver DEPLOY.md) → `hosting_deployStaticSiteArchiveV1` (u901782070, dist.zip).

- v0.5-ui (rediseño visual) integrado en esta rama (SC-2026-004); lógica y tests de main intactos.
