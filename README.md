# Habla con tu Mecánico 🚗🔧

Plataforma web educativa gratuita, _mobile-first_ y en **español de México**, creada para que conductores principiantes entiendan lo que les dice su mecánico, hagan las preguntas correctas en el taller o la agencia y eviten cobros excesivos.

---

## Módulos incluidos (MVP v1)

1. **Curso piloto "Cómo hablar con tu mecánico" (`/curso`):**
   - 6 lecciones cortas editables en JSON (`src/content/lessons/`):
     1. _Partes básicas del carro_
     2. _Testigos (luces) del tablero_
     3. _Frenos: balatas, discos y rectificado_
     4. _Servicio y afinación: qué incluyen_
     5. _Cómo leer una cotización_
     6. _Tus derechos como cliente (PROFECO, garantía, pedir las piezas viejas)_
   - Cada lección incluye explicación sencilla, ejemplo real en México, glosario de términos locales, mini quiz interactivo de 3 preguntas y un botón para preguntarle al Tutor IA.
   - El avance se guarda automáticamente en `localStorage` sin obligar al usuario a registrarse.

2. **Tutor IA (`/tutor` y cajón dentro de cada lección):**
   - Chat general en lenguaje sencillo: contesta cualquier duda del carro con respuestas cortas, sin depender de las lecciones.
   - Incluye reglas estrictas de seguridad: inicia con `🛑 No manejes el carro` ante síntomas peligrosos, nunca da instrucciones de reparaciones riesgosas, no emite diagnósticos definitivos, no recomienda marcas comerciales ni talleres específicos y redirige con amabilidad consultas fuera de tema.

3. **Revisor de cotizaciones (`/revisor`):**
   - Analiza cotizaciones escritas o en fotografía (capacidad multimodal de Gemini) junto con marca, modelo y año del carro.
   - Si la foto es ilegible o faltan datos clave, pide lo que falta antes de opinar.
   - Entrega siempre el formato estructurado: 📋 **Tu cotización**, **¿Qué es?**, **Rango aproximado** en MXN (taller independiente vs. agencia, siempre con la advertencia `⚠️ Es solo una referencia: varía según ciudad, marca de la refacción y taller`), **Pregúntale a tu mecánico**, 🚩 **Señales de alerta** y **Semáforo** (`🟢` / `🟡` / `🔴`).

4. **Cómo funciona tu carro (`/carro`):**
   - Carro en 3D que se gira con el dedo, el mouse o el teclado. Muestra seis sistemas en movimiento: motor, enfriamiento, eléctrico, suspensión, frenos y caja.
   - Al tocar una pieza dice su nombre, qué hace y qué preguntarle al mecánico. No usa IA.
   - Si el navegador no puede con el 3D, muestra el video de la lección con los mismos textos.
   - Los enlaces viejos de `/simulador` llevan aquí.

---

## Stack técnico y arquitectura de seguridad

- **Frontend y Backend:** Next.js 15 (App Router) + TypeScript + Tailwind CSS + `lucide-react`.
- **Carro en 3D:** `three` y `@react-three/fiber`, que solo se descargan en `/carro`. Las piezas se arman con código en `src/components/carro/piezas/`; `scripts-carro/` revisa que no se atraviesen (`node scripts-carro/revisar-motor.ts`).
- **Gestor de paquetes y calidad:** `pnpm`, ESLint y Prettier.
- **IA (Proxy _server-side_):** Route Handlers en `src/app/api/{tutor,revisor}/route.ts` con `@google/genai` (`gemini-3.5-flash-lite`). **La API Key jamás se envía ni expone al navegador.**
- **Protección de costos:**
  - **Firebase App Check:** cliente en `src/lib/security/app-check-client.ts` (`X-Firebase-AppCheck`) y verificación _server-side_ con `jose` y las llaves públicas de Firebase (sin `firebase-admin`, que falla en Netlify) en `src/lib/security/app-check.ts`.
  - **Rate Limiting por IP + sesión:** ventana deslizante de 10 minutos (`src/lib/security/rate-limit.ts`).
  - **Restricción de imágenes:** compresión automática en el navegador (`<= 1600px`) y validación estricta en servidor (`<= 3 MB`, solo `JPG`, `PNG` o `WebP` en `src/lib/security/image-validator.ts`).
- **Preparado para cuentas futuras:** `src/lib/storage/progress.ts` abstrae la persistencia tras la interfaz `ProgressRepository` (incluyendo `userId` y `linkFutureAccount`) para conectar Firebase Auth + Firestore en una versión futura sin reescribir la interfaz.

---

## Requisitos previos

