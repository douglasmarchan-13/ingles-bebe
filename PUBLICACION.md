# Publicar Little Explorers en Google Play

Guía paso a paso. Lo que ya está hecho en el código aparece marcado con ✅; lo que te toca a ti, con ☐.

## 0. Antes de empezar

| Qué                                                                          | Estado |
| ---------------------------------------------------------------------------- | ------ |
| Ícono, pantalla de bienvenida e imágenes de la ficha (`assets/`)             | ✅     |
| Enlaces de los correos que abren la app (confirmar cuenta, nueva contraseña) | ✅     |
| Borrar un perfil o toda la cuenta desde la zona de padres                    | ✅     |
| Páginas públicas de privacidad y de borrado de cuenta (`docs/`)              | ✅     |
| Firma para Play configurada (falta crear la llave)                           | ✅     |
| Revisión legal de la política de privacidad                                  | ☐      |
| Correo de contacto y responsable en `src/content/legal.ts`                   | ☐      |
| Proyecto de Supabase en la nube                                              | ☐      |
| Android Studio instalado                                                     | ☐      |
| Cuenta de desarrollador de Google Play (25 USD, pago único)                  | ☐      |

`npm run android:release` revisa la mayoría de estos puntos y no deja empaquetar la app si falta alguno.

> **Identificador de la app:** `com.littleexplorers.app`. Después de la primera subida a Play no se puede cambiar. Si quieres otro, cámbialo ahora en `capacitor.config.ts`, `android/app/build.gradle` (namespace y applicationId), el `AndroidManifest.xml` (esquema de los enlaces) y `APP_SCHEME` en `src/data/authRedirect.ts`.
>
> **Nombre:** antes de publicar, busca en Play si ya existe otra app llamada "Little Explorers".

## 1. Textos legales

1. Completa en `src/content/legal.ts`:
   - `LEGAL_CONTACT_EMAIL`: un correo público para privacidad. Conviene uno exclusivo de la app.
   - `LEGAL_OWNER`: quién publica la app (tu nombre o empresa) y el país.
2. Haz que un profesional revise la política. Al ser una app para niños aplican leyes como COPPA (EE. UU.) o el RGPD (Europa), según dónde la publiques.
3. Cuando esté aprobada, cambia `PRIVACY_POLICY_VERSION` de `v1-draft` a `v1` y actualiza `LEGAL_LAST_UPDATED`.
4. Ejecuta `npm run legal:pages` para regenerar `docs/privacy.html` y `docs/delete-account.html`.

## 2. Publicar las páginas legales

Google Play pide dos URL públicas: la política de privacidad y una página para pedir el borrado de la cuenta.

Con GitHub Pages (gratis):

1. En GitHub: **Settings → Pages → Build and deployment → Deploy from a branch**, rama `main` y carpeta `/docs`.
2. Quedan en `https://<tu-usuario>.github.io/<repositorio>/privacy.html` y `.../delete-account.html`.

