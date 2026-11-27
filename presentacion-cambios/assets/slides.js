/* Contenido de las diapositivas de SC-2026-003. Datos puros: el render vive en app.js. */
(function () {
  var I = 'assets/img/', V = 'assets/video/';
  var R = {
    cierre:   { x: 60.2, y: 2.6, w: 7.4, h: 3.3, pill: true },
    cabecera: { x: 1.0, y: 0.6, w: 98.0, h: 7.3, dashed: true },
    input:    { x: 2.4, y: 92.2, w: 95.2, h: 6.9, pill: true },
    dialogo:  { x: 5.4, y: 35.0, w: 89.2, h: 30.0 },
    banner:   { x: 0.8, y: 85.3, w: 98.4, h: 6.5 },
    mensajes: { x: 2.4, y: 9.6, w: 95.2, h: 29.2 }
  };

  window.SC003_SLIDES = [
    {
      type: 'title',
      title: 'Gestión de cambios en KuyayPet',
      sub: 'SC-2026-003 · Finalizar conversación',
      hints: [['← →', 'Navegar'], ['F', 'Pantalla completa'], ['N', 'Notas']],
      notes: 'Buenas. Hoy cuento un cambio real en KuyayPet, una PWA de adopción de mascotas: la solicitud SC-2026-003, «Finalizar conversación». Veremos cómo se pidió, se hizo, se verificó y en qué estado quedó. Avanzo con las flechas; F alterna la pantalla completa de la app y N muestra estas notas.'
    },
    {
      type: 'timeline', id: 'flujo',
      title: 'Qué es la gestión de cambios',
      sub: 'El flujo del PRO-GC-001, de la solicitud al cierre',
      n: 9, lh: 7.4,
      items: [
        { t: 'Registrar solicitud', m: 'Solicitante · FOR-GC-001' },
        { t: 'Revisar completitud', m: 'Gestor' },
        { t: 'Evaluar impacto', m: 'Analista · FOR-GC-002' },
        { t: 'Decidir', m: 'Comité · FOR-GC-003 · Aprobado, Rechazado o Devuelto' },
        { t: 'Comunicar', m: '' },
        { t: 'Planificar e implementar', m: 'FOR-GC-004 · A' },
        { t: 'Actualizar documentos', m: 'FOR-GC-004 · B' },
        { t: 'Verificar', m: 'FOR-GC-004 · C' },
        { t: 'Cerrar con evidencia', m: 'FOR-GC-004 · D, E' }
      ],
      callout: {
        t: 'Ningún cambio de alcance, cronograma, costos o calidad entra al Sprint Backlog sin una SC aprobada.',
        d: 'Un defecto que no cambia los criterios de aceptación queda fuera del proceso.'
      },
      notes: 'Un cambio no es cualquier edición: si toca alcance, cronograma, costos o calidad, pasa por el procedimiento PRO-GC-001. Son nueve pasos, desde registrar la solicitud hasta cerrar con evidencia, y el Comité decide en el cuarto. La regla central: sin una SC aprobada, nada de eso entra al Sprint Backlog. Un defecto que no cambia criterios de aceptación queda fuera del proceso.'
    },
    {
      type: 'facts', id: 'solicitud',
      title: 'La solicitud SC-2026-003',
      sub: 'HU-08 · Comunicarse con el responsable',
      rows: [
        { k: 'Historia', v: 'HU-08 «Comunicarse con el responsable»' },
        { k: 'Criterio c9', v: 'Contemplaba consultar el historial tras finalizar el chat, pero no había forma de finalizarlo.' },
        { k: 'Se pidió', v: '«Finalizar conversación» con confirmación, conservar los mensajes y deshabilitar el envío.' },
        { k: 'Tipo', chips: ['Alcance', 'Calidad'], step: 3 },
        { k: 'Solicitante', v: 'IchiSieben', step: 4 },
        { k: 'Evidencia', v: 'PR #70 e issue #8', step: 4 }
      ],
      links: [
        { t: 'PR #70', href: 'https://github.com/ClxNode/KuyayPet/pull/70' },
        { t: 'Issue #8', href: 'https://github.com/ClxNode/KuyayPet/issues/8' }
      ],
      notes: 'La SC-2026-003 nace de la historia HU-08, comunicarse con el responsable. El criterio c9 decía que se podía consultar el historial al terminar el chat, pero no existía forma de terminarlo. Por eso se pidió finalizar con confirmación, conservar los mensajes y bloquear el envío. Se clasificó como Alcance y Calidad; la evidencia es el PR #70 y el issue #8.'
    },
    {
      type: 'ui', id: 'antes',
      title: 'Antes',
      sub: 'Build del commit 0e3e33f, el padre del merge',
      points: [
        { t: 'El chat no ofrece ninguna forma de cerrarlo.', s: 0 },
        { t: 'El campo de envío está siempre habilitado.', s: 1 },
        { t: 'Así se ve en uso.', s: 2 }
      ],
      states: [
        { img: I + 'antes-1-chat-sin-opcion-de-cerrar.webp', alt: 'Chat con Otto sin opción de cerrar la conversación', rings: [R.cabecera] },
        { img: I + 'antes-2-envio-siempre-habilitado.webp', alt: 'Chat con el campo de envío habilitado', rings: [R.input] },
        { img: I + 'antes-1-chat-sin-opcion-de-cerrar.webp', alt: 'Clip del chat antes del cambio', clip: V + 'antes.mp4', poster: V + 'poster-antes.jpg', rings: [] }
      ],
      notes: 'Este es el build del commit 0e3e33f, el padre del merge. Fíjense en la cabecera: solo hay volver, el nombre y Coordinar; no existe forma de cerrar la conversación. Además, el campo de envío siempre está habilitado. El clip muestra el mismo comportamiento en uso.'
    },
    {
      type: 'ui', id: 'despues',
      title: 'Después, paso a paso',
      sub: 'Cuatro momentos del flujo nuevo',
      points: [
        { t: 'Aparece el botón ⊗ «Finalizar conversación», a la izquierda de Coordinar.' },
        { t: 'Pide confirmación: «¿Finalizar la conversación?»' },
        { t: 'El chat queda finalizado: historial intacto, aviso en pantalla y envío deshabilitado.' },
        { t: 'El historial se reabre desde Chats.' }
      ],
      states: [
        { img: I + 'despues-1-chat-con-boton-finalizar.webp', alt: 'Chat con el botón Finalizar conversación en la cabecera', clip: V + 'despues-1-boton.mp4', poster: V + 'poster-despues-1-boton.jpg', rings: [R.cierre] },
        { img: I + 'despues-2-dialogo-confirmacion.webp', alt: 'Diálogo ¿Finalizar la conversación?', clip: V + 'despues-2-confirmacion.mp4', poster: V + 'poster-despues-2-confirmacion.jpg', rings: [R.dialogo] },
        { img: I + 'despues-3-chat-finalizado-envio-deshabilitado.webp', alt: 'Chat finalizado con aviso y envío deshabilitado', clip: V + 'despues-3-finalizado.mp4', poster: V + 'poster-despues-3-finalizado.jpg', rings: [R.banner, R.input] },
        { img: I + 'despues-4-historial-reabierto.webp', alt: 'Historial reabierto desde Chats', clip: V + 'despues-4-historial.mp4', poster: V + 'poster-despues-4-historial.jpg', rings: [R.mensajes] }
      ],
      notes: 'Ahora el después, en cuatro pasos. Primero aparece el ícono de cierre junto a Coordinar. Al tocarlo pide confirmación: «¿Finalizar la conversación?». Al confirmar queda el historial con un aviso y el envío deshabilitado; el ícono y Coordinar desaparecen. Desde Chats se puede reabrir y consultar el historial, que era justo lo que pedía el criterio c9.'
    },
    {
      type: 'compare', id: 'comparacion',
      title: 'Misma pantalla, antes y después',
      sub: 'Arrastra el control para comparar',
      labels: ['Antes', 'Después'],
      before: { src: I + 'antes-1-chat-sin-opcion-de-cerrar.webp', alt: 'Chat antes del cambio' },
      after: { src: I + 'despues-3-chat-finalizado-envio-deshabilitado.webp', alt: 'Chat después del cambio' },
      points: [
        { t: 'Antes: no hay cómo cerrar el chat y el envío sigue abierto.', pos: 94, fy: 14 },
        { t: 'Mitad y mitad: la misma conversación, dos versiones.', pos: 50, fy: 50 },
        { t: 'Después: chat finalizado, historial intacto y envío bloqueado.', pos: 6, fy: 90 }
      ],
      notes: 'Aquí ven la misma pantalla antes y después. Pueden arrastrar el control, o usar las flechas cuando está enfocado. A la izquierda queda el chat sin salida; a la derecha, el chat finalizado con su aviso y el envío bloqueado.'
    },
    {
      type: 'metrics', id: 'verificacion',
      title: 'Cómo se verificó',
      sub: 'Pruebas ejecutadas el 26 de noviembre de 2026',
      metrics: [
        { n: '45', of: '45', t: 'Vitest', d: '' },
        { n: '130', of: '130', t: 'Playwright, suite completa', d: '5,3 min · 1 worker · Chromium 390×844' },
        { n: '6', of: '6', t: 'Pruebas de HU-08', d: 'c2, c3, c5, c6, c8 y c9' }
      ],
      related: {
        t: 'Pruebas relacionadas',
        items: ['SEG-13 · privacidad del chat', 'SEG-08 · HTML como texto', 'HU-09 · chat grupal sin afectar']
      },
      criteria: {
        t: 'Criterios de verificación del FOR-GC-003',
        items: [
          ['ok', 'Cierre confirmado'], ['ok', 'Historial intacto'], ['ok', 'Envío bloqueado'],
          ['ok', 'Pruebas reproducibles'], ['ok', 'Documentación'], ['wait', 'Aprobación formal: pendiente de firma']
        ]
      },
      links: [
        { t: 'Expediente SC-2026-003', href: 'https://github.com/ClxNode/KuyayPet/tree/main/docs/gestion-cambios/SC-2026-003' },
        { t: 'Video de la demostración', href: 'https://drive.google.com/open?id=18Ntw9svQuHgiRIzolP-RiwCyiPZbBYA4' }
      ],
      notes: 'Verificamos por ejecución el 26 de noviembre. Vitest: 45 de 45. Playwright, la suite completa: 130 de 130, en 5,3 minutos con un worker en Chromium 390 por 844. Seis de esas pruebas son de la HU-08: c2, c3, c5, c6, c8 y c9. También se revisaron las relacionadas: privacidad del chat, HTML como texto y el chat grupal sin afectar. Los criterios del FOR-GC-003 se cumplen, salvo la aprobación formal, que espera firma.'
    },
    {
      type: 'timeline', id: 'trazabilidad',
      title: 'Trazabilidad',
      sub: 'Del issue a producción y a la verificación',
      n: 8, lh: 5.6,
      items: [
        { t: 'Issue #8', m: '16 oct' },
        { t: 'Commit e358a9b', m: '28 oct' },
        { t: 'PR #70 abierto', m: '12 nov · 16:17 UTC' },
        { t: 'Revisión aprobada', m: '16:54 · VALTOm07' },
        { t: 'Merge', m: '17:00 · 74f23ed' },
        { t: 'Issue cerrado', m: '20:11' },
        { t: 'Producción v1.0.0', m: '19 nov' },
        { t: 'Verificación y expediente', m: '26 nov · por ejecución' }
      ],
      callout: { t: 'La revisión de código no es la decisión del Comité.', d: 'Son controles distintos: uno revisa el código, el otro decide el cambio.', also: [3] },
      links: [
        { t: 'PR #70', href: 'https://github.com/ClxNode/KuyayPet/pull/70' },
        { t: 'Issue #8', href: 'https://github.com/ClxNode/KuyayPet/issues/8' },
        { t: 'PR #102', href: 'https://github.com/ClxNode/KuyayPet/pull/102' },
        { t: 'Expediente', href: 'https://github.com/ClxNode/KuyayPet/tree/main/docs/gestion-cambios/SC-2026-003' },
        { t: 'Video', href: 'https://drive.google.com/open?id=18Ntw9svQuHgiRIzolP-RiwCyiPZbBYA4' }
      ],
      notes: 'Trazabilidad de punta a punta: issue #8 el 16 de octubre, commit el 28, PR abierto el 12 de noviembre, revisión aprobada, merge a las 17:00 y el issue cerrado a las 20:11. A producción v1.0.0 el 19 de noviembre, y la verificación con expediente el 26. Ojo: la revisión de código no es la decisión del Comité; son controles distintos.'
    },
    {
      type: 'signatures', id: 'estado',
      title: 'Estado de la solicitud',
      status: ['Implementada y verificada', 'Pendiente de firmas del Comité'],
      rows: [
        { who: 'Joseph Lombardi', role: 'Gestor', docs: '<b>FOR-GC-001</b> D/E · <b>FOR-GC-003</b> voto y E · <b>FOR-GC-004</b> C/E' },
        { who: 'Dylan Quispe', role: 'Patrocinador', docs: '<b>FOR-GC-003</b> voto' },
        { who: 'Juan Huapalla', role: 'Docente asesor', docs: '<b>FOR-GC-003</b> voto' },
        { who: 'Analista de Impacto', role: 'por designar', docs: '<b>FOR-GC-002</b> E' },
        { who: 'IchiSieben', role: 'Solicitante', docs: '<b>FOR-GC-001</b> E · conformidad <b>FOR-GC-004</b>' }
      ],
      note: 'Defecto de datos relacionado: mensajes semilla con roles cruzados y respuesta automática genérica. Se corrigió sin SC, según PRO-GC-001 §1.2 (PR #102).',
      links: [{ t: 'PR #102', href: 'https://github.com/ClxNode/KuyayPet/pull/102' }],
      notes: 'Estado honesto: implementada y verificada, pero pendiente de las firmas del Comité. Repasamos quién firma qué: el Gestor, el Patrocinador, el Docente asesor, el Analista de Impacto por designar y el Solicitante. Aparte, un defecto de datos relacionado se corrigió sin SC porque el PRO-GC-001, sección 1.2, lo deja fuera del proceso; fue el PR #102.'
    }
  ];
})();
