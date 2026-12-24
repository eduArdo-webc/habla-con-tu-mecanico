# Plan de construcción del rediseño

## En corto

1. Son 11 tareas. Cambia cómo se ve la web; funciones y textos se quedan igual.
2. Primero van los colores y las letras, luego las piezas que se repiten y después menú, pie e inicio.
3. **Ahí nos detenemos:** lo ves en tu computadora y das el visto bueno antes de seguir.
4. En ese momento, curso, tutor, revisor y simulador tendrán todavía sus tarjetas azules. Es normal.
5. Después siguen curso, lección, tutor, revisor y simulador, de dos en dos para avanzar más rápido.
6. Los estados difíciles (emergencia, errores, semáforo) se prueban con respuestas simuladas, sin gastar IA.
7. Al final se revisa todo en celular, tableta y computadora, con cuatro consultas reales a la IA.
8. Cada tarea queda guardada por separado: si algo no gusta, se regresa solo esa parte.
9. Nada se publica sin tu permiso. Falta medir el sello de Netlify en una vista previa, y eso gasta créditos.
10. Hay 6 dudas chicas con mi recomendación, más tus 6 decisiones opcionales. Ninguna impide empezar.

## Tareas

| # | Tarea | Nivel | Depende de | A la vez con |
|---|---|---|---|---|
| 1 | Colores, letras y medidas base | Light | — | — |
| 2 | Piezas compartidas | Medium | 1 | 3 |
| 3 | Menú y pie | Medium | 1 | 2 |
| 4 | Inicio | Medium | 2 y 3 | — |
| — | **ALTO: visto bueno del dueño en local** | Orquestador | 4 | — |
| 5 | Curso | Medium | ALTO | 6 |
| 6 | Lección, glosario, tutor de la lección y quiz | Careful | ALTO | 5 |
| 7 | Tutor | Careful | 5 y 6 | 8 |
| 8 | Revisor | Careful | 5 y 6 | 7 |
| 9 | Lista del simulador | Medium | 7 y 8 | 10 |
| 10 | Escenario del simulador | Careful | 7 y 8 | 9 |
| 11 | Comprobación final en local | Careful | Todas | — |
| — | Vista previa y sello de Netlify, con permiso | Orquestador | 11 | — |

La 6 no va a la vez que la 7: la lección abre el chat del tutor (`ChatWindow.tsx`) y una edición a medias la rompería. Las tareas 5 a 10 no comparten archivos, así que su orden se puede mover respetando eso.

---

## Reglas para todas las tareas

Quien reciba una tarea no ha visto ninguna conversación. Entrégale esta sección, su tarea, las recetas y las dudas ya resueltas.

**Leer antes:** `docs/rediseno-hig/encargo.md`, las secciones de `propuesta.md` que cite la tarea (P 5.2 = sección 5.2) y `muestra.html` abierta en el navegador. Si muestra y propuesta difieren, manda la propuesta. Si algo no está en ninguna de las dos, no lo inventes: detente y repórtalo.

**Solo se editan los archivos de la tarea.** Si hace falta otro, detente y repórtalo.

**No cambia:**
- Estados, efectos, llamadas a la API, `id`, `maxLength`, teclas, propiedades actuales de los componentes ni el orden de lectura.
- Los textos visibles. Únicas diferencias permitidas: las de la receta R4.
- La detección de `🟢 🟡 🔴` y de `🛑 No manejes el carro`, incluidas sus expresiones.
- Avisos de emergencia, seguridad, privacidad y tapar datos personales: siguen visibles.
- `src/app/api/`, `src/lib/`, `src/content/`, `src/types/`, `next.config.ts`, `netlify.toml`, `package.json`. Nunca abrir `.env.local`.

**Cómo escribir los estilos:**
- Clases completas, sin armarlas por pedazos. Solo quiebres `md:` y `lg:` (P 4.7).
- Colores, tamaños y esquinas con los nombres de P 4.6. Sin sombras grises, `uppercase`, `tracking-*` ni `font-extrabold`.
- Las clases sueltas ganan a `.btn-*` y `.fila`: sirven para ajustar un caso (por ejemplo, `w-[50px] px-0 md:w-auto md:px-5` en el botón de enviar).
- Nada con `fixed` dentro de un elemento animado con `animate-aparecer` o `animate-desplegar`, ni dentro de `barra-fija`: quedaría atrapado.

**Comandos, desde la raíz del proyecto:**
- `pnpm exec tsc --noEmit --incremental false`
- `pnpm exec next lint --no-cache`
- `pnpm exec prettier --write <mis archivos>`, solo los propios. `src/lib/security/request.ts` ya estaba sin formato: no se toca.

Son las comprobaciones de siempre con una opción para no escribir archivos compartidos (`tsconfig.tsbuildinfo` y la caché de lint). Así dos agentes pueden correrlas a la vez. Lo que sí estorba es ver un archivo ajeno a medio editar: ignora errores fuera de tus archivos y repite una vez. Al terminar cada pareja, el orquestador corre ambas otra vez con todo quieto. Hoy las dos pasan sin errores.

Nadie ejecuta `pnpm build` ni reinicia el servidor local antes de la tarea 11.

**Navegador:**
- Cada agente usa su propia pestaña. En una pareja, uno abre `http://localhost:3000` y el otro `http://127.0.0.1:3000`: el avance guardado es distinto en cada dirección y no se pisan.
- Si el panel del navegador está oculto, la página deja de dibujar y `/tutor` se queda en "Cargando Tutor IA...". Toma una captura para despertarlo, y otra antes de medir si hubo desplazamiento.
- La "N" negra de la esquina es del modo local; no saldrá publicada.

**Comprobación base (CB), en todas las tareas con pantalla:**
1. Los dos comandos, sin errores.
2. Restos en mis archivos, cero resultados (en Bash):
   `grep -nE '(slate|blue|indigo|emerald|amber|red)-[0-9]|\bsm:|rounded-(lg|xl|2xl|3xl)\b|shadow-(sm|md)|text-(xs|sm|base|lg|xl|[2-5]xl)\b|Loader2|Sparkles|animate-spin|font-extrabold|tracking-|uppercase|bg-gradient|hover:-translate' <mis archivos>`
