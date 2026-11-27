# KuyayPet: del prototipo al piloto con la ONG

> **Borrador de propuesta.** No es una implementación ni un compromiso. Todas las cifras de horas son estimaciones; los precios están citados con enlace y fecha de consulta (26-nov-2026) y se detallan en `precios.json`. Donde no se pudo verificar un precio, se dice "no verificado".

## 1. De prototipo sin servidor a piloto real

Hoy KuyayPet es una aplicación que corre entera en el navegador (React + Vite + TypeScript, PWA, estado en `localStorage`) y se publica como archivos estáticos en Hostinger compartido, que puede alojar el frontend pero no ejecutar procesos propios. Para que la ONG la use con adoptantes reales hace falta un backend.

| Capacidad | Existe hoy (prototipo) | Propuesta (piloto) |
|---|---|---|
| Cuentas y autenticación | Cuentas demo; contraseña en texto plano en `localStorage`; "Continuar con Google" simulado | Autenticación real con contraseñas con hash, verificación de correo, recuperación de clave y sesiones con tokens |
| Base de datos | Listas en un store Zustand persistido en el navegador; semilla sintética | PostgreSQL relacional con las tablas de la sección 3 y seguridad por filas |
| Fotos | WebP estáticos dentro del build | Almacenamiento de objetos con subida controlada, tamaño máximo y revisión |
| Chat entre personas | Respuestas simuladas de responsables sintéticos | Mensajería en tiempo real entre usuarios reales |
| Notificaciones | Avisos dentro de la app; correo y push simulados | Correo transaccional y notificaciones push (Web Push en la PWA) |
| Moderación | Interfaz de reportes y de aprobación de mascotas por el administrador (HU-26 y flujo de aprobación) | La misma interfaz, pero con datos reales, roles verificados en servidor y registro de auditoría |
| Respaldos | No aplica (los datos viven en cada navegador) | Respaldos automáticos y una prueba periódica de restauración |
| Datos entre dispositivos | No: lo que se publica solo lo ve el mismo navegador | Datos compartidos entre todos los usuarios |

Dato importante de diseño: según `docs/arquitectura.md` del prototipo, las pantallas solo hablan con la capa `src/services/*`. Por eso la migración consiste sobre todo en reescribir esos servicios como clientes del nuevo backend; las pantallas deberían cambiar poco.

## 2. Arquitectura propuesta

El diagrama muestra la variante de partida (Opción 0, ver sección 6). Las otras dos opciones sustituyen el bloque "Backend gestionado" por una API propia en un VPS o en la nube.

```mermaid
flowchart LR
  subgraph Cliente["Navegador / PWA (Existe hoy)"]
    UI["Pantallas React"]
    SVC["Servicios src/services/*<br/>(se reescriben)"]
    SW["Service worker"]
    UI --> SVC
  end

  Host["Hostinger compartido<br/>(Existe hoy)<br/>sirve dist/ estático"]
  Host -->|"HTML, JS, CSS"| Cliente

  subgraph BaaS["Backend gestionado (Propuesta)"]
    Auth["Autenticación"]
    API["API REST sobre PostgreSQL<br/>con seguridad por filas (RLS)"]
    DB[("PostgreSQL<br/>tablas de la sección 3")]
    Store["Almacenamiento de fotos"]
    RT["Realtime<br/>(chat)"]
    Edge["Funciones de borde<br/>(correo, push, moderación)"]
    Auth --> DB
    API --> DB
    Edge --> DB
    Store --- DB
    RT --- DB
  end

  SVC -->|"HTTPS + JWT"| Auth
  SVC -->|"HTTPS + JWT"| API
  SVC -->|"subida / descarga"| Store
  SVC <-->|"WebSocket"| RT
  Edge --> Mail["Servicio de correo<br/>transaccional"]
  Edge --> Push["Web Push"]
  DB -.->|"pg_dump nocturno"| Bak[("Copia externa cifrada<br/>(Backblaze B2)")]
  Admin["Administrador de la ONG"] --> UI
```

## 3. Modelo relacional derivado de los tipos actuales

Se parte de `src/types/index.ts` y de `docs/modelo-datos.md`. Cambios respecto al prototipo, todos intencionales:

