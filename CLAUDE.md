# CLAUDE.md — Guía de contexto y despliegue para "Habla con tu Mecánico"

> **Actualización (dic 2026):** el despliegue es en **Netlify, plan gratis** (ver README). Solo se usan servicios gratuitos: no propongas el plan Blaze. Los pasos de App Hosting de abajo quedan solo como referencia.

Este documento deja todo preparado para continuar con la publicación a internet (GitHub + Firebase App Hosting) del MVP v1 de **Habla con tu Mecánico**.

## 1. Estado actual del repositorio

- **Estado de código y pruebas:** 100% construido y verificado en navegador (módulos: Inicio, Curso piloto de 6 lecciones, Tutor IA contextualizado, Revisor de cotizaciones multimodal texto/foto y Simulador de visita al taller con 5 escenarios).
- **Rama Git:** `main`, con historial limpio de commits atómicos en español.
- **Secretos locales:** Existe un `.env.local` local con `GEMINI_API_KEY` para desarrollo (ignorado por `.gitignore`). **NUNCA** leas, imprimas en consola ni subas `.env.local` a Git.
- **Entorno del usuario:** Windows 11 + PowerShell + `pnpm` (Node 24).

## 2. Reglas de trabajo del propietario

- Responde siempre en **español**.
- Nunca pidas contraseñas, API keys ni tokens en el chat.
- Usa `pnpm` (`pnpm install`, `pnpm dev`, `pnpm build`, `pnpm lint`, `pnpm typecheck`, `pnpm format`).
- Revisa `git status` antes de cualquier commit para confirmar que no entran `.env*` (salvo `.env.example`), credenciales ni artefactos pesados.
- Pide confirmación explícita al usuario antes de ejecutar `git push`.

## 3. Arquitectura clave que debes conocer antes de desplegar

- **Framework:** Next.js 15.5 (App Router) con TypeScript y Tailwind CSS.
- **Endpoints Server-Side (se ejecutan en Cloud Run bajo Firebase App Hosting):**
  - `POST /api/tutor` (`src/app/api/tutor/route.ts`)
  - `POST /api/revisor` (`src/app/api/revisor/route.ts`) — multimodal (texto + imagen Base64 `<= 3 MB`)
  - `POST /api/simulador` (`src/app/api/simulador/route.ts`)
- **Modelo Gemini activo:** `gemini-3.5-flash-lite` mediante `@google/genai` en `src/lib/ai/gemini.ts` (`gemini-2.5-flash` ya fue retirado para cuentas nuevas).
- **Seguridad y protección de costos:**
  - `src/lib/security/app-check-client.ts`: envía el header `X-Firebase-AppCheck` cuando las variables `NEXT_PUBLIC_FIREBASE_*` y `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY` están presentes.
  - `src/lib/security/app-check.ts`: verifica el token con `jose` y las llaves públicas de Firebase (sin `firebase-admin`, que falla en Netlify) cuando `FIREBASE_APP_CHECK_ENFORCE=true` (valor ya activo en `apphosting.yaml`).
  - **Importante:** Si se despliega con `FIREBASE_APP_CHECK_ENFORCE="true"` en `apphosting.yaml`, es **indispensable** rellenar antes los valores reales de `NEXT_PUBLIC_FIREBASE_*` y `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY` en `apphosting.yaml` (con `availability: [BUILD, RUNTIME]`), o bien poner temporalmente `FIREBASE_APP_CHECK_ENFORCE: "false"` durante la primera prueba de humo mientras se termina de registrar el dominio `.hosted.app` en la clave de reCAPTCHA Enterprise.

---

## 4. Plan paso a paso para hacer público el proyecto

Sigue este orden con el usuario en PowerShell:

### Paso 1 — Subir el repositorio a GitHub

1. Verifica si `gh` está instalado y autenticado:
   ```powershell
   gh auth status
   ```
