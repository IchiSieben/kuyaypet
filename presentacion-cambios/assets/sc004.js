/*
 * SC-2026-004 · datos de la diapositiva 9 y diapositivas extra.
 * Edita SOLO este archivo cuando haya datos reales.
 *
 * SC004: la diapositiva "siguiente solicitud" (se dibuja siempre como diapositiva 9).
 * SC004_SLIDES: diapositivas adicionales que se agregan DESPUÉS de la 9 si el arreglo no está vacío.
 *   Usan el mismo esquema que slides.js. Tipos útiles:
 *
 *   { type: 'ui', title, sub, points: [{ t, s? }], notes,
 *     states: [{ img, alt, clip?, poster?, rings: [{ x, y, w, h, pill?, dashed? }] }] }
 *       (x, y, w, h son porcentajes sobre la captura; un punto = un paso)
 *
 *   { type: 'compare', title, sub, labels: ['Antes','Después'],
 *     before: { src, alt }, after: { src, alt },
 *     points: [{ t, pos }], notes }          // pos = posición del control, 0-100
 *
 *   Ejemplo:
 *   { type: 'compare', title: 'Inicio', before: { src: 'assets/sc004/antes.webp', alt: '...' },
 *     after: { src: 'assets/sc004/despues.webp', alt: '...' },
 *     points: [{ t: 'Antes', pos: 94 }, { t: 'Después', pos: 6 }], notes: '...' }
 */
window.SC004 = {
  kicker: 'Siguiente solicitud · implementada',
  code: 'SC-2026-004',
  title: 'Mejora de experiencia de usuario',
  status: 'En producción (v1.1.1) · pendiente de decisión del Comité',
  line: 'Qué: integrar el rediseño v0.5 y corregir la auditoría UX. Por qué: 30 hallazgos (severidad 4 / 3 / 2 / 1 = 0 / 3 / 18 / 9), tres de ellos mayores.',
  notes: 'La siguiente solicitud es la SC-2026-004, mejora de experiencia de usuario. Se pidió integrar el rediseño visual v0.5 con la versión en producción y corregir los problemas de una auditoría con las diez heurísticas de Nielsen. La auditoría halló 30 problemas: ninguno catastrófico, tres de severidad 3, dieciocho de severidad 2 y nueve de severidad 1. Hoy está implementada y en producción como v1.1.0, pero el Comité todavía no decidió: lo vemos al final, con la desviación incluida.'
};