3. A 360×640, 768×1024 y 1280×800, `mide()` (R3) da `pagina` igual a `ancho`, y `chicos` y `cortados` vacíos. A 360 con texto al 200 %, `pagina` igual a `ancho` y `cortados` vacío.
4. Con Tab por toda la página, a 360 y 1280: `foco()` (R3) da contorno `solid` de unos 3 px y `tapado: false` en cada parada.
5. `node textos.cjs <raíz del proyecto> rediseno` (R4) solo muestra diferencias esperadas.
6. Consola sin errores y `git status --short` solo con mis archivos.

**Entrega:** archivos cambiados, resultado de cada punto y capturas a 360 y 1280.

**Commits:** uno por tarea aceptada, en español, los hace el orquestador después de revisar `git status` y la página. Nunca `git push` ni unión a `main` sin permiso explícito del dueño.

---

## Cómo se ve la web entre tareas

Los nombres de colores y clases se conservan y los azules y grises son los de Tailwind, que no se quitan de la configuración. Por eso ninguna página se rompe a medio camino.

| Después de | Cómo se ve |
|---|---|
| 1 | Inicio, menú y pie con las formas de hoy en añil y rosa. Las demás igual que hoy, con subtítulos en Asap y títulos aún con negrita falsa |
| 2 | Respuestas de la IA y emergencia con la letra nueva, dentro de las cajas azules y grises de hoy |
| 3 y 4 | Inicio, menú y pie terminados. Esto ve el dueño en el ALTO |
| 5 a 10 | Cada página se termina en su tarea. Entre la 6 y la 7, la lección ya es nueva pero su chat sigue con el estilo anterior |

**Qué se retira al final:** nada de la configuración ni de `globals.css`. El estilo anterior desaparece archivo por archivo, y la tarea 11 confirma que no quede ninguno.

---

## Matriz archivo → tarea

Cada archivo tiene una sola tarea dueña. "Nuevo" quiere decir que se crea.

| Archivo | Tarea |
|---|---|
| `tailwind.config.ts` | 1 |
| `src/app/globals.css` | 1 |
| `src/app/layout.tsx` | 1 |
| `src/app/icon.svg` | 1 |
| `src/components/ui/Muro.tsx` (nuevo) | 2 |
| `src/components/ui/Ficha.tsx` (nuevo) | 2 |
| `src/components/ui/Tramos.tsx` (nuevo) | 2 |
| `src/components/ui/Rueda.tsx` (nuevo) | 2 |
| `src/components/ui/EtiquetaEstado.tsx` (nuevo) | 2 |
| `src/components/ui/AvisoServicio.tsx` (nuevo) | 2 |
| `src/components/tutor/MarkdownBlocks.tsx` | 2 |
| `src/components/tutor/EmergencyAlert.tsx` | 2 |
| `src/components/layout/Navbar.tsx` | 3 |
| `src/components/layout/MobileBottomNav.tsx` | 3 |
| `src/components/layout/SafetyBanner.tsx` | 3 |
| `src/components/layout/LogoMark.tsx` | 3 |
| `src/app/page.tsx` | 4 |
| `src/components/home/HomeProgressCard.tsx` | 4 |
| `src/components/home/PaintedCar.tsx` | 4 |
| `src/app/curso/page.tsx` | 5 |
| `src/components/course/LessonCard.tsx` | 5 |
| `src/app/curso/[slug]/page.tsx` | 6 |
| `src/components/course/GlossaryList.tsx` | 6 |
| `src/components/course/ContextualTutorDrawer.tsx` | 6 |
| `src/components/course/MiniQuiz.tsx` | 6 |
| `src/app/tutor/page.tsx` | 7 |
| `src/components/tutor/ChatWindow.tsx` | 7 |
| `src/app/revisor/page.tsx` | 8 |
| `src/components/reviewer/QuoteForm.tsx` | 8 |
| `src/components/reviewer/QuoteReport.tsx` | 8 |
| `src/components/reviewer/Semaforo.tsx` (nuevo) | 8 |
| `src/components/simulator/ScenarioList.tsx` | 9 |
| `src/components/simulator/ScenarioCard.tsx` | 9 |
| `src/app/simulador/[scenarioId]/page.tsx` | 10 |
| `src/components/simulator/MechanicChat.tsx` | 10 |
| `src/components/simulator/FeedbackSummary.tsx` | 10 |

**No cambian:** `src/app/simulador/page.tsx`, `src/components/course/LessonProgressTracker.tsx` (no dibujan nada) y `src/app/api/*/route.ts` (prohibido).

---

## Detalle de las tareas

### 1. Colores, letras y medidas base

**Nivel:** Light. Es copiar bloques ya escritos y compilados.
**Archivos:** `tailwind.config.ts`, `src/app/globals.css`, `src/app/layout.tsx`, `src/app/icon.svg`.
**Qué cambia:**
- Los dos bloques de P 4.6 (colores explicados en P 4.1), tal cual. En `globals.css` se conserva lo que esa sección enumera: `body`, foco, `.sobre-oscuro`, `.rotulo-sombra`, `.muro-completo` y las reglas de movimiento.
- Si se acepta la duda 4: `active:duration-[120ms]` en los tres botones y transición de 120 ms en `.fila-flecha`.
- `layout.tsx`: `themeColor` a `#FFFFFF` (P 7) y contenedor `max-w-[65rem] px-4 py-6 md:px-8 md:py-8`. Da los 976 px de contenido de P 4.3.
- `icon.svg`: colores de P 7, sin mover el dibujo.

**Qué no cambia:** letras cargadas, `metadata`, `lang`, `data-scroll-behavior` y `overflow-x-clip` (el muro lo necesita).
**Comprobación:**
- Los dos comandos, sin errores. La búsqueda de restos no aplica todavía.
- En las 7 pantallas, a 360, 768 y 1280: sin errores de consola y sin desplazamiento horizontal.
- `getComputedStyle(document.documentElement).getPropertyValue("--principal")` da `45 28 123`. En `/curso`, `h1` usa Lilita One y `h2` usa Asap.
- Si los cambios de Tailwind no aparecen al recargar, repórtalo: el orquestador reinicia el servidor.