2. Confirma con el usuario si desea que el repositorio de GitHub sea **privado** (recomendado aunque la web sea pública, para conectar con Firebase App Hosting) o **público**.
3. Verifica `git status` (confirmar que `.env.local` NO aparece) y crea/sube el repositorio tras confirmación del usuario:
   ```powershell
   gh repo create habla-con-tu-mecanico --private --source=. --remote=origin --push
   ```

### Paso 2 — Vincular proyecto de Firebase (Plan Blaze requerido por App Hosting)

1. Autentica o verifica sesión en Firebase CLI:
   ```powershell
   npx firebase-tools login
   npx firebase-tools projects:list
   ```
2. Vincula el directorio al proyecto Firebase elegido por el usuario:
   ```powershell
   npx firebase-tools use --add
   ```
3. Registra (o consulta) una Web App en el proyecto para obtener `apiKey`, `authDomain`, `projectId` y `appId`:
   ```powershell
   npx firebase-tools apps:list WEB
   npx firebase-tools apps:sdkconfig WEB
   ```

### Paso 3 — Guardar `GEMINI_API_KEY` en Google Cloud Secret Manager

Sin imprimir nunca la clave en pantalla, pide al usuario ejecutar en su terminal interactiva (o cárgala hacia Secret Manager desde Firebase CLI):

```powershell
npx firebase-tools apphosting:secrets:set GEMINI_API_KEY
```

_(Si el backend ya fue creado, otorgar permiso con: `npx firebase-tools apphosting:secrets:grantaccess GEMINI_API_KEY --backend habla-con-tu-mecanico`)._

### Paso 4 — Configurar Firebase App Check (reCAPTCHA Enterprise) y `apphosting.yaml`

1. En [Google Cloud → Fraud Defense](https://console.cloud.google.com/security/recaptcha), crear en el mismo proyecto una clave **Web** sin casilla de verificación, incluyendo el dominio de Firebase App Hosting (`*.hosted.app` o el dominio exacto asignado al backend) y el dominio personalizado si tendrá uno.
2. En **Firebase Console → App Check → Apps**, seleccionar la Web App, activar **reCAPTCHA Enterprise** (Fraud Defense) y pegar la clave del sitio.
3. Actualizar los marcadores `REEMPLAZAR_CON_*` en `apphosting.yaml` con los valores públicos reales (`NEXT_PUBLIC_FIREBASE_*` y `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY`), hacer commit y push a `main`.
   - _Tip de despliegue inicial:_ como el subdominio exacto `<backend>--<project>.us-central1.hosted.app` se conoce al crear el backend en el Paso 5, pueden hacer el primer deploy con `FIREBASE_APP_CHECK_ENFORCE: "false"`, agregar ese dominio exacto `.hosted.app` en la clave de reCAPTCHA Enterprise, rellenar `NEXT_PUBLIC_RECAPTCHA_V3_SITE_KEY` y cambiar `FIREBASE_APP_CHECK_ENFORCE` a `"true"` en el siguiente commit.

### Paso 5 — Crear el Backend en Firebase App Hosting

1. Ejecutar:
   ```powershell
   npx firebase-tools apphosting:backends:create --project <PROJECT_ID>
   ```
   O desde **Firebase Console → App Hosting → Create backend**:
   - Conectar el repositorio de GitHub recién subido.
   - Rama de producción: `main`.
   - Directorio raíz: `/`.
   - ID del backend: `habla-con-tu-mecanico` (coincide con `firebase.json`).
2. Asegurar acceso al secreto `GEMINI_API_KEY`:
   ```powershell
   npx firebase-tools apphosting:secrets:grantaccess GEMINI_API_KEY --backend habla-con-tu-mecanico
   ```

### Paso 6 — Verificación post-despliegue en la URL pública

Una vez termine el rollout en Firebase App Hosting:

1. Abrir la URL pública en escritorio y celular.
2. Probar una lección y su mini quiz en `/curso`.
3. Probar una consulta en `/tutor` y una revisión en `/revisor` confirmando HTTP `200` y que no existan errores de App Check ni de Secret Manager.
