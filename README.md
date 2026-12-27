# Little Explorers 🦊

App para que niños de 3 a 8 años aprendan inglés jugando con **Pip, el zorrito**.
Todo en inglés, con audio, voz, imágenes y animaciones. Se usa en celulares Android.

## Tecnología

| Parte        | Herramienta                                        |
| ------------ | -------------------------------------------------- |
| App          | React 19 + TypeScript + Vite                       |
| Animaciones  | Motion (`motion/react`), ilustraciones SVG propias |
| Android      | Capacitor (`android/`)                             |
| Backend      | Supabase: Postgres + Auth + Row Level Security     |
| Sin conexión | IndexedDB con Dexie (`src/lib/localdb.ts`)         |
| Calidad      | Vitest + Testing Library, pgTAP, oxlint, Prettier  |

## Estructura

```
src/
  app/          pantallas y rutas
  components/   Mascot (Pip), BigButton, …
  content/      mundos, lecciones y palabras (la única fuente de verdad del contenido)
  audio/        voz de la app (MP3 pregrabados, con la voz del sistema como respaldo)
  lib/          cliente de Supabase, tipos de la BD y base de datos local
  styles/       tokens del sistema de diseño
scripts/        generador de supabase/seed.sql a partir de src/content
supabase/
  migrations/   esquema, RLS y funciones
  tests/        pruebas de seguridad multitenant (pgTAP)
android/        proyecto nativo de Android
```

## Modelo de datos (multitenant)

- Un **adulto** crea la cuenta y una **familia** (el _tenant_) con `create_family()`, que además registra el consentimiento parental.
- Cada familia tiene hasta 10 **perfiles de niños**. Los niños no tienen cuenta: eligen su avatar en "Who's playing?". Pueden tener una contraseña de dibujos opcional.
- El progreso (`lesson_progress`, `word_mastery`, `rewards`, `play_sessions`) pertenece a cada niño. RLS garantiza que una familia nunca vea los datos de otra.
- Del niño solo se guarda apodo, avatar y año de nacimiento. `delete_family()` borra todo.

## Flujo de la app

| Ruta                                                  | Quién      | Qué hace                                                                                                                                      |
| ----------------------------------------------------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------- |
| `/`                                                   | niño       | Inicio con Pip y botón ▶                                                                                                                      |
| `/who`                                                | niño       | "Who's playing?": cada niño toca su avatar                                                                                                    |
| `/who/:id`                                            | niño       | Contraseña de dibujos (si la tiene)                                                                                                           |
| `/play`                                               | niño       | Mapa de aventura: mundos, lecciones y estrellas                                                                                               |
| `/play/lesson/:id`                                    | niño       | Lección: presentación, Listen & Tap, globos, memoria, Say it!, arrastrar, contar, Who says…?, Simon Says, pintar, canciones y armar oraciones |
| `/play/review`                                        | niño       | "Practice!": repaso de las palabras que tocan (repetición espaciada)                                                                          |
| `/play/stickers`                                      | niño       | Álbum de stickers: uno por lección aprobada                                                                                                   |
| `/play/pip`                                           | niño       | Ropero de Pip: accesorios que se desbloquean con estrellas                                                                                    |
| `/parents/login`                                      | adulto     | Iniciar sesión, crear cuenta o recuperar contraseña                                                                                           |
| `/parents/setup`                                      | adulto     | Crear la familia y aceptar la política de privacidad                                                                                          |
| `/parents`                                            | adulto     | Zona de padres (con candado para adultos): perfiles, cuenta, borrar datos                                                                     |
| `/parents/children/:id/report`                        | adulto     | Reporte del niño: tiempo de juego de 7 días, mundos y palabras aprendidas                                                                     |
| `/privacy`                                            | todos      | Política de privacidad (borrador)                                                                                                             |
| `/design`, `/design/game/:kind`, `/design/icon/:kind` | desarrollo | Galería de dibujos, vista previa de cada juego e ícono de Android (solo en `npm run dev`)                                                     |

## Requisitos

- Node.js 22 o superior
- Docker Desktop (para correr Supabase localmente)
- Android Studio (para compilar e instalar en el celular)

## Primeros pasos

```bash
npm install
cp .env.example .env.local        # y pega la PUBLISHABLE_KEY que muestra db:start
npm run db:start                  # levanta Supabase en Docker
npm run dev                       # abre http://localhost:5173
```

Para probar en el celular en la misma red Wi-Fi, abre la dirección "Network" que muestra `npm run dev`.
Para probar el micrófono ("Say it!") desde el navegador del celular usa `npm run dev:phone`: sirve por HTTPS (Chrome solo permite el micrófono en páginas seguras). La primera vez Chrome avisa que el certificado no es de confianza: toca "Configuración avanzada" → "Continuar".

## Comandos