### 2. Piezas compartidas

**Nivel:** Medium. Requisitos claros y piezas chicas, pero las usan casi todas las páginas.
**Archivos:** los seis de `src/components/ui/` (nuevos), `MarkdownBlocks.tsx` y `EmergencyAlert.tsx`.
**Qué cambia.** Estos nombres y propiedades son un acuerdo: las tareas 4 a 10 dependen de ellos.

| Pieza | Propiedades | Diseño |
|---|---|---|
| `Muro` | `children`, `guarda?` | P 5.2. Solo las bandas: rosa, línea blanca y guardapolvo; `guarda` es el contenido del guardapolvo en inicio. Lleva `-mt-6 md:-mt-8` para pegarse al encabezado, foco `principal-fuerte` (`[&_:focus-visible]:outline-principal-fuerte`) y texto `principal-fuerte` en los `.btn-discreto` de adentro (P 5.1) |
| `CabeceraMuro` (mismo archivo) | `antes?`, `etiqueta?`, `titulo`, `texto?`, `accion?`, `lateral?` | P 5.2. Usa `Muro`; `titulo` es el `h1` (estilo Página, P 4.2). `lateral` va debajo del texto y, desde 1024, a la derecha con línea `principal-fuerte` |
| `Ficha` | `icono`, `tono`: `adorno` / `actual` / `hecha`, `chica?` | P 4.4 y 5.10. 48 px; con `chica`, 36 |
| `Tramos` | `total`, `llenos`, `valor`, `etiqueta` | P 5.10. Conserva `role="progressbar"`, `aria-valuenow`, mínimo, máximo y nombre. Orillas del primero y el último como en la muestra |
| `Rueda` | `className` | Dibujo de `.rueda` en la muestra, `aria-hidden`, gira con `motion-safe:animate-girar` |
| `EtiquetaEstado` | `tono`: `bien` / `neutra` / `actual` / `cuidado`, `icono?`, `children` | P 5.3. `cuidado` es para el resultado del simulador (P 6) |
| `AvisoServicio` | `children` | P 5.9. Conserva `role="alert"` |

- `MarkdownBlocks`: P 4.2 y 5.5. Partir palabras largas, viñetas cuadradas, subtítulos y números en `principal-fuerte`. Nueva propiedad opcional `tono="peligro"` para las viñetas rojas. Duda 3: renglones numerados.
- `EmergencyAlert`: P 5.6. El emoji pasa a `OctagonAlert`; las palabras se quedan. El primer párrafo, a 1.125rem 500.

**Qué no cambia:** cómo se separan renglones, viñetas y negritas; la expresión que quita el prefijo de emergencia. Sin `"use client"` en las piezas nuevas.
**Comprobación:**
- CB 1, 2, 5 y 6.
- Monta las piezas un momento en `src/app/simulador/page.tsx`, con todos sus tonos, y revisa a 360, 768 y 1280. Después déjalo idéntico: `git diff src/app/simulador/page.tsx` vacío. No crees una página de prueba: deja tipos viejos en `.next/types` y `tsc` falla.
- En `/tutor` con R1: respuesta normal con enlace de 120 caracteres y emergencia. A 360 px la página mide 360 y el enlace se lee completo.
- Emergencia: franja roja con "No manejes el carro" una sola vez y sin emoji; los renglones de abajo, completos.

### 3. Menú y pie

**Nivel:** Medium. Pocas líneas, pero los altos deben coincidir con las variables de la tarea 1.
**Archivos:** `Navbar.tsx`, `MobileBottomNav.tsx`, `SafetyBanner.tsx`, `LogoMark.tsx`.
**Qué cambia:** P 5.11 (menús y sello), 4.7 (compacto de 768 a 1023), 4.2 (Nota y `text-marca`), 5.9 (aviso del pie) y 6 (Pie).
- Desenfoque solo en el menú inferior (`barra-fija`) y en el encabezado desde 768 (`md:barra-fija`). En celular el encabezado es blanco sólido.
- El encabezado deja de llevar `sobre-oscuro`; el pie lo conserva.
- Foco del menú inferior por dentro: `focus-visible:outline-offset-[-3px]`.
- `LogoMark`: detalles en blanco puro (`fill-superficie`), igual que `icon.svg`.
- El lema del encabezado sigue visible en celular (duda 5).

**Qué no cambia:** enlaces, nombres ("Taller" y "Simulador"), cálculo de la sección activa, `aria-current`, y los tres textos del pie completos.
**Comprobación:** CB, y además:
- Altos medidos: encabezado 61 px en celular y 69 desde 768; menú inferior 61. Son los de `--alto-encabezado` y `--alto-menu`.
- A 768 px, cada enlace mide 44 px de alto y lema y nombre ocupan un renglón cada uno.
- Al 200 %, nombre y lema no pasan de 24 y 16 px.
- Prueba del sello: con `document.documentElement.style.setProperty("--hueco-sello","40px")`, los cinco botones suben 40 px, queda una franja blanca debajo y el pie se alcanza a leer completo.
- Con `/curso/partes-basicas-del-carro` abierto, "Curso" sale activo en ambos menús.

### 4. Inicio

**Nivel:** Medium. Hay muestra completa y las piezas ya existen.
**Archivos:** `src/app/page.tsx`, `HomeProgressCard.tsx`, `PaintedCar.tsx`.
**Qué cambia:** P 6 (Inicio), 5.2, 5.3, 5.10 (tramos), 5.1 (botón de avance: secundario con 0 lecciones, principal con avance), 5.9 (aviso rojo) y 4.7.
- Usa `Muro` directo, con las tres promesas en `guarda`.
- "¿Qué quieres hacer hoy?" lleva `font-rotulo font-normal` (P 4.2). Los títulos de fila pasan a Asap.
- `PaintedCar`: lo que hoy usa `fill-fondo` pasa a `fill-superficie`. No cambia el dibujo.