- `User` se divide en `profiles` (datos públicos y de contacto, enlazada con la cuenta de autenticación) y `adopter_profiles` (el cuestionario, hoy incrustado). La contraseña desaparece de las tablas: la guarda el servicio de autenticación.
- `Interaction` e `Interest` se fusionan en `interests` (tipo like, dislike o superlike, más estado de respuesta del responsable), porque ambas son la acción de un adoptante sobre una mascota.
- `ownerId` se elimina de `interests`, `matches` y `adoptions`: se obtiene de `pets.owner_id`. Es la decisión de normalización que `modelo-datos.md` dejaba abierta.
- Las listas (`photos`, `memberIds`) pasan a tablas propias; `personality` queda como arreglo de texto.
- `Report.targetId` polimórfico se resuelve con `target_type` más tres columnas anulables con clave foránea y una restricción que exige exactamente una.

```mermaid
erDiagram
  profiles ||--o| adopter_profiles : "cuestionario"
  profiles ||--o{ pets : "publica"
  pets ||--o{ pet_photos : "tiene"
  profiles ||--o{ interests : "expresa"
  pets ||--o{ interests : "recibe"
  interests ||--o| matches : "aceptado genera"
  pets ||--o{ threads : "tema de"
  threads ||--o{ thread_members : "incluye"
  profiles ||--o{ thread_members : "participa"
  threads ||--o{ messages : "contiene"
  profiles ||--o{ messages : "envía"
  profiles ||--o{ adoptions : "solicita"
  pets ||--o{ adoptions : "objeto de"
  profiles ||--o{ notifications : "recibe"
  profiles ||--o{ reports : "reporta"
  profiles ||--o{ favorites : "guarda"
  pets ||--o{ favorites : "es guardada"
  profiles ||--o{ audit_log : "actor"

  profiles {
    uuid id PK
    text role
    text name
    text phone
    text district
    text kind
    bool active
    timestamptz created_at
    timestamptz consent_at
    timestamptz deleted_at
  }
  adopter_profiles {
    uuid user_id PK
    text housing
    text hours_alone
    float lat
    float lng
    jsonb prefs
  }
  pets {
    uuid id PK
    uuid owner_id FK
    text name
    text status
    text approval
    text rejection_reason
    text[] personality
  }
  pet_photos {
    uuid id PK
    uuid pet_id FK
    text storage_path
    int position
  }
  interests {
    uuid id PK
    uuid adopter_id FK
    uuid pet_id FK
    text kind
    text status
    int score
    timestamptz answered_at
  }
  matches {
    uuid id PK
    uuid interest_id FK
    bool seen
  }
  threads {
    uuid id PK
    uuid pet_id FK
    text kind
    timestamptz closed_at
  }
  thread_members {
    uuid thread_id FK
    uuid user_id FK
    timestamptz last_read_at
  }
  messages {
    uuid id PK
    uuid thread_id FK
    uuid sender_id FK
    text body
    bool system
    timestamptz created_at
  }
  adoptions {
    uuid id PK
    uuid adopter_id FK
    uuid pet_id FK
    date visit_date
    time visit_time
    text place
    text status
  }
  notifications {
    uuid id PK
    uuid user_id FK
    text kind
    text title
    bool read
    uuid actor_id FK
    uuid pet_id FK
  }
  reports {
    uuid id PK
    uuid reporter_id FK
    text target_type
    uuid target_pet_id FK
    uuid target_user_id FK
    uuid target_message_id FK
    text status
    text resolution
  }
  favorites {
    uuid adopter_id FK
    uuid pet_id FK
  }
  audit_log {
    bigint id PK
    uuid actor_id FK
    text action
    text entity
    uuid entity_id
    jsonb detail
    timestamptz at
  }
```

| Tabla | Clave primaria | Claves foráneas |
|---|---|---|
| `profiles` | `id` | `id` referencia a la cuenta de autenticación |
| `adopter_profiles` | `user_id` | `user_id` a `profiles` |
| `pets` | `id` | `owner_id` a `profiles` |
| `pet_photos` | `id` | `pet_id` a `pets` |
| `interests` | `id` (único por `adopter_id` + `pet_id`) | `adopter_id`, `pet_id` |
| `matches` | `id` | `interest_id` (único) a `interests` |
| `threads` | `id` | `pet_id` a `pets` |
| `thread_members` | (`thread_id`, `user_id`) | ambas |
| `messages` | `id` | `thread_id`, `sender_id` |
| `adoptions` (visitas) | `id` | `adopter_id`, `pet_id` |
| `notifications` | `id` | `user_id`, `actor_id`, `pet_id` |
| `reports` | `id` | `reporter_id` y un único objetivo entre `target_pet_id`, `target_user_id`, `target_message_id` |
| `favorites` | (`adopter_id`, `pet_id`) | ambas |
| `audit_log` | `id` | `actor_id` |

