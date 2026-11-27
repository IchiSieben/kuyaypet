# KuyayPet 🐾 — Adopta · Conecta · Transforma

Prototipo interactivo de una app tipo “Tinder/Bumble” para **adopción de mascotas en Lima**: swipe, motor de compatibilidad explicable, Match por interés mutuo, chat, coordinación de adopción y paneles de responsable y administrador.
Curso Ingeniería de Software — UPCH 2026-2.

- **Demo:** https://firebrick-cod-910257.hostingersite.com/ · espejo https://ichisieben.github.io/kuyaypet/
- **Versión en producción:** `v1.1.1` (27-nov-2026). Vista previa: [`/v2/`](https://firebrick-cod-910257.hostingersite.com/v2/). Presentación de gestión de cambios: [`/cambios/`](https://firebrick-cod-910257.hostingersite.com/cambios/) (fuente en `presentacion-cambios/`). Propuesta de piloto para una ONG: [`/piloto/`](https://firebrick-cod-910257.hostingersite.com/piloto/) (fuente en `piloto/`).
- **Cuentas demo** (contraseña `kuyay2026`): `adoptante@kuyaypet.pe`, `responsable@kuyaypet.pe`, `admin@kuyaypet.pe` — o los botones “Probar la demo como…”.
- En escritorio aparece el **modo presentador**: tour guiado, cambio de rol, “Match garantizado”, reiniciar demo, QR y la lista de 26 HU.

## Correr en local
```bash
npm install
npm run dev        # http://localhost:5173
npm test           # Vitest: motor de compatibilidad
npm run build && npm run test:e2e   # Playwright en viewport 390×844
```

Evidencias por HU (un video móvil y una captura por caso, fuera de la suite normal):
```bash
npx vite preview --port 4199 --strictPort    # en otra terminal
EVIDENCIAS_DIR=<carpeta de capturas> VIDEOS_DIR=<carpeta de videos> \
  BASE_URL=http://localhost:4199/ node scripts/record-hu.mjs 01 02 03
```

## Stack
Vite + React 18 + TypeScript strict · Tailwind · Framer Motion · Zustand (persist) · PWA · Vitest · Playwright. Ver `docs/decisiones.md`.

## Qué es real y qué es simulado
Real: registro/login con validaciones, cuestionario y motor de compatibilidad, Match, chat persistente, solicitudes y moderación (todo en el navegador, `localStorage`).
Simulado: la respuesta de los responsables (aceptar interés y contestar en el chat), “Continuar con Google” (selector simulado si no hay `VITE_GOOGLE_CLIENT_ID`; con client ID usa Google Identity Services **sin** verificar el token, porque no hay backend), correo y notificaciones push.

## Créditos
Equipo en `data/team.json` (pantalla “Equipo KuyayPet”). Fotos: Dog CEO, The Cat API y randomuser.me — detalle en `CREDITS.md`. Personas y albergues son ficticios.