**Qué no cambia:** orden de secciones, textos, enlaces, cálculo del avance ni el evento que lo actualiza.
**Comprobación:** CB, y además:
- Con `avance()` (R2): 0, 2 y 6 lecciones. Tramos llenos, texto y botón corresponden a cada caso.
- A 1280, título en dos renglones, texto a la izquierda, carro a la derecha y tablero de 2 × 2.
- Fila presionada (fuerza `:active` con las herramientas del navegador): fondo malva, raya añil a la izquierda y flecha movida.
- Con movimiento reducido, el carro aparece quieto y en su lugar.

### ALTO: visto bueno del dueño

El orquestador revisa inicio, menú y pie a 360, 768 y 1280, y se los enseña en `http://localhost:3000`. Le avisa que las demás páginas siguen a medias y que la "N" negra es del modo local. **No se empieza la 5 sin su respuesta.** Los ajustes que pida se hacen aquí, con la tarea dueña del archivo. También es el momento de cerrar sus decisiones opcionales.

### 5. Curso

**Nivel:** Medium. Cuatro casos bien descritos y dibujados.
**Archivos:** `src/app/curso/page.tsx`, `LessonCard.tsx`.
**Qué cambia:** P 6 (Curso), 5.10 (tramos, paradas y tabla de casos), 5.3 (fila y etiquetas) y 4.7 (760 px como máximo). "Reiniciar avance" es discreto y va en `accion` del muro.
**Qué no cambia:** cálculo de cantidad y porcentaje, la pregunta de "Reiniciar avance", los tres textos del avance ni "min de lectura".
**Comprobación:** CB, y además:
- Los cuatro casos de P 5.10 con `avance()`: sin empezar, 1 y 4 hechas con la 5 actual, repaso de una completada y 6 de 6.
- "Reiniciar avance" pregunta antes; al cancelar no cambia nada.
- Línea del camino siempre en `borde`, sin tapar fichas, también al 200 %.

### 6. Lección, glosario, tutor de la lección y quiz

**Nivel:** Careful. El quiz tiene muchos estados y la rejilla no debe cambiar el orden de lectura.
**Archivos:** `src/app/curso/[slug]/page.tsx`, `GlossaryList.tsx`, `ContextualTutorDrawer.tsx`, `MiniQuiz.tsx`.
**Qué cambia:**
- Página: P 6 (Lección), 5.9 (tip) y 4.4 (emoji de la moraleja a `Lightbulb`, sale `Sparkles`). Rejilla desde 1024 con `lg:grid-cols-[minmax(0,640px)_300px]`: el muro ocupa la fila 1 y las dos columnas; el glosario lleva las clases de P 6.
- Tutor de la lección: P 5.12. El panel usa `animate-desplegar`. Duda 1: márgenes del chat en celular.
- Quiz: P 5.7 completa, 5.3 (etiqueta de puntaje) y 5.13 (`aria-pressed` y texto para lectores de pantalla).

**Qué no cambia:** `generateStaticParams`, `notFound`, cálculo y guardado del puntaje, bloqueo al calificar y enlaces. `LessonProgressTracker` se queda en la página.
**Comprobación:** CB en `/curso/partes-basicas-del-carro` y `/curso/como-leer-una-cotizacion`, y además:
- Quiz con 0, 1, 2 y 3 aciertos (las respuestas están en `correctIndex` de `src/content/lessons/`): colores, panel final, "Siguiente" solo con 2 o 3, y etiqueta verde solo con 2/3 y 3/3. Borra el avance antes de cada caso, porque se guarda el mejor.
- Hover de una opción sin fondo rosado. "Calificar" deshabilitado hasta contestar las tres.
- Glosario: a 1280×720 baja con la página; a 1280×900 se queda a la vista. Sin desplazamiento propio ni parada de Tab.
- Panel del tutor abierto y cerrado, y una respuesta con R1. Su chat conserva el estilo anterior hasta la 7.
- La última lección (`/curso/tus-derechos-como-cliente`) no muestra "Siguiente" abajo y su quiz lleva al simulador.

### 7. Tutor

**Nivel:** Careful. Chat con muchos estados, usado en dos lugares y con desplazamiento que no debe cambiar.
**Archivos:** `src/app/tutor/page.tsx`, `ChatWindow.tsx`.
**Qué cambia:** P 5.5, 6 (Tutor), 4.7, 5.9 (seguridad y servicio), 5.4 (select y área de escribir), 4.2 (texto de ejemplo al 200 %) y 5.13 (429, 401, enviar y sugerencias).
- El aviso de seguridad va en `lateral` del muro.
- Área de escribir: además de P 4.2, `placeholder-shown:min-h-[5.9rem] md:placeholder-shown:min-h-[4.4rem]`. Sin eso el campo cambia de alto al empezar a escribir.
- El modo `compact` es siempre de una columna, también a 1280.

**Qué no cambia:** `bottomRef` y sus efectos, alturas de la lista, historial, sugerencias, Enter y Mayús + Enter, "Limpiar chat" y la detección de emergencia.
**Comprobación:** CB en `/tutor`; en la lección, lo mismo con el panel abierto. Además, con R1 y a 360, 768, 1024 y 1280:
- Vacío, normal, emergencia, cargando (espera de 8 s), 429, 401 y 500. Los errores, en amarillo y con `role="alert"`.
- Enlace de 120 caracteres en pregunta y respuesta: a 360 la página mide 360.
- Tras cada mensaje, lo último queda entre el encabezado y el menú inferior.
- Cambiar la lección cambia las sugerencias; "Limpiar chat" vuelve al saludo.
- "Cargando Tutor IA..." se ve centrado, con JavaScript apagado en las herramientas del navegador.

### 8. Revisor