## 4. Seguridad y datos personales (Ley 29733)

**Norma vigente.** La Ley 29733, Ley de Protección de Datos Personales, tiene un reglamento nuevo: el Decreto Supremo 016-2024-JUS, publicado el 30-nov-2024, que **derogó el D.S. 003-2013-JUS** y entró en vigencia a los 120 días calendario (las fuentes consultadas dan el 31 de marzo de 2025; una indica el 29 o 30, así que la fecha exacta debe confirmarse en el texto oficial). Fuentes consultadas el 26-nov-2026:

- Texto del decreto en el sitio del Congreso: https://www.congreso.gob.pe/Docs/DGP/DIDP/files/ds_016-2024-jus.pdf (el enlace devolvió error al intentar leerlo; no pude verificar su contenido directamente).
- Nota de El Peruano sobre la vigencia: https://www.elperuano.pe/noticia/266995-minjusdh-el-lunes-31-regira-nuevo-reglamento-de-ley
- Norma en el portal de la ANPD: https://www.gob.pe/institucion/anpd/normas-legales/6554453-16-2024-jus (no accesible desde mi herramienta).

No encontré en las fuentes consultadas ninguna modificación posterior, pero tampoco pude confirmar su ausencia. **Todo lo que sigue es una guía técnica, no asesoría legal: consultar con un abogado** antes de lanzar, en especial sobre los artículos exactos, la edad para consentir de menores y si la ONG debe designar un Oficial de Datos Personales.

| Tema | Qué implica para KuyayPet (a validar con un abogado) |
|---|---|
| Consentimiento | Pantalla de registro con casilla no premarcada, texto claro sobre qué datos se recogen y para qué, enlace a la política de privacidad. Se guarda la fecha en `profiles.consent_at`. Consentimiento aparte para correos promocionales. |
| Finalidad | Solo se usan los datos para el proceso de adopción (coincidencias, contacto, visitas). Nada de publicidad ni cesión a terceros sin nuevo consentimiento. |
| Minimización | No pedir DNI, fecha de nacimiento ni dirección exacta; basta el distrito. El cuestionario de vivienda se limita a lo que usa el motor de compatibilidad. |
| Registro del banco de datos | Según El Peruano, la inscripción en el Registro Nacional de Protección de Datos Personales (RNPD) de la ANPD es gratuita y en línea desde el 31-mar-2025: https://www.elperuano.pe/noticia/272457-tienes-datos-personales-de-clientes-o-usuarios-registralos-gratis-y-en-linea-en-el-rnpd-como-exige-la-ley (no leí el artículo completo; solo el resumen de búsqueda). Titular del banco de datos: la ONG. |
| Derechos ARCO | Acceso, rectificación, cancelación y oposición. Diseño: pantalla "Mi cuenta" con descargar mis datos y eliminar mi cuenta; correo de contacto de la ONG; plazos según el reglamento. El reglamento nuevo reconoce portabilidad como parte del acceso. |
| Conservación | Definir plazos (propuesta a validar): cuentas inactivas, mensajes y reportes con límite de tiempo; borrado lógico (`deleted_at`) y borrado físico programado. |
| Incidentes | El reglamento nuevo exige notificar a la ANPD en 48 horas ciertos incidentes de gran magnitud o con datos sensibles (según El Peruano). Preparar un procedimiento escrito. |
| Seguridad por filas (RLS) | Cada tabla con políticas: un usuario solo lee sus intereses, notificaciones y chats donde es miembro; el responsable solo ve intereses de sus mascotas; solo el administrador aprueba mascotas y resuelve reportes. El rol nunca se confía al cliente. |
| Fotos de personas | Fotos de mascotas sí; avatares de personas son opcionales. No publicar fotos de adoptantes ni de menores; si una foto de mascota incluye personas, pedir autorización. No hacer reconocimiento facial. |
| Otras medidas | Contraseñas con hash gestionadas por el proveedor, HTTPS, claves de servicio solo en servidor, registro de auditoría de acciones de moderación, acceso de administradores con segundo factor. |