| Comando                   | Qué hace                                                                |
| ------------------------- | ----------------------------------------------------------------------- |
| `npm run dev`             | Servidor de desarrollo (`/design` muestra el sistema de diseño)         |
| `npm run check`           | Typecheck + lint + formato + pruebas + validación del contenido         |
| `npm test`                | Pruebas unitarias                                                       |
| `npm run test:int`        | Pruebas de integración contra el Supabase local                         |
| `npm run db:test`         | Pruebas de seguridad de la base de datos                                |
| `npm run db:reset`        | Recrea la BD local (migraciones + seed)                                 |
| `npm run db:seed`         | Regenera `supabase/seed.sql` desde `src/content`                        |
| `npm run db:types`        | Regenera `src/lib/database.types.ts`                                    |
| `npm run android:sync`    | Compila y copia la app al proyecto Android                              |
| `npm run android:open`    | Abre el proyecto en Android Studio                                      |
| `npm run android:icons`   | Regenera el ícono y la pantalla de bienvenida desde `assets/`           |
| `npm run android:release` | Revisa que todo esté listo para Play y prepara la versión de producción |
| `npm run legal:pages`     | Regenera las páginas públicas de `docs/` desde `src/content/legal.ts`   |

## Agregar contenido

1. Edita o crea un mundo en `src/content/worlds/` y regístralo en `src/content/index.ts`.
2. `npm run db:seed` y `npm run db:reset`.
3. `npm run check`: valida, por ejemplo, que no haya más de 4 palabras nuevas por lección y que ninguna palabra se use antes de enseñarse.

## Recompensas y repaso

- **Estrellas:** cada lección da de 1 a 5, según las rondas que salieron a la primera (`src/engine/scoring.ts`). Para abrir la siguiente hacen falta **4 o más** (`PASS_STARS`); con 3 o menos se repite la misma lección. Cuenta la mejor marca.
- **Stickers:** uno por lección aprobada (el del jefe es el trofeo del mundo). Se calculan desde el progreso, así que son iguales en cualquier teléfono.
- **Ropa de Pip:** se desbloquea al juntar estrellas (`src/rewards/rewards.ts`). Lo que lleva puesto se guarda en el teléfono.
- **Repaso:** cada palabra tiene una caja de Leitner. Cuando hay 2 o más palabras vencidas aparece el botón **Practice!** en el mapa; el repaso solo actualiza el dominio de las palabras.

## Tiempo de juego

- En el perfil del niño el adulto elige un **límite diario** (10 a 60 minutos, o sin límite).
- El tiempo se cuenta en el teléfono, solo con la app a la vista. Si se acaba en medio de una lección, el niño la termina; al volver al mapa aparece "Time to rest".
- Desde esa pantalla un adulto puede dar **10 minutos más** (resolviendo una multiplicación).
- Las sesiones de juego se suben al servidor para el reporte de los padres. Sin internet, el reporte muestra solo lo jugado en ese teléfono.

## Audios grabados (voz natural)

Mientras no haya archivos, la app usa la voz del teléfono (en inglés). Para usar una voz grabada, agrega MP3 y recompila; se detectan solos:

| Qué              | Dónde                                                                                                  |
| ---------------- | ------------------------------------------------------------------------------------------------------ |
| Palabra          | `src/assets/audio/<mundo>/<palabra>.mp3` (p. ej. `colors/red.mp3`)                                     |
| Frase de Pip     | `src/assets/audio/phrases/<frase>.mp3` (p. ej. `where-is.mp3`, `great-job.mp3`, `can-you-say.mp3`)     |
| Sonido de animal | `src/assets/audio/animals/<animal>-sound.mp3` (p. ej. `animals/cow-sound.mp3`, un "Moo!")              |
| Orden de Simon   | `src/assets/audio/<mundo>/<palabra>-command.mp3` (p. ej. `body/nose-command.mp3`, "Touch your nose!")  |
| Canción completa | `src/assets/audio/songs/<canción>.mp3` (p. ej. `songs/my-family.mp3`); si existe, reemplaza la melodía |
| Verso de canción | `src/assets/audio/songs/<canción>-<n>.mp3` (p. ej. `songs/yummy-1.mp3`)                                |

La clave de una frase es su texto en minúsculas con guiones (ver `src/games/speech.ts`), por ejemplo `paint-the-fish.mp3` o `simon-says.mp3`. Las canciones están en `src/content/songs.ts`.

## Publicación en Google Play

Paso a paso en [PUBLICACION.md](PUBLICACION.md): textos legales, Supabase en la nube, llave de firma, paquete para Play y respuestas para la Play Console.

- Los textos legales viven en `src/content/legal.ts`: la app los muestra en `/privacy` y `npm run legal:pages` genera las páginas públicas de `docs/` (no las edites a mano).
- En Android, los enlaces de los correos vuelven a la app con `com.littleexplorers.app://auth/callback` (flujo PKCE).
- Borrar un perfil borra todo su progreso; borrar la cuenta borra al adulto, sus familias y todo lo guardado en el teléfono.

## Cambios en la base de datos

Nunca edites una migración ya aplicada. Crea una nueva con `npx supabase migration new <nombre>`, agrega pruebas en `supabase/tests/` y ejecuta `npm run db:test`.

Para aplicar migraciones nuevas sin perder los datos locales usa `npx supabase migration up` (en cambio, `npm run db:reset` borra todo).
#   i n g l e s - b e b e 
 
 