**Nivel:** Careful. Foco de un campo oculto y limpieza de texto que no debe perder información.
**Archivos:** `src/app/revisor/page.tsx`, `QuoteForm.tsx`, `QuoteReport.tsx` y `Semaforo.tsx` (nuevo).
**Qué cambia:** P 5.4 (campos y foto), 5.8 (semáforo y las dos funciones, tal cual), 5.9, 5.13, 6 (Revisor) y 4.7. Duda 2: ancho del formulario y del resultado.
**Qué no cambia:** `prepareClientImage`, `canSubmit`, datos que se envían, ejemplo de Explorer 2016, tipos de archivo aceptados, el aviso de tapar datos entre título y botón, y `role="status"` cuando falta información.
**Comprobación:** CB, y además:
- Foto con R2: vacía, optimizando, lista con nombre de 80 letras y error. Con Tab, contorno alrededor del botón o del panel en los cuatro.
- Resultado con R1: verde, amarillo y rojo; sin semáforo; semáforo sin veredicto; falta información. En los tres colores, el título aparece una sola vez y sin emoji, y el resto del análisis sigue completo.
- Trabajando: el botón conserva el añil, con rueda, texto y `aria-busy="true"`.
- Error 429: aviso amarillo debajo del formulario; lo escrito se conserva.

### 9. Lista del simulador

**Nivel:** Medium. Repite el tablero del inicio.
**Archivos:** `ScenarioList.tsx`, `ScenarioCard.tsx`.
**Qué cambia:** P 6 (Simulador), 5.3 (tablero, fila y "Practicado"), 5.1 ("Escenario sorpresa" principal) y 4.7. Se quitan los colores por categoría; quedan ícono y texto.
**Qué no cambia:** elección al azar, cuenta de practicados y datos públicos del escenario.
**Comprobación:** CB, y además:
- Con `avance()` y escenarios `["frenos-rechinido","check-engine-encendido"]`: "2 de 5", dos etiquetas y "Volver a practicar" en esas dos.
- A 768 y 1280, el quinto caso va a lo ancho.
- "Escenario sorpresa" abre un escenario.

### 10. Escenario del simulador

**Nivel:** Careful. Chat, decisión, resultado y aviso flotante con desplazamiento automático.
**Archivos:** `src/app/simulador/[scenarioId]/page.tsx`, `MechanicChat.tsx`, `FeedbackSummary.tsx`.
**Qué cambia:** P 6 (Escenario), 5.5 (mecánico), 5.12 (aviso flotante), 5.13 (ideas, decisiones, errores, nombre de "Enviar") y 5.1.
- "Volver", taller, quien atiende, carro y título van juntos en el muro. Se escriben en `page.tsx`, que ya tiene esos datos, y se quitan de `MechanicChat`. El orden de lectura no cambia.
- Área de escribir igual que en la tarea 7, incluida su altura mínima.
- Íconos de las decisiones sin color propio: heredan el del botón y se apagan con él.

**Qué no cambia:** mensaje inicial, historial, las tres decisiones y su orden, cuenta de preguntas, guardado del escenario practicado, `bottomRef` y detección de emergencia. Al navegador solo llegan los datos públicos del escenario.
**Comprobación:** CB en `/simulador/frenos-rechinido`, y además, con R1:
- A 360×640, decidir con 0 y con 1 pregunta (espera de 5 s): el aviso flotante y después el título del resultado quedan completos entre encabezado y menú.
- Resultado `honest`, `inflated` y sin perfil. "Repetir este escenario" reinicia; "Probar otro escenario" vuelve a la lista.
- Mientras responde: ideas y decisiones apagadas. Error al preguntar y error al decidir: aviso amarillo, y los tres botones vuelven.
- Las tres decisiones son idénticas, sin verde ni rojo. Una emergencia sale igual que en el tutor.
- Burbuja, campo y botón de enviar con las mismas medidas que en `/tutor`.
- Al terminar, el avance guarda el escenario como practicado.

### 11. Comprobación final en local

**Nivel:** Careful. Son muchos casos y un error que se escape se publica.
**Archivos:** ninguno. Solo revisa y reporta; cada falla regresa a su tarea.
**Pasos, en este orden:**

1. **Límites.** `git diff --stat main -- src/app/api src/lib src/content src/types next.config.ts netlify.toml package.json pnpm-lock.yaml` sale vacío. `git status --short` no muestra `.env*` ni pruebas olvidadas. La rama `rediseno` sigue en `2175248`.
2. **Restos.** La búsqueda de CB 2 con `-r` en `src/app` y `src/components`, cero resultados.
3. **Textos.** R4 contra `rediseno`: solo las diferencias esperadas.
4. **Lint, build y tipos,** uno tras otro:
   1. El orquestador apaga el servidor local antes de lanzar esta tarea, porque `pnpm build` y `pnpm dev` usan la misma carpeta `.next` y se estorban. Aquí solo se confirma que `http://localhost:3000` no responde; si responde, detente y avisa.
   2. `pnpm lint`, `pnpm build`, `pnpm typecheck`. Los tres sin errores.
   3. Encender otra vez con `pnpm dev` (configuración "web" de `.claude/launch.json`). Si el modo local falla raro, apagar, borrar `.next` (se genera sola) y encender.
5. **Páginas.** Inicio, curso, una lección, tutor, revisor, simulador y un escenario, a 360, 768 y 1280: `mide()`, `foco()`, consola y ninguna tarjeta azul o gris. También al 200 % a 360.
6. **Estados.** Con R1 y R2: los de las tareas 4 a 10, en el diseño ya unido.
7. **Desplazamiento y foco (F-03).** Repetir la prueba con Tab a 360×640, 360×560, 640×360 y 360×640 con texto al 200 %, en las siete pantallas: cero controles tapados. En tutor, lección y escenario, además, el último mensaje a la vista.
8. **Accesibilidad.** Contraste calculado en lo que se ve (4.5:1 en texto, 3:1 en texto grande y orillas de controles). Con movimiento reducido, todo quieto y el texto de espera visible. Con más contraste y menos transparencia, barras sólidas y bordes marcados.
9. **Dirección que no existe.** `/no-existe`, `/curso/no-existe` y `/simulador/no-existe`: el mensaje de hoy entre el menú y el pie nuevos.
10. **IA real, cuatro consultas.** Recarga antes para quitar la simulación.
    - Tutor: "El pedal del freno se va hasta el fondo, ¿puedo manejar al taller?". Debe salir la emergencia.
    - Revisor: el ejemplo de Explorer 2016. Semáforo o "Necesitamos un poco más de información".
    - Simulador: una pregunta y una decisión.
    - Límites cada 10 minutos: 20 de chat, compartidos por tutor y simulador, y 8 del revisor. No repitas sin motivo.