## 5. Plan por fases

Todas las horas son **estimaciones** de horas-persona para un desarrollador con experiencia en el stack; no hay medición real.

| Fase | Contenido | Horas-persona (estimado) |
|---|---|---|
| 0. Decisiones y marco legal | Elegir opción, consulta legal, política de privacidad, términos | 16 a 24 |
| 1. Base de datos y autenticación | Migraciones SQL del modelo, RLS, cuentas reales, roles | 32 a 48 |
| 2. Migrar servicios | Reescribir `src/services/*` contra el backend; ajustar pruebas Vitest y Playwright | 40 a 56 |
| 3. Fotos | Subida, redimensión a WebP, límites, revisión de moderación | 12 a 20 |
| 4. Chat en tiempo real | Hilos, miembros, mensajes, lectura, reconexión | 20 a 32 |
| 5. Notificaciones | Correo transaccional; Web Push como segunda etapa | 16 a 32 |
| 6. Moderación y auditoría | Reportes reales, aprobación de mascotas, auditoría | 16 a 24 |
| 7. Seguridad, respaldos y pruebas | Revisión de políticas RLS, prueba de restauración, carga ligera | 24 a 32 |
| 8. Piloto y acompañamiento | Capacitación de la ONG, soporte, ajustes | 16 a 24 |
| **Total** | | **192 a 292 (estimado)** |

## 6. Tres opciones de infraestructura para un piloto de unos cientos de usuarios

Precios consultados el 26-nov-2026 en las páginas oficiales de cada proveedor; no incluyen impuestos. No convierto a soles porque no cito un tipo de cambio.

### Opción 0: frontend actual + backend como servicio (costo cero o casi)

El frontend queda en Hostinger (ya pagado). El backend es Supabase (PostgreSQL, autenticación, almacenamiento y realtime incluidos).

| Dato | Supabase Free | Supabase Pro | Firebase Spark |
|---|---|---|---|
| Precio | USD 0 | desde USD 25/mes | USD 0 |
| Base de datos | 500 MB | 8 GB | Firestore 1 GiB (NoSQL) |
| Archivos | 1 GB | 100 GB | **No disponible**: Cloud Storage exige el plan Blaze |
| Egress | 5 GB | 250 GB | 10 GiB/mes (Firestore; no consta en `precios.json`, no verificado) |
| Usuarios activos | 50 000 MAU | 100 000 MAU | 50 000 MAU |
| Realtime | 200 conexiones, 2 M mensajes/mes | 500 conexiones (los 5 M mensajes/mes no constan en `precios.json`, no verificado) | Propio de Firestore |
| Pausa por inactividad | **Sí, tras 7 días** | No | No aplica |
| Backups | **No incluidos** | Diarios, 7 días | No consta en `precios.json` (no verificado) |

Fuentes: https://supabase.com/pricing y https://firebase.google.com/pricing (26-nov-2026).