- **Node.js** 20 o superior (recomendado 22 LTS o 24)
- **pnpm** 9 o superior
- Una clave de API de **Google Gemini** ([Google AI Studio](https://aistudio.google.com/))
- _(Para despliegue)_ Una cuenta gratuita de **Netlify** y un proyecto de **Firebase** en plan gratis Spark (solo para App Check).

---

## Cómo correr el proyecto en local (Windows PowerShell)

1. Clona el repositorio, entra a la carpeta e instala dependencias:

   ```powershell
   git clone https://github.com/eduArdo-webc/habla-con-tu-mecanico.git
   cd habla-con-tu-mecanico
   pnpm install
   ```

2. Crea tu archivo local de variables de entorno (ignorado por Git):

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Abre `.env.local` y configura tu clave de Gemini en el bloque de servidor (nunca uses prefijo `NEXT_PUBLIC_` para secretos):

   ```env
   GEMINI_API_KEY=tu_api_key_aqui
   GEMINI_MODEL=gemini-3.5-flash-lite
   FIREBASE_APP_CHECK_ENFORCE=false
   ```

4. Inicia el servidor de desarrollo:
   ```powershell
   pnpm dev
   ```
   Abre `http://localhost:3000` en tu navegador.

### Comandos útiles de verificación y calidad

```powershell
pnpm typecheck      # Verifica tipos de TypeScript sin emitir archivos
pnpm lint           # Ejecuta ESLint (Next.js core-web-vitals + TypeScript)
pnpm format         # Formatea el código con Prettier
pnpm build          # Compila versión optimizada de producción
```

---

## Configurar Firebase App Check y la API de Gemini

### 1. Crear proyecto y registrar aplicación Web en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/), crea o selecciona tu proyecto y registra una **App Web**.
2. Copia los valores públicos de configuración de Firebase (`apiKey`, `authDomain`, `projectId`, `appId`) a las variables `NEXT_PUBLIC_FIREBASE_*` en `.env.local` (o como variables de entorno en Netlify).

### 2. Activar Firebase App Check (reCAPTCHA Enterprise)

1. En [Google Cloud → Fraud Defense](https://console.cloud.google.com/security/recaptcha), dentro del mismo proyecto de Firebase, crea una clave de tipo **Web** sin casilla de verificación y con tu dominio de Netlify. No agregues `localhost`; para pruebas locales usa el token de depuración (punto 4). No requiere facturación hasta 10,000 verificaciones al mes.
2. En **Firebase Console → App Check → Apps**, selecciona tu App Web, elige **reCAPTCHA Enterprise** (puede aparecer como **Fraud Defense**) y pega la clave del sitio. No hay _Secret Key_: reCAPTCHA Classic ya no admite registros nuevos.
3. Coloca esa misma clave en `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY` (la variable conserva su nombre original).
4. **Para depuración local con App Check activo:** pon `NEXT_PUBLIC_FIREBASE_APPCHECK_DEBUG=true` en `.env.local`, copia el _debug token_ impreso en la consola del navegador y regístralo en **Firebase Console → App Check → Apps → Manage debug tokens**.
5. En producción App Check siempre se exige: el servidor rechaza con `HTTP 401` cualquier solicitud sin token válido.

---

## Despliegue en Netlify (gratis)

El repositorio incluye [netlify.toml](./netlify.toml). Cada `git push` a `main` publica el sitio y gasta 15 de los 300 créditos mensuales del plan gratis.

1. En [Netlify](https://app.netlify.com/start), importa este repositorio desde GitHub (rama `main`).
2. Carga las variables de [.env.example](./.env.example) en **Project configuration → Environment variables**, con `FIREBASE_APP_CHECK_ENFORCE=true` y `CLIENT_IP_HEADER=x-nf-client-connection-ip`.
3. Marca `GEMINI_API_KEY` como **Contains secret values**. Nunca subas `.env.local` al repositorio.
4. Agrega tu dominio `.netlify.app` a la clave de reCAPTCHA Enterprise.
5. Si cambias una variable `NEXT_PUBLIC_*`, vuelve a desplegar: se incrusta al compilar.

### Alternativa: Firebase App Hosting (requiere plan Blaze, con tarjeta)

[firebase.json](./firebase.json) y [apphosting.yaml](./apphosting.yaml) siguen disponibles. Ahí usa `TRUSTED_PROXY_HOPS=2`, deja vacío `CLIENT_IP_HEADER` y guarda la clave con `npx firebase-tools apphosting:secrets:set GEMINI_API_KEY`.

---

## Cómo editar contenido educativo

- **Lecciones del curso:** edita cualquiera de los archivos JSON en `src/content/lessons/` y regístralo en `src/lib/course/lessons.ts`.
- **Piezas del carro en 3D:** edita los textos y las preguntas en `src/components/carro/contenido.ts`. Si una pieza no está explicada en las lecciones, anota la fuente junto a su texto.
