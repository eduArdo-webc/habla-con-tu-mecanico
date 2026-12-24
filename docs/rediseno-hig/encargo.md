# Encargo: rediseño visual con base en las Apple HIG

Web "Habla con tu Mecánico" (Next.js 15, React 19, TypeScript, Tailwind CSS 3, `lucide-react`).
**Solo cambia cómo se ve, no cómo funciona.**

Público: personas en México que no saben de mecánica y quieren entender su carro sin que les
cobren de más. Muchas la abren en el celular, dentro del taller.

## Estado actual

- Rama `rediseno-hig`, creada desde `rediseno` (que no se toca, para comparar).
- Inicio, menú y pie: estilo de rótulo de taller, con colores como variables en
  `src/app/globals.css` y nombres en `tailwind.config.ts`.
- Curso, lección, tutor, revisor y simulador: aún con el estilo azul y gris original
  (`slate-*`, `blue-*` escritos directo en cada componente).

## Cómo aplicar las HIG a esta web

- Principios: jerarquía clara, contenido primero, consistencia, respuesta visible a cada acción,
  accesibilidad y movimiento con propósito. Debe sentirse igual de cuidada que una app de Apple,
  sin parecer una copia de apple.com ni de iOS.
- Zonas táctiles de al menos 44 × 44 px. El texto debe seguir funcionando al ampliarlo al 200 %.
- Prohibido usar archivos de las letras San Francisco o SF Symbols (licencia). Letras gratuitas con
  `next/font` o las del sistema; íconos de `lucide-react`.
- Transparencia o desenfoque solo en menús o capas flotantes, con contraste AA y alternativa sólida.
- Solo modo claro.

## Lo que no se debe romper

- No tocar `src/app/api/`, `src/lib/`, `src/content/`, `next.config.ts` ni `netlify.toml`.
- **No leer, mostrar ni subir `.env.local`** ni otro `.env` con valores.
- Todo gratis. Imágenes y letras dentro del proyecto: la CSP bloquea lo externo y no se abre.
- Sin librerías nuevas. Animaciones con CSS y Tailwind.
- El código detecta `🟢 🟡 🔴` y `🛑 No manejes el carro` en las respuestas de la IA: puede cambiar la
  presentación, no la detección.
- El semáforo conserva verde, amarillo y rojo, siempre con texto además del color. El color principal
  no debe confundirse con ellos.
- Siguen visibles los avisos de emergencia, seguridad del pie, privacidad y tapar datos personales
  antes de subir una foto.
- Se conservan los textos en español de México. Un cambio de título se propone, no se hace.
- Tailwind solo lee clases completas escritas en `src/app` y `src/components`.

## Requisitos de calidad

- Desde 360 px de ancho, sin desplazamiento horizontal.
- Contraste AA: 4.5:1 en texto normal; 3:1 en texto grande y en bordes de controles.
- Foco visible con teclado. Animaciones discretas y desactivadas con `prefers-reduced-motion`.
- Imágenes ligeras.
- Netlify muestra un botón "Powered by Netlify" abajo a la derecha: no debe tapar el menú inferior
  del celular ni el botón de enviar del chat.

## Comprobaciones antes de publicar

1. `pnpm lint`, `pnpm build` y `pnpm typecheck`, en ese orden y no a la vez.
2. Revisar en 360, 768 y 1280 px: inicio, curso, una lección, tutor, revisor, simulador y un escenario.
3. Probar los estados: chat con mensajes, cargando, error, alerta de emergencia, los tres colores del
   semáforo, quiz contestado bien y mal, y progreso con avance.
4. Una consulta real en tutor, revisor y simulador (límite: 20 de chat y 8 del revisor cada 10 min).
5. Sin errores en la consola del navegador.