- **Qué incluye:** todo lo de la sección 2 con el menor trabajo de desarrollo. Supabase es PostgreSQL, así que el modelo de la sección 3 se usa tal cual. Firebase obliga a rediseñar a documentos y, para fotos o funciones, a pasar a Blaze con tarjeta; por eso lo descarto como primera opción para este modelo relacional.
- **Límites:** en Free, la pausa a los 7 días sin actividad y la ausencia de backups. Para un piloto con la ONG real recomiendo Pro (USD 25/mes) o, si se quiere costo cero, Free con un respaldo nocturno propio (`pg_dump` programado hacia Backblaze B2, cuyos primeros 10 GB son gratis: https://www.backblaze.com/cloud-storage/pricing) y una consulta periódica que evite la pausa. Hay dependencia de un proveedor externo, aunque la base es PostgreSQL estándar y se puede exportar.
- **Despliegue de una versión nueva:** se sube el nuevo `dist/` a Hostinger y se aplican migraciones SQL versionadas con la CLI del proveedor.
- **Reversión:** se conserva el `dist/` anterior comprimido y se vuelve a subir. Para la base, migraciones inversas escritas de antemano o restauración de un respaldo.
- **Costo mensual:** **USD 0** (Free, con las salvedades) o **USD 25** (Pro). Estado: verificado en página oficial.

### Opción 1: un VPS con Docker y respaldos automáticos

Un servidor con Docker Compose: PostgreSQL, API propia (por ejemplo Node), proxy inverso con HTTPS (Caddy o Nginx), y almacenamiento de fotos en disco o en objetos. Hay que construir y mantener lo que en la Opción 0 viene hecho (autenticación, realtime, subida de archivos).

| Proveedor y plan | Recursos | Precio |
|---|---|---|
| Hostinger VPS KVM 1 | 1 vCPU, 4 GB, 50 GB NVMe | USD 6.49/mes promocional (24 meses por adelantado, USD 155.76); renueva a USD 11.99 |
| Hostinger VPS KVM 2 | 2 vCPU, 8 GB, 100 GB NVMe | USD 8.79/mes promocional (24 meses por adelantado, USD 210.96); renueva a USD 14.99 |
| Hetzner Cloud CPX12 | 1 vCPU, 2 GB, 40 GB | EUR 9.99/mes sin IVA (Helsinki) |
| Hetzner Cloud CPX22 | 2 vCPU, 4 GB, 80 GB | EUR 16.99/mes sin IVA (Helsinki) |
| DigitalOcean Droplet | 1 vCPU, 2 GiB, 50 GiB | USD 12/mes; backups semanales +20 % (USD 2.40) |

Fuentes: https://www.hostinger.com/vps-hosting, https://www.hetzner.com/cloud/regular-performance, https://www.digitalocean.com/pricing/droplets. En la página de Hetzner ya no aparece el plan CX22; figuran los planes CPX. Sus centros de datos están en Europa, EE. UU. y Singapur, lejos de Perú, con más latencia; en Hostinger no verifiqué la ubicación de los servidores.

- **Qué incluye:** control total y costo fijo predecible. La carga de unos cientos de usuarios cabe en un servidor pequeño.
- **Límites:** hay que parchear el sistema, vigilar el disco y atender caídas. Un solo servidor es un punto único de falla. El pago de Hostinger es por 24 meses por adelantado.
- **Respaldos:** (1) copia del proveedor: Hostinger indica backups semanales gratuitos (no verificado cuánto se conserva ni si cubren datos en vivo de Postgres); DigitalOcean y Hetzner los ofrecen de pago; (2) `pg_dump` nocturno cifrado hacia almacenamiento de objetos externo, USD 0 si es menor a 10 GB en Backblaze B2. La copia lógica es la que importa; la instantánea del servidor sirve para reconstruirlo rápido.
- **Despliegue:** imágenes Docker con etiqueta de versión; en el servidor se descarga la nueva etiqueta, se levanta y se comprueba un endpoint de salud antes de que el proxy le envíe tráfico. Despliegue automatizado desde GitHub Actions por SSH.
- **Reversión:** volver a la etiqueta anterior (segundos). Las migraciones de base de datos se escriben compatibles hacia atrás para poder revertir el código sin revertir los datos.
- **Costo mensual:** aproximadamente **USD 9 a 15** (Hostinger KVM 2, promocional o renovación) o USD 12 a 15 (DigitalOcean con backups); respaldos externos USD 0 en volumen pequeño. Estado: verificado en páginas oficiales (para Hostinger, sin costo de snapshots adicionales: no verificado). Además, correo transaccional aparte (no cotizado aquí).

### Opción 2: nube gestionada (AWS)

Base de datos gestionada (RDS PostgreSQL), API en contenedores (ECS Fargate) detrás de un balanceador (ALB), con despliegue blue/green mediante ECS y CodeDeploy.

Estimación mensual (región us-east-1, uso bajo, 1 tarea pequeña; cálculo propio con 730 horas/mes):

| Componente | Cálculo | USD/mes | Estado |
|---|---|---|---|
| RDS PostgreSQL db.t4g.micro, una zona | USD 0.016/h | 11.68 | Tarifa verificada (API de precios de AWS) |
| RDS Multi-AZ (opcional) | USD 0.032/h | 23.36 | Tarifa verificada |
| RDS almacenamiento y backups, 20 GB | aproximado | ~3 | **No verificado** |
| Fargate, 0.25 vCPU y 0.5 GB ARM | tarifas por hora derivadas | ~7.21 | Estimación (tablas no cargaron) |
| ALB, cargo fijo | USD 0.0225/h | 16.43 | Verificado |
| ALB, LCU | USD 0.008 por LCU-hora | ~5.84 | Estimación (depende del tráfico) |
| 3 direcciones IPv4 públicas | USD 0.005/h cada una | 10.95 | Tarifa verificada, cantidad supuesta |
| **Total (una zona)** | | **~55** | Estimación |
| **Total (RDS Multi-AZ)** | | **~67** | Estimación |

Fuentes: https://aws.amazon.com/rds/postgresql/pricing/, https://aws.amazon.com/fargate/pricing/, https://aws.amazon.com/elasticloadbalancing/pricing/, https://aws.amazon.com/vpc/pricing/. En la región de São Paulo, RDS t4g.micro cuesta USD 0.034/h (unos USD 24.82/mes, más del doble). Esto excluye correo, dominio, transferencia de datos y fotos en S3.

- **Qué incluye:** respaldos automáticos de RDS con restauración a un punto en el tiempo, escalado, despliegues blue/green, alta disponibilidad opcional.
- **Límites:** complejidad operativa alta para quien no conoce AWS, facturación por uso con riesgo de sorpresas, y un costo base de unos USD 55 aunque casi no haya usuarios.
- **Despliegue:** CodeDeploy levanta la versión nueva (verde) junto a la actual (azul), prueba, y cambia el tráfico.
- **Reversión:** devolver el tráfico al entorno azul, que sigue vivo durante una ventana configurable.
- **Costo mensual:** **~USD 55 a 67 (estimación)**.

## 7. Blue/green en lenguaje sencillo

Imaginemos una cocina de restaurante con una gemela idéntica. Mientras la cocina azul atiende a los clientes, el equipo prepara y prueba el menú nuevo en la cocina verde, sin que nadie lo note. Cuando todo funciona, se abre la puerta de la cocina verde y se cierra la azul. Si el menú nuevo falla, se vuelve a la azul en segundos, porque sigue intacta y encendida.

En software son dos copias completas de la aplicación y un interruptor que decide cuál recibe a los usuarios. Ventaja: cero tiempo de caída y reversión inmediata. Costo: pagar el doble de infraestructura durante el cambio y diseñar las migraciones de base de datos para que ambas versiones convivan.

**¿Vale la pena en este piloto? No: es sobredimensionado.** Con unos cientos de usuarios, una ONG como cliente y un equipo pequeño, una ventana de mantenimiento de unos minutos fuera de horas pico es aceptable. Lo que sí conviene tomar de la idea: conservar la versión anterior para revertir en minutos (etiquetas Docker o el `dist/` previo) y escribir migraciones compatibles hacia atrás. Eso da el 80 % del beneficio con el 0 % del costo extra.

## 8. Recomendación

1. **Empezar con la Opción 0 usando Supabase.** Es la única que cabe en un presupuesto casi nulo, reutiliza el modelo relacional ya derivado y evita construir autenticación, realtime y almacenamiento desde cero (las fases 1 a 4 del plan se acortan). Firebase queda descartado porque obliga a un modelo NoSQL y a pasar a Blaze para fotos.
2. **Para el piloto real con la ONG, pasar a Pro (USD 25/mes) o mantener Free solo con respaldo nocturno propio y vigilancia de la pausa de 7 días.** Sin respaldos ni disponibilidad continua, no se debería guardar datos de personas reales.
3. **Ruta de salida a la Opción 1:** como la base es PostgreSQL estándar y los servicios del frontend están aislados, si el piloto crece, si la ONG exige que los datos estén en un servidor propio, o si el costo de Pro deja de convenir, se migra con `pg_dump` a un VPS (USD 9 a 15). Conviene decidirlo con un criterio explícito: usuarios activos, tamaño de la base y requisitos legales.
4. **La Opción 2 no se justifica para este piloto**: cuesta unos USD 55 a 67 al mes (estimación): 2 a 3 veces el plan Pro de Supabase y entre 4 y 7 veces un VPS, y exige conocimientos de operación que el equipo no necesita todavía.
5. **Antes de cualquier lanzamiento:** consulta con un abogado sobre la Ley 29733 y su reglamento vigente, inscripción del banco de datos, política de privacidad y prueba de restauración de respaldos.

*Precios consultados el 26-nov-2026; pueden cambiar. Ver `precios.json` para cada cifra, su fuente y su estado de verificación.*