GitHub Pages en un repositorio privado requiere un plan de pago. Otra opción gratis es arrastrar la carpeta `docs/` a [Netlify Drop](https://app.netlify.com/drop).

## 3. Supabase en la nube

1. Crea un proyecto en [supabase.com](https://supabase.com). Elige la región más cercana a tus usuarios y guarda la contraseña de la base de datos.
2. Sube el esquema y el contenido:
   ```
   npx supabase login
   npx supabase link --project-ref <ref-del-proyecto>
   npx supabase db push --include-seed --dry-run   # revisa lo que va a aplicar
   npx supabase db push --include-seed
   ```
   Cada vez que agregues contenido o una migración: `npm run db:seed` y luego `npx supabase db push --include-seed`.
3. En el panel, en **Authentication → URL Configuration**:
   - **Site URL:** la URL de tus páginas públicas (por ejemplo, la de GitHub Pages).
   - **Redirect URLs:** agrega `com.littleexplorers.app://auth/callback**`.
4. En **Authentication → Sign In / Providers → Email:**
   - Activa **Confirm email**.
   - Longitud mínima de contraseña: 8.
5. **Correo:** el correo incluido en Supabase solo envía unos pocos mensajes por hora y es para pruebas. Configura un SMTP propio en **Authentication → Emails → SMTP Settings**; Resend o Brevo tienen planes gratis. Revisa que las plantillas de los correos estén en inglés.
6. Crea `.env.production.local` a partir de `.env.production.example`, con la **Project URL** y la **publishable key** (en **Project Settings → API**).

## 4. Probar en tu Android

1. Instala [Android Studio](https://developer.android.com/studio). Al abrirlo por primera vez descarga el SDK.
2. En el teléfono, activa **Opciones de desarrollador → Depuración USB** y conéctalo al PC.
3. Ejecuta `npm run android:sync`, luego `npm run android:open`, y en Android Studio pulsa ▶.

Qué revisar en el teléfono, porque en el PC no se puede probar:

- [ ] El micrófono en "Say it!": pide el permiso y entiende las palabras.
- [ ] La voz en inglés. Si suena con acento, en Android ve a **Ajustes → Sistema → Idioma → Texto a voz** e instala el inglés.
- [ ] Arrastrar con el dedo (juego de las canastas).
- [ ] El enlace del correo para recuperar la contraseña: debe abrir la app y pedir la clave nueva.
- [ ] Jugar sin internet y comprobar que al volver la conexión se sube el progreso.
- [ ] El ícono y la pantalla de bienvenida.

> En el teléfono, la app de desarrollo usa el Supabase de tu PC solo si cambias `VITE_SUPABASE_URL` por la IP de tu PC en la red (por ejemplo `http://192.168.1.20:54321`). Lo más simple es probar ya contra el proyecto de la nube.

## 5. Crear la llave de firma (una sola vez)

Con la llave se firman todas las versiones que subas. Guárdala con copia de seguridad, por ejemplo en un gestor de contraseñas y en una memoria USB, y **nunca la subas a Git** (ya está en `.gitignore`).

```
"C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" -genkeypair -v -keystore android\little-explorers-upload.jks -alias upload -keyalg RSA -keysize 2048 -validity 10000
```

Luego copia `android/keystore.properties.example` como `android/keystore.properties` y escribe las contraseñas.

Al subir la primera versión, acepta **Play App Signing**: Google guarda la llave final y la tuya queda como "llave de subida". Si la pierdes, se puede reemplazar a través del soporte de Play.

## 6. Generar el paquete para Play

```
npm run android:release
cd android
gradlew.bat bundleRelease
```

El archivo queda en `android/app/build/outputs/bundle/release/app-release.aab`. También puedes generarlo desde Android Studio, en **Build → Generate Signed App Bundle**.

En cada versión nueva, sube `versionCode` en 1 en `android/app/build.gradle`, y también `versionName` (por ejemplo 1.0.1).

## 7. Google Play Console

1. Crea la cuenta de desarrollador en [play.google.com/console](https://play.google.com/console).
   > Las **cuentas personales nuevas** deben hacer una **prueba cerrada con al menos 12 personas durante 14 días** antes de poder publicar en producción. Empieza a reunir familias que quieran probarla.
2. **Crear app:** nombre `Little Explorers`, idioma predeterminado inglés (Estados Unidos), tipo App, gratis.
3. **Contenido de la app** (Policy → App content). Ver las respuestas sugeridas en la sección 8.
4. **Ficha de Play Store:** textos en la sección 9. Imágenes en `assets/`:
   - Ícono 512×512: `assets/play-store-icon-512.png`
   - Imagen destacada 1024×500: `assets/play-store-feature-1024x500.png`
   - Capturas de teléfono 1080×1920: `assets/store-screenshots/`
5. **Pruebas:** sube el `.aab` a **Pruebas internas** (para ti, al instante), luego a **Prueba cerrada** con las 12 personas y, al terminar, pide el acceso a **Producción**.

## 8. Respuestas sugeridas para "Contenido de la app"

Revísalas tú: eres responsable de lo que declares.

| Sección                                                   | Respuesta                                                                                                                                                                                                                                         |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Política de privacidad                                    | URL de `privacy.html`                                                                                                                                                                                                                             |
| Acceso a la app                                           | La zona de padres necesita iniciar sesión. Crea una cuenta de prueba en producción con una familia y un niño, y da el correo y la contraseña a los revisores.                                                                                     |
| Anuncios                                                  | No contiene anuncios                                                                                                                                                                                                                              |
| Clasificación de contenido                                | Categoría: Referencia, noticias o educación. Sin violencia, sin contenido sexual, sin lenguaje ofensivo, sin drogas, sin apuestas. Los usuarios **no** interactúan entre sí y no se comparte la ubicación. Resultado esperado: PEGI 3 / Everyone. |
| Público objetivo                                          | Hasta 5 años y de 6 a 8 años. Con esto aplica la **Política de Familias**, que la app ya cumple: sin anuncios, sin SDK de terceros, sin ubicación y con política de privacidad.                                                                   |
| ¿Atrae a niños sin querer?                                | No aplica: la app es para niños.                                                                                                                                                                                                                  |
| Apps gubernamentales, financieras, de salud o de noticias | No                                                                                                                                                                                                                                                |
| Seguridad de los datos                                    | Ver abajo                                                                                                                                                                                                                                         |

**Seguridad de los datos (Data safety):**

- ¿Recopila o comparte datos? **Sí recopila, no comparte.**
- ¿Cifrado en tránsito? **Sí** (HTTPS).
- ¿Los usuarios pueden pedir el borrado? **Sí**: desde la app, y en la URL de `delete-account.html`.
- Datos recopilados (todos son **obligatorios** para que la app funcione, se usan solo para la **funcionalidad de la app** y **no se comparten**):

  | Tipo de dato en Play                           | Qué es en la app                                             |
  | ---------------------------------------------- | ------------------------------------------------------------ |
  | Información personal → Correo electrónico      | Cuenta del adulto                                            |
  | Información personal → Nombre                  | Apodo del niño                                               |
  | Información personal → Otra información        | Año de nacimiento (opcional)                                 |
  | Actividad en la app → Interacciones con la app | Lecciones, estrellas, palabras practicadas y tiempo de juego |

- **Audio:** la app no graba ni envía audio. El reconocimiento de voz lo hace el servicio del teléfono (Google). Por eso la respuesta habitual es no declarar "Grabaciones de voz o sonido" como dato recopilado por la app, y explicarlo en la política, como ya hace. Confírmalo con quien revise la parte legal.

## 9. Textos de la ficha (en inglés)

**Nombre (máx. 30):** `Little Explorers: Kids English`

**Descripción breve (máx. 80):**

```
Learn English with Pip the fox: colors, numbers, animals and more. No ads.
```

**Descripción completa:**

```
Little Explorers helps children aged 3 to 8 learn their first English words through short, playful games, guided by Pip, a friendly fox.

11 WORLDS TO EXPLORE
Hello, Colors, Numbers, Animals, Shapes, Family, Food, My Body, Actions, Pronouns and Sentences: from the first words to simple sentences.

LEARN BY PLAYING
• Listen and tap the right picture
• Say the word out loud with the microphone
• Pop balloons, match memory cards and count apples
• Paint pictures, play Simon Says and sing along with songs
• Build simple sentences

MADE FOR LITTLE ONES
• Everything is spoken aloud, so there is no need to read
• Big buttons and simple, calm screens
• Mistakes are gentle: Pip helps until the child gets it right
• Words that are harder come back in "Practice!" until they stick
• Stars, stickers and outfits for Pip celebrate every step

FOR PARENTS
• One family account, with a profile for each child
• Progress report: words learned, worlds finished and play time
• Daily play time limit
• Optional picture password for each child
• Works without internet

SAFE BY DESIGN
No ads. No in-app purchases. No tracking. Children never create an account or type personal information. You can delete a profile or your whole account at any time.
```

**Categoría:** Educación. **Etiquetas:** aprendizaje de idiomas, niños.