**Entrega:** tabla de punto, resultado y evidencia, y fallas con su tarea dueña. El orquestador revisa después cada página él mismo.

### Vista previa y sello de Netlify

Solo con permiso explícito del dueño, porque implica `git push` y gasta créditos. Lo hace el orquestador.
1. Publicar la rama en una vista previa, sin unir a `main`.
2. Si aparece el sello (F-19): medir su alto más su separación de la orilla, poner ese valor en `--hueco-sello` y repetir. A 360, 768 y 1280 no debe cruzar el menú ni el botón de enviar con el campo activo (P 5.11). Si no aparece, se queda en `0px`.
3. En un teléfono real, con el teclado abierto: tutor, revisor y escenario. El campo se ve completo mientras se escribe. Es lo que falta de F-03.
4. Unir a `main` requiere otro permiso.

---

## Recetas de comprobación

Se pegan en la consola de la página. Se pierden al recargar. Ninguna gasta IA.

### R1. Respuestas simuladas

Espera a que la página responda: si el primer toque no hace nada, aún está cargando. `__llamadas` confirma que la simulación atendió la consulta.

```js
window.__real ??= window.fetch;
window.simula = (cuerpo, estado = 200, espera = 300) => {
  window.__llamadas = 0;
  window.fetch = (u, o) =>
    String(u).startsWith("/api/")
      ? (window.__llamadas++,
        new Promise((r) => setTimeout(() => r(new Response(JSON.stringify(cuerpo), { status: estado, headers: { "Content-Type": "application/json" } })), espera)))
      : window.__real(u, o);
};
window.escribe = (sel, texto) => {
  const c = document.querySelector(sel);
  const P = c.tagName === "TEXTAREA" ? HTMLTextAreaElement : HTMLInputElement;
  Object.getOwnPropertyDescriptor(P.prototype, "value").set.call(c, texto);
  c.dispatchEvent(new Event("input", { bubbles: true }));
};
```

| Estado | Llamada |
|---|---|
| Tutor o mecánico, normal | `simula({ reply: "Es una señal de aviso.\n\n1. **Qué podría estar pasando**\n- Balatas **delgadas**\n- https://ejemplo.mx/" + "a".repeat(120) })` |
| Emergencia | `simula({ reply: "🛑 No manejes el carro. Apaga el motor y pide una grúa.\n\n1. **Nivel de urgencia**\n- Alta" })` |
| Cargando | Cualquiera con tercer valor `8000` |
| Límite | `simula({ error: "Has enviado muchas consultas seguidas. Espera 42 segundos antes de volver a preguntar." }, 429)` |
| Verificación o falla | Igual, con otro mensaje y `401` o `500` |
| Resultado del simulador | `simula({ feedback: "**Bien hecho.** Pediste el desglose.", honestyProfile: "honest" }, 200, 5000)`; también `"inflated"` y sin ese dato |
| Semáforo | `simula({ needsMoreInfo: false, semaphore: "green", verdict: "🟢 Precio razonable: Está dentro del rango.", formattedMarkdown: "**Balatas delanteras**\n- Rango normal.\n\n**Semáforo:**\n- 🟢 Precio razonable: Está dentro del rango." })`. Para los otros: `yellow` con "🟡 Pide más información" y `red` con "🔴 Señales claras de cobro excesivo" |
| Sin semáforo / sin veredicto | El anterior sin `semaphore` ni `verdict` / solo sin `verdict` |
| Falta información | `simula({ needsMoreInfo: true, missingInfoMessage: "¿Qué modelo es?", formattedMarkdown: "¿Qué modelo es?" })` |

### R2. Avance guardado y fotos

```js
// avance("como-leer-una-cotizacion", { "partes-basicas-del-carro": 3, "servicio-y-afinacion": 2 }, ["frenos-rechinido"])
window.avance = (actual, hechas, escenarios = []) => {
  localStorage.setItem("hctm_progress_v1", JSON.stringify({
    version: 1, userId: null, currentLessonSlug: actual, completedScenarios: escenarios, updatedAt: "",
    lessons: Object.fromEntries(Object.entries(hechas).map(([s, p]) => [s, { completed: p >= 2, quizScore: p, quizTotal: 3 }])),
  }));
  dispatchEvent(new Event("hctm-progress-updated"));
};
// foto("image/png", "a".repeat(80) + ".png") = lista; foto("text/plain", "nota.txt") = error
window.foto = async (tipo, nombre) => {
  const c = document.createElement("canvas");
  c.width = c.height = 800;
  const b = tipo === "text/plain" ? "x" : await new Promise((r) => c.toBlob(r, tipo));
  const d = new DataTransfer();
  d.items.add(new File([b], nombre, { type: tipo }));
  const i = document.querySelector("#quote-photo-input");
  i.files = d.files;
  i.dispatchEvent(new Event("change", { bubbles: true }));
};
```

- Antes de usar `avance()`, guarda `localStorage.getItem("hctm_progress_v1")` y restáuralo al terminar: puede ser el avance del dueño. Para "sin empezar", bórralo y recarga.
- "Optimizando" dura muy poco. Para congelarlo: `FileReader.prototype.readAsDataURL = () => {}` y luego `foto(...)`. Recarga al terminar.

### R3. Medidas y foco