var I4 = 'assets/img/sc004/';
window.SC004_SLIDES = [
  {
    type: 'compare', id: 'ux01',
    title: 'UX-01 · Contraste del menú y del texto',
    sub: 'Severidad 3 · mismo Descubrir, 390×844',
    labels: ['Antes (v1.0.1)', 'Después (v1.1.0)'],
    before: { src: I4 + 'nav-antes.webp', alt: 'Descubrir antes: etiquetas del menú inferior claras y de 11 píxeles' },
    after: { src: I4 + 'nav-despues.webp', alt: 'Descubrir después: etiquetas del menú de 12 píxeles y más oscuras, con botón Deshacer' },
    points: [
      { t: 'Antes: texto secundario y menú inactivo con contraste de 2,61:1, bajo el mínimo AA de 4,5:1.', pos: 94, fy: 90 },
      { t: 'Mitad y mitad: la misma pantalla, la misma paleta.', pos: 50, fy: 90 },
      { t: 'Después: token nuevo cocoa-600 (7,4:1) y etiquetas de 12 px. La paleta no cambia.', pos: 6, fy: 90 }
    ],
    notes: 'Primer hallazgo de severidad 3: el texto secundario y las etiquetas del menú tenían un contraste de 2,61 a 1, cuando el mínimo AA es 4,5. Se agregó un token más oscuro, cocoa-600, con 7,4 a 1, y las etiquetas pasaron de 11 a 12 píxeles. La paleta no cambia. Una prueba automática calcula el contraste y el tamaño.'
  },
  {
    type: 'compare', id: 'ux02',
    title: 'UX-02 · Aceptar o rechazar un interés',
    sub: 'Severidad 3 · panel del responsable',
    labels: ['Antes (v1.0.1)', 'Después (v1.1.0)'],
    before: { src: I4 + 'owner-antes.webp', alt: 'Panel del responsable antes: aceptar y rechazar solo con iconos' },
    after: { src: I4 + 'owner-despues.webp', alt: 'Panel del responsable después: Rechazar y Aceptar y hacer Match con texto' },
    points: [
      { t: 'Antes: dos botones de solo icono, sin texto y sin aviso al rechazar.', pos: 94, fy: 35 },
      { t: 'Mitad y mitad: la misma tarjeta de interesado.', pos: 50, fy: 35 },
      { t: 'Después: «Rechazar» y «Aceptar y hacer Match» con texto, 48 px, y aviso «Deshacer» durante 5 s.', pos: 6, fy: 35 }
    ],
    notes: 'Segundo hallazgo de severidad 3: el responsable aceptaba o rechazaba un interesado con dos íconos, sin texto y sin aviso. Ahora los botones dicen Rechazar y Aceptar y hacer Match, miden 48 píxeles, y al rechazar aparece un aviso con Deshacer durante cinco segundos, sin diálogo extra.'
  },
  {
    type: 'compare', id: 'ux03',
    title: 'UX-03 · Deshacer en Descubrir',
    sub: 'Severidad 3 · aviso al descartar',
    labels: ['Antes (v1.0.1)', 'Después (v1.1.0)'],
    before: { src: I4 + 'undo-antes.webp', alt: 'Descubrir antes: avisos sin acción que tapan la cabecera' },
    after: { src: I4 + 'undo-despues.webp', alt: 'Descubrir después: avisos con botón Deshacer y botón secundario bajo la baraja' },
    points: [
      { t: 'Antes: un descarte o un «Me gusta» no se podía revertir; los avisos tapaban la cabecera.', pos: 94, fy: 15 },
      { t: 'Mitad y mitad: la misma baraja.', pos: 50, fy: 15 },
      { t: 'Después: «Deshacer» en el aviso y bajo la baraja. Si el responsable ya aceptó, avisa que ya no se puede.', pos: 6, fy: 15 }
    ],
    notes: 'Tercer hallazgo de severidad 3: no se podía deshacer un descarte ni un Me gusta. Ahora hay un botón Deshacer en el aviso y otro bajo la baraja. Revierte el descarte o el Me gusta sin Match; si el responsable ya aceptó, avisa que ya no se puede. La historia HU-06 no exigía que fuera irreversible, así que no cambia ningún criterio.'
  },
  {
    type: 'compare', id: 'escritorio',
    title: 'En escritorio',
    sub: 'Descubrir dentro del marco de teléfono (1440×900)',
    labels: ['Antes (v1.0.1)', 'Después (v1.1.0)'],
    before: { src: I4 + 'desk-antes.webp', alt: 'Descubrir en escritorio antes del cambio' },
    after: { src: I4 + 'desk-despues.webp', alt: 'Descubrir en escritorio después del cambio' },
    points: [
      { t: 'Antes: menú inferior claro y sin forma de deshacer.', pos: 94, fy: 50 },
      { t: 'Mitad y mitad: el mismo marco de teléfono en escritorio.', pos: 50, fy: 50 },
      { t: 'Después: «Deshacer» y mejor contraste. Observación: aquí «Perfil» sale recortada; se corrigió en v1.1.1.', pos: 6, fy: 50 }
    ],
    notes: 'Lo mismo en escritorio, donde la app vive dentro de un marco de teléfono. Se ve el botón Deshacer y el menú más legible. Una observación honesta: en este marco la etiqueta Perfil del menú inferior quedaba recortada en v1.1.0; se corrigió el mismo día en v1.1.1, con una prueba nueva, y se volvió a pasar la suite completa: 135 de 135. Las dos capturas muestran mascotas distintas porque el orden de la baraja varía.'
  },
  {
    type: 'metrics', id: 'verificacion',
    title: 'Cómo se verificó',
    sub: 'Pruebas del 27 de noviembre de 2026 · Playwright en tres contextos',
    metrics: [
      { n: '134', of: '134', t: 'Local', d: 'Vitest 51/51 · 130 previas + 4 nuevas' },
      { n: '134', of: '134', t: 'Vista previa /v2/', d: '2.ª corrida, 7,6 min · 1.ª: 133/134 (intermitente)' },
      { n: '135', of: '135', t: 'Producción v1.1.1', d: '7,9 min · 134 + prueba de la barra · v1.1.0: 134/134' }
    ],
    related: {
      t: 'Lighthouse 12 (antes → después)',
      items: [
        'Móvil: 90 (1 corrida) → mediana 95 (81 / 96 / 95)',
        'Escritorio: rendimiento 97 → 100',
        'Accesibilidad, buenas prácticas y SEO: 100 → 100'
      ]
    },
    criteria: {
      t: 'Criterios propuestos en el FOR-GC-003',
      items: [
        ['ok', 'Severidad 3 corregida; ningún criterio cambia'], ['ok', 'Suite al 100 %'],
        ['ok', 'Accesibilidad sin empeorar'], ['ok', 'Vista previa antes de la raíz'], ['ok', 'Documentación'],
        ['wait', 'Aprobación formal: pendiente de firma']
      ]
    },
    notes: 'Verificamos por ejecución el 27 de noviembre: Playwright dio 134 de 134 en tres contextos, local, vista previa y producción. En la vista previa, la primera corrida dio 133 de 134 por una falla intermitente en el registro, que pasó dos de dos al repetirla sola; la segunda corrida completa dio 134. Vitest: 51 de 51. En Lighthouse, accesibilidad, buenas prácticas y SEO se mantienen en 100; el rendimiento móvil pasó de 90, en una sola corrida, a una mediana de 95 en tres, con mucha variación, así que es indicativo. La aprobación formal sigue pendiente. Después, el mismo día, corregimos un recorte en la barra inferior como versión 1.1.1, con una prueba nueva: 135 de 135 en la vista previa y en producción.'
  },
  {
    type: 'timeline', id: 'despliegue',
    title: 'Despliegue en dos pasos y estado',
    sub: 'Primero la vista previa, después la raíz',
    n: 6, lh: 6,
    items: [
      { t: 'Vista previa v0.5', m: '16 oct · /next2/' },
      { t: 'Auditoría y registro', m: '26 nov · 30 hallazgos' },
      { t: 'Integración y correcciones', m: '26–27 nov · rama y pruebas' },
      { t: 'Paso 1 · vista previa /v2/', m: '27 nov · 134/134' },
      { t: 'Paso 2 · raíz v1.1.0 → v1.1.1', m: '27 nov · 134/134 → 135/135 · sha256' },
      { t: 'Decisión del Comité', m: 'Pendiente · firmas pendientes' }
    ],
    callout: {
      t: 'Desviación: se promovió a producción antes de la decisión del Comité (PRO-GC-001 §1.6).',
      d: 'Si el Comité aprueba, se cierra; si rechaza, se revierte a v1.0.1 (los assets antiguos siguen en el servidor).'
    },
    links: [{ t: 'PR #104 (abierto, sin integrar)', href: 'https://github.com/ClxNode/KuyayPet/pull/104' }],
    notes: 'El despliegue fue en dos pasos: primero la vista previa en barra v2, con la suite completa en verde, y después la raíz como versión 1.1.0, con 39 archivos verificados por hash y otra vez 134 de 134. Hay que decirlo claro: se promovió antes de la decisión del Comité, lo que es una desviación del procedimiento, sección 1.6. El Comité debe regularizarla: si aprueba, se cierra la solicitud; si rechaza, se revierte a la 1.0.1 con un comando y purga de la caché. El PR 104 en el repositorio del grupo sigue abierto y sin integrar. Estado: pendiente de decisión y de firmas. Esa versión recortaba la etiqueta Perfil de la barra inferior; la corregimos como 1.1.1 siguiendo los mismos dos pasos, y la suite dio 135 de 135 en ambos.'
  }
];
