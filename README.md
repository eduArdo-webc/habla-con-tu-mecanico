# Habla con tu Mecánico 🚗🔧

Plataforma web educativa en español de México para principiantes que quieren entender su carro, hablar con seguridad en el taller y evitar cobros excesivos.

## Módulos incluidos (MVP v1)

1. **Curso piloto "Cómo hablar con tu mecánico":** 6 lecciones cortas con explicaciones sencillas, ejemplos reales, glosario y mini quiz de 3 preguntas.
2. **Tutor IA:** Chat educativo contextualizado en la lección activa.
3. **Revisor de cotizaciones:** Análisis por texto o fotografía con rangos de referencia en MXN, preguntas sugeridas, señales de alerta y semáforo.
4. **Visita al taller simulada:** Práctica conversacional con escenarios honestos e inflados y retroalimentación detallada.

## Requisitos

- Node.js 20+ (recomendado 22 o 24)
- `pnpm` 9+
- Una API Key de Google Gemini (guardada localmente en `.env.local`, nunca en el código)

## Instalación rápida en local

1. Copia `.env.example` a `.env.local` y agrega tu `GEMINI_API_KEY`.
2. Instala dependencias:
   ```powershell
   pnpm install
   ```
3. Inicia el servidor de desarrollo:
   ```powershell
   pnpm dev
   ```
4. Abre `http://localhost:3000` en tu navegador.