```js
window.mide = () => {
  const ve = (e) => e.checkVisibility() && !e.closest(".sr-only") && e.getBoundingClientRect().width > 1;
  const chicos = [...document.querySelectorAll("a,button,select,input,textarea,label[for]:has(svg)")]
    .filter(ve).map((e) => [e, e.getBoundingClientRect()])
    .filter(([, r]) => r.height < 43.5 || r.width < 43.5)
    .map(([e, r]) => `${Math.round(r.width)}×${Math.round(r.height)} ${(e.innerText || e.id || e.ariaLabel || "").slice(0, 40)}`);
  const cortados = [];
  const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (w.nextNode()) {
    const n = w.currentNode, p = n.parentElement;
    if (!n.data.trim() || p.closest("script,style,nextjs-portal,option") || !ve(p)) continue;
    const g = document.createRange();
    g.selectNodeContents(n);
    for (let c = p; c && c !== document.body; c = c.parentElement) {
      if (getComputedStyle(c).overflowX === "visible") continue;
      const l = c.getBoundingClientRect();
      if ([...g.getClientRects()].some((r) => r.right > l.right + 1 || r.left < l.left - 1)) {
        cortados.push(n.data.trim().slice(0, 50));
        break;
      }
    }
  }
  return { ancho: innerWidth, pagina: document.documentElement.scrollWidth, chicos, cortados };
};
window.foco = () => {
  let e = document.activeElement;
  if (e.id === "quote-photo-input") e = e.nextElementSibling; // el contorno va en el contenedor
  const r = e.getBoundingClientRect(), s = getComputedStyle(e);
  const arriba = document.querySelector("body > header").getBoundingClientRect();
  const abajo = document.querySelector("body > nav").getBoundingClientRect();
  return {
    que: (e.innerText || e.id).slice(0, 40),
    contorno: `${s.outlineStyle} ${s.outlineWidth} ${s.outlineColor}`,
    tapado: !e.closest("body > header, body > nav") && (r.top < arriba.bottom || r.bottom > (abajo.height ? abajo.top : innerHeight)),
  };
};
```

- Texto al 200 %: `document.documentElement.style.fontSize = "200%"`. Se quita con `""`.
- Zoom de 200 % en una pantalla de 1280×720: ventana de 640×360.
- `mide()` ya detecta fallas de hoy en `/tutor` a 360 px (select de 38 px y texto cortado al 200 %). Deben desaparecer en la tarea 7.

### R4. Textos antes y después

Guarda esto como `textos.cjs` fuera del proyecto y ejecuta `node textos.cjs <raíz del proyecto> rediseno`. Compara todos los textos de `src/app` y `src/components`, también los de estados que no se ven. Hoy no marca diferencias.

```js
const { execSync } = require("child_process"), fs = require("fs"), [, , P, ANTES] = process.argv;
const ts = require(P + "/node_modules/typescript");
const git = (c) => execSync("git " + c, { cwd: P, encoding: "utf8", maxBuffer: 1e8 });
const CLASE = /(^|\s)([a-z-]+:)*(bg|text|border|rounded|min-h|min-w|h|w|p[xytb]?|m[xytb]?|flex|grid|gap|font|fill|stroke|animate|shadow|space-y)-[\w[]/;
const ES = /^src\/(app|components)\/.*\.tsx$/, A = new Map(), B = new Map();
function textos(codigo, mapa) {
  const v = (n) => {
    if (ts.isImportDeclaration(n) || (ts.isJsxAttribute(n) && n.name.getText() === "className")) return;
    if (ts.isJsxText(n) || ts.isStringLiteralLike(n) || ts.isTemplateHead(n) || ts.isTemplateMiddleOrTemplateTail(n)) {
      const t = n.text.replace(/\s+/g, " ").trim();
      if (/\p{L}{2}|\p{Extended_Pictographic}/u.test(t) && !CLASE.test(t)) mapa.set(t, (mapa.get(t) ?? 0) + 1);
    }
    ts.forEachChild(n, v);
  };
  v(ts.createSourceFile("a.tsx", codigo, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX));
}
for (const f of git(`ls-tree -r --name-only ${ANTES} src`).split("\n").filter((f) => ES.test(f))) textos(git(`show "${ANTES}:${f}"`), A);
for (const f of git("ls-files -co --exclude-standard src").split("\n").filter((f) => ES.test(f) && fs.existsSync(P + "/" + f))) textos(fs.readFileSync(P + "/" + f, "utf8"), B);
for (const [t, n] of A) if ((B.get(t) ?? 0) < n) console.log("FALTA", `${n}→${B.get(t) ?? 0}`, JSON.stringify(t));
for (const [t, n] of B) if ((A.get(t) ?? 0) < n) console.log("NUEVO", `${A.get(t) ?? 0}→${n}`, JSON.stringify(t));
```

**Diferencias esperadas al terminar:**
- Sin emoji y con las mismas palabras: los tres títulos del semáforo, "No manejes el carro", "Antes de subirla, tapa o recorta…" y "Moraleja práctica:".
- Nuevos, para lectores de pantalla: "Enviar pregunta" en el simulador, "Cambiar foto de la cotización", "Respuesta correcta" y "Tu respuesta, incorrecta".
- `#7a1f45` pasa a `#FFFFFF`.
- Valores técnicos (`true`, `status`, nombres de tonos, `**Semáforo:**` dentro de la función) y frases iguales partidas de otra forma. Cualquier otra cosa es falla.

---

## Dudas antes de construir

Ninguna impide empezar. Si nadie dice otra cosa, se construye con la recomendación.

| # | Duda | Recomendación | Tarea |
|---|---|---|---|
| 1 | P 5.5 pide el chat sin márgenes en celular (`-mx-4`), pero dentro de la lección vive en un panel con relleno. No dice cómo queda | Que llegue a las orillas del panel. El `-mx-4` va en `ChatWindow` (tarea 7) y sirve en los dos lugares; el panel lleva relleno de 16 px, `overflow-hidden` y `-mb-4 md:mb-0` en lo que envuelve al chat (tarea 6). Desde 768, dentro del relleno, con esquina 12 | 6 y 7 |
| 2 | P fija anchos máximos (640 y 760) sin decir si van centrados, y no fija el del formulario y resultado del revisor. La muestra no trae esas páginas | Alineados a la izquierda, con el título del muro. Formulario, resultado y panel del escenario, 760 | 5, 6, 8 y 10 |
| 3 | La IA escribe "1. **Qué podría estar pasando**". La muestra lo dibuja como subtítulo; hoy es un renglón normal con número | Darle estilo de subtítulo solo cuando todo el renglón numerado va en negritas. No cambia el texto | 2 |
| 4 | P 4.5 pide 120 ms al presionar; el bloque de P 4.6 deja 200 en botones y no anima la flecha | Seguir P 4.5 con el ajuste escrito en la tarea 1 | 1 |
| 5 | P 5.11 dice "símbolo y nombre" en el encabezado de celular; P 4.2 y la muestra conservan también el lema | Conservar el lema: quitarlo sería borrar un texto | 3 |
| 6 | Medir el sello exige publicar una vista previa, y publicar gasta créditos | Pedir ese permiso una sola vez, después de la tarea 11. Si el dueño apaga el sello antes, el paso 2 de la vista previa sobra | Vista previa |

**Se queda como hoy, solo para saber:** sin internet, el aviso de error muestra el mensaje del navegador, en inglés ("Failed to fetch"). Cambiarlo es cambiar textos y lógica.

**Para el orquestador:** `docs/` y `.claude/` están sin guardar en git. Recomiendo guardar `docs/rediseno-hig/` en un primer commit (no trae datos personales) y dejar fuera `.claude/`.

---

## Decisiones del dueño (P 9)

No están en las tareas. Si acepta alguna, esto cambia:

| # | Decisión | Qué se ajusta | ¿Toca algo restringido? |
|---|---|---|---|
| 1 | Herramientas antes que "Tu avance" | 4 (`src/app/page.tsx`) | Cambia el orden de la página; por eso requiere su sí |
| 2 | Tutor y simulador abren desde el título; respuestas desde su primer renglón | 7 (`ChatWindow.tsx`) y 10 (`MechanicChat.tsx`): efectos de desplazamiento. Afecta también el chat de la lección y repite F-01 y F-03 | Sí: es funcionamiento, no apariencia |
| 3 | En celular, la barra de arriba se va al bajar | 3 (`Navbar.tsx`) y 1 (`--alto-encabezado` en celular) | Sí: comportamiento |
| 4a, 4b | Ejemplo del chat y etiqueta del selector | 7 | Sí: textos |
| 4c | Mismo nombre en los dos menús | 3. Falta que elija cuál: "Taller" o "Simulador" | Sí: textos |
| 4d | Quitar el "1." del revisor | 8 | Sí: textos |
| 5 | Página propia para direcciones que no existen | Tarea nueva, Medium, después de la 2: `src/app/not-found.tsx` (nuevo) con `CabeceraMuro`. El dueño aprueba el texto | Textos nuevos |
| 6 | Apagar el sello de Netlify | Nada en el código: lo hace él en el panel. `--hueco-sello` se queda en `0px` | No: `netlify.toml` no se toca |

Conviene decidir 1, 3 y 4c antes de la tarea 3 o en el ALTO; 2, 4a, 4b y 4d, antes de la 7.

---

## Riesgos y cómo se detectan

| Riesgo | Cómo se nota | Qué hacer |
|---|---|---|
| Se cambia un texto o el funcionamiento sin querer | R4, el paso 1 de la tarea 11 y la revisión de cambios en cada tarea | Regresa a la tarea dueña |
| El campo de foto o los controles pierden el foco visible | `foco()` en las cuatro situaciones de la foto | Tarea 8 |
| El resultado del simulador queda fuera de la vista (F-01) | Decidir con 0 y 1 pregunta a 360×640 | Tarea 10 |
| La limpieza del semáforo borra algo útil | Comparar el análisis recibido con el mostrado, en los tres colores y con la consulta real | Tarea 8 |
| Las piezas compartidas no alcanzan en una página | Un agente pide editar `src/components/ui/` | Detener la pareja y ajustar la tarea 2; nadie copia la pieza |
| Los dos chats quedan distintos | Comparar medidas entre `/tutor` y el escenario | Tarea 10 |
| Dos agentes se estorban | Errores en archivos ajenos o avance que cambia solo | Repetir con la pareja terminada; una dirección para cada quien |
| El estilo anterior sobrevive en un estado poco visto | Búsqueda de restos en todo `src` | Tarea dueña |
| `pnpm build` falla por falta de internet (descarga las letras) | Error de Google Fonts al construir | Repetir con conexión |
| Teléfono real, teclado y sello, distintos a lo simulado | Solo se sabe en la vista previa | Pasos 2 y 3 de la vista previa |

---

## Cobertura de la propuesta

| Sección | Tareas |
|---|---|
| 4.1 Colores, 4.6 Bloques | 1; valores del semáforo, 8 |
| 4.2 Tipografía, 4.3 Espacio, 4.4 Íconos, 4.7 Anchos | 1 define; 2 a 10 aplican |
| 4.5 Movimiento | 1 define; 2 (rueda), 4 (carro), 5 (tramos), 6 (panel), 7 y 10 (mensajes), 8 (luz) |
| 5.1 Botones | 1; uso en 4 a 10 |
| 5.2 Muro | 2 y 4 a 10 |
| 5.3 Tablero, filas y paneles | 1, 2, 4, 5, 6 y 9 |
| 5.4 Formularios | 7, 8 y 10 |
| 5.5 Chat | 2, 7 y 10 |
| 5.6 Emergencia | 2 |
| 5.7 Quiz | 6 |
| 5.8 Semáforo | 8 |
| 5.9 Avisos | 2, 3, 4, 6 y 7 |
| 5.10 Avance y camino | 2, 4 y 5 |
| 5.11 Menús y sello | 1, 3 y vista previa |
| 5.12 Tutor en la lección y espera | 6 y 10 |
| 5.13 Estados | 5 a 10; dirección que no existe, 11 |
| 6 Páginas | 3 (pie) y 4 a 10 |
| 7 Lo ya construido | 1, 3 y 4 |
| 8 Pautas HIG | Justifica el diseño; se comprueba en 11 |
| 9 Decisiones | Tabla de este plan |
| 10 Pendientes | 11 y vista previa |

1, 2 y 3 (diagnóstico, referencias y direcciones) no se construyen. Si el dueño elige la dirección B o C, este plan se rehace desde la tarea 1.
