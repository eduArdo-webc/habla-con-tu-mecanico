# Revisión de la propuesta de rediseño

Documentos revisados: `propuesta.md`, `muestra.html` y el código actual de `src/app` y `src/components`.

**Cómo se comprobó.** Contrastes y distancias de color recalculados aparte. Muestra y sitio local medidos en Edge a 360, 768 y 1280 px, con texto al 200 % y en pantallas bajas. La geometría de la propuesta se simuló en memoria, sin tocar `src/`. Las respuestas de la IA fueron simuladas: no se hizo ninguna consulta real.

**Qué no se pudo comprobar.** El sello de Netlify, un teléfono y un teclado reales, lectores de pantalla y otros navegadores.

**Gravedad.** Alta: incumple una restricción del encargo, daña la accesibilidad o la comprensión de un aviso, no se puede construir como está escrito o cambia el funcionamiento. Media: se nota y afecta calidad o consistencia. Baja: pulido.

"P:123" es la línea 123 de `propuesta.md` y "M:123" la de `muestra.html`.

## Resumen

7 altas, 14 medias y 7 bajas.

| ID | Gravedad | Título |
|---|---|---|
| F-01 | Alta | Ocultar el marcador del chat deja el resultado del simulador fuera de la vista |
| F-02 | Alta | El campo fijo no se puede construir en el simulador como está escrito |
| F-03 | Alta | El campo fijo tapa contenido y foco en pantallas bajas, con zoom y con teclado |
| F-04 | Alta | Al 200 % el texto del tablero se corta |
| F-05 | Alta | Una palabra larga en el chat ensancha toda la página |
| F-06 | Alta | Hay cambios de texto y de comportamiento sin declarar |
| F-07 | Alta | El foco desaparece cuando ya hay una foto cargada |
| F-08 | Media | El añil y los neutros quedan cerca del azul y gris originales, y no se dice |
| F-09 | Media | `acento-suave` casi no se distingue del fondo de peligro |
| F-10 | Media | Faltan estados por definir |
| F-11 | Media | "Mejor puntaje" sale en verde aunque no se haya aprobado |
| F-12 | Media | El camino del curso no cubre el avance salteado |
| F-13 | Media | El rosa y el añil significan dos cosas |
| F-14 | Media | La muestra enseña pantallas que no existirán y omite la primera vista real |
| F-15 | Media | La comparación de las 3 opciones no es pareja |
| F-16 | Media | Presionar una fila casi no se nota |
| F-17 | Media | El glosario fijo tendrá su propio desplazamiento en computadoras comunes |
| F-18 | Media | Quedan huecos para programar |
| F-19 | Media | El sello de Netlify sigue sin resolverse y ahora estorba más |
| F-20 | Media | El menú superior se parte en dos renglones a 768 px |
| F-21 | Media | El semáforo real repetirá el veredicto y el emoji |
| F-22 | Baja | Citas de las HIG inexactas u omitidas |
| F-23 | Baja | Reglas internas que se contradicen |
| F-24 | Baja | La silueta del botón deshabilitado se ve menos que hoy |
| F-25 | Baja | Medidas distintas entre muestra y propuesta |
| F-26 | Baja | Los marcos de computadora no se leen en un celular |
| F-27 | Baja | Faltan pares de color prohibidos |
| F-28 | Baja | El contorno de foco del menú inferior se sale de la pantalla |

---

## Altas

### F-01. Ocultar el marcador del chat deja el resultado del simulador fuera de la vista
**Gravedad:** alta

**Evidencia:**
- P:327 oculta `bottomRef` "mientras no haya mensajes de la persona, carga ni error". En `MechanicChat.tsx` (47–49) ese marcador también lleva la vista a la evaluación y al resultado. Un elemento oculto no desplaza nada (comprobado: la página se queda en 0).
- Caso: decidir sin preguntar nada, a 360×640. Hoy el título del resultado queda visible, en y = 59 a 115. Con la propuesta queda en y = −276 a −220, arriba de la pantalla.
- Con una pregunta hecha, "Analizando tus preguntas…" queda aproximadamente en y = 562 a 626, bajo el menú, que empieza en 579. Hoy queda en 481 a 545.

**Se espera:** que la condición incluya evaluación y resultado, o que el cambio no se aplique al simulador. Verificable a 360×640: al decidir con 0 y con 1 pregunta, el aviso de análisis y luego el título del resultado quedan completos entre el encabezado y el menú.

### F-02. El campo fijo no se puede construir en el simulador como está escrito
**Gravedad:** alta

**Evidencia:**
- P:317 y P:325 definen el campo fijo para "tutor y mecánico". En `MechanicChat.tsx` (246–303) el formulario vive dentro de un bloque con las ideas y las decisiones, de 351 px de alto. Un elemento `sticky` no sale de su contenedor.
- Medido leyendo la plática: la lista ocupa de y = 20 a 1345 y el campo queda en 1358 a 1448, fuera de la pantalla. En el tutor sí se fija.

**Se espera:** que la propuesta diga una de dos cosas: que en el simulador el campo no va fijo, o qué cambio de estructura hace falta y cómo conviven campo, ideas y decisiones.

### F-03. El campo fijo tapa contenido y foco en pantallas bajas, con zoom y con teclado
**Gravedad:** alta

**Evidencia:** campo y menú medidos con la geometría de P:325 y P:374.

| Pantalla | Alto ocupado por campo y menú | Efecto |
|---|---|---|
| 360×640 | 27 % | Al abrir, el saludo queda detrás del campo y las sugerencias más abajo |
| 360×560 (con barras del navegador) | 31 % | El campo tapa por completo el selector de lección |
| 640×360 (1280×720 con zoom de 200 %) | 48 % | Quedan 188 px libres |
| 360×300 (teclado abierto que reduce la vista) | 57 % | Quedan 128 px libres |
| 360×640 con texto al 200 % | 41 % | El campo mide 200 px y el texto de ejemplo se corta |

- Con la tecla Tab, el selector enfocado queda 0 % visible a 360×640 y 360×560. Incumple [WCAG 2.4.11](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
- La propuesta no menciona el teclado abierto, un alto mínimo ni `scroll-padding`. Las HIG piden mantener visible lo importante con el teclado abierto ([Virtual keyboards](https://developer.apple.com/design/human-interface-guidelines/virtual-keyboards)).

**Se espera:** reglas escritas para el alto del campo, para cuándo deja de ser fijo y para el teclado abierto. Verificable a 360×560, 640×360 y 360×640 al 200 %: ningún control enfocado queda tapado. A 360×640, además, el selector y el inicio del saludo se ven al abrir `/tutor`.

### F-04. Al 200 % el texto del tablero se corta
**Gravedad:** alta

**Evidencia:**
- P:223 dice que "las filas se apilan con `flex-wrap`" y que se probó. No hay desplazamiento horizontal porque el tablero recorta (M:118, `overflow:hidden`), y la fila es una rejilla fija que no se apila (M:119, `3rem 1fr`).
- Medido a 360 px y 200 %: en la opción 1 se cortan "Revisor de cotizaciones" (76 px) y "Texto o foto · Rango en MXN" (63 px). En el inicio se cortan el título del curso (6 px), el del revisor (10 px) y su descripción (8 px).

**Se espera:** que muestra y propuesta usen la misma regla y que ningún texto quede recortado a 360 px y 200 %. Hay que medir el texto contra su contenedor, no solo la barra horizontal.

### F-05. Una palabra larga en el chat ensancha toda la página
**Gravedad:** alta

**Evidencia:**
- P:326 quita a la lista su desplazamiento propio en celular (`overflow-visible`). Ni la propuesta, ni la muestra, ni `src/` definen cómo partir palabras largas.
- Prueba en `/tutor` a 360 px con un enlace pegado en el mensaje. Hoy el texto se corta dentro del chat y la página mide 360 px. Con el cambio, la página mide 429 px, hay desplazamiento horizontal y el menú inferior sale de la vista.
- El encargo pide "Desde 360 px de ancho, sin desplazamiento horizontal".

**Se espera:** una regla de corte de palabras para burbujas, respuestas y resultado del revisor. Verificable: con un enlace de 120 caracteres, la página sigue midiendo 360 px y el texto se lee completo.

### F-06. Hay cambios de texto y de comportamiento sin declarar
**Gravedad:** alta

**Evidencia:** el encargo dice "Se conservan los textos" y "solo cambia cómo se ve". Lo siguiente no está en las secciones 9 y 10, donde se piden los permisos:

| Cambio | Dónde |
|---|---|
| "Progreso general" y "2 de 6 completadas (33%)" pasan a "2 de 6 lecciones" | P:370 contra `curso/page.tsx` 70–73 |
| "4 min de lectura" pasa a "4 min" | P:391–400 contra `LessonCard.tsx` 65 |
| En celular el encabezado deja de quedarse fijo | P:375 contra `Navbar.tsx` |
| En celular el chat pierde su desplazamiento propio; en una plática larga hay que subir toda la página para llegar a "Limpiar chat" y al selector | P:326 |

El orden del avance en inicio sí está como supuesto (P:479), pero la sección 6, la 8 y la muestra lo dan por hecho.

**Se espera:** conservar los textos tal cual. Los cambios de comportamiento van en una sola lista de decisiones para el dueño, con la alternativa de dejarlos como hoy, y la muestra debe señalarlos.

### F-07. El foco desaparece cuando ya hay una foto cargada
**Gravedad:** alta

**Evidencia:**
- P:310 pinta el contorno en la etiqueta (`peer-focus-visible:[&_label]`). En `QuoteForm.tsx` (188–198) la etiqueta solo existe sin foto, pero el campo oculto (179–186) sigue recibiendo el foco.
- Comprobado en `/revisor` con una foto: hay 0 etiquetas. Con Tab, el foco cae en un campo de 1×1 px sin contorno visible, y luego pasa a "Quitar foto".
- Ya ocurre hoy, pero la propuesta presenta el foco de la foto como resuelto. El encargo pide "Foco visible con teclado".

**Se espera:** definir el foco para vacía, optimizando, lista y error. Verificable: al recorrer `/revisor` con Tab, con foto y sin foto, cada parada muestra un contorno.

---

## Medias

### F-08. El añil y los neutros quedan cerca del azul y gris originales, y no se dice
**Gravedad:** media

**Evidencia:** con la misma fórmula y escala de la propuesta (menos de 12 se confunde, más de 17 es clara):

| Color propuesto | Color original | Distancia |
|---|---|---|
| `principal` #2A2787 | azul #1D4ED8 | 16 |
| `principal` | blue-800 / blue-900 | 9 / 4 |
| `principal` | indigo-800 / indigo-900 | 6 / 2 |
| `suave` | slate-200 / indigo-50 | 1 / 3 |
| `tinta-suave` | slate-600 | 3 |
| `borde`, `borde-fuerte`, `apagado` | slate-200, slate-500, slate-200 | 4, 4, 2 |

La tabla de P:80 castiga solo a B por acercarse "al azul que se quiere quitar". B está a 12 de ese azul y A a 16: ninguna llega a 17. En curso, tutor y revisor, con poco rosa a la vista, quedan botones añil sobre gris lavanda. El encargo pide que no queden restos del azul y gris.

**Se espera:** declarar estas distancias, y ajustar los tonos o justificar por qué no se verán como el estilo anterior, con una vista de formulario o plática sin muro.

### F-09. `acento-suave` casi no se distingue del fondo de peligro
**Gravedad:** media

**Evidencia:**
- Distancia entre `acento-suave` y `peligro-suave`: **2 / 2 / 2 / 0** (normal, protanopía, deuteranopía, tritanopía). Contra `bien-suave`: 5 / 3 / 2 / 5. La propuesta no lo declara.
- Se usa en el tip de la lección (P:141), en el hover de filas (P:291) y en el hover de opciones del quiz (P:340), donde `peligro-suave` significa "incorrecta".
- En Tailwind 3 el hover puede quedarse pegado tras tocar en un celular, justo antes de calificar.

**Se espera:** que tip, hover y respuesta incorrecta se distingan por el fondo, con distancia mayor de 12, o que el hover y el tip no usen rosa claro.

### F-10. Faltan estados por definir
**Gravedad:** media

**Evidencia:** recorrido de cada componente contra la sección 5.

| Estado | Qué pasa hoy | Hueco |
|---|---|---|
| Límite de consultas (429, "Espera N segundos") y fallo de verificación (401) | Lo devuelven las tres API | Se ve como un error grave cualquiera |
| Botón cargando | `disabled` en `QuoteForm.tsx` 242 y `ChatWindow.tsx` 309 | P:278 dice "conserva su color"; P:277 lo pone gris |
| Ideas, sugerencias y decisiones mientras se envía | Deshabilitadas (`MechanicChat.tsx` 258, 329, 339, 349) | Sin diseño |
| Error al decidir | Sale dentro de la plática (233–240), lejos de los botones | Contradice P:454, "el estado cerca de lo que describe" |
| Enviar en el simulador, en celular | Comprobado: 1 botón sin nombre accesible | No se menciona |
| Resultado del revisor sin semáforo o sin veredicto | `QuoteReport.tsx` 48 y 56 | Sin diseño |
| Resultado del simulador sin perfil de honestidad | El código oculta la etiqueta (`FeedbackSummary.tsx` 34) | No se menciona |
| Lección o escenario inexistente | Página 404 en inglés, sobre blanco y sin muro | P:286 dice "todas las páginas" |
| Botón de foto mientras se optimiza | Sigue visible y activo (`QuoteForm.tsx` 188–198 y 226) | P:311 define el aviso, no el botón |
| "Reiniciar avance" | Ventana del navegador (`curso/page.tsx` 27) | No se dice si se queda |
| Avance antes de leer lo guardado | Se muestra vacío | Definido para los tramos, no para etiquetas ni paradas |

**Se espera:** una fila por estado con su diseño, o la nota "se queda como hoy". Los textos nuevos van a la sección 9.

### F-11. "Mejor puntaje" sale en verde aunque no se haya aprobado
**Gravedad:** media

**Evidencia:** P:347 usa `bien-suave` siempre, y `MiniQuiz.tsx` (90–95) muestra la etiqueta con cualquier puntaje guardado, también 0/3 y 1/3. Contradice P:349, que pone "Por repasar" en amarillo.

**Se espera:** verde solo con puntaje aprobatorio; neutro o "por repasar" en los demás. Verificable con 0/3, 1/3, 2/3 y 3/3.

### F-12. El camino del curso no cubre el avance salteado
**Gravedad:** media

**Evidencia:**
- Las lecciones se pueden completar en cualquier orden. P:400 dice "`principal` hasta donde se avanzó", sin decir qué pasa si están hechas la 1 y la 4.
- Una lección puede ser actual y completada; hoy gana "Completada" (`LessonCard.tsx` 70–79). La propuesta no lo define.
- Sin haber empezado, la lección 1 ya es la actual (`progress.ts`), así que aparecerá "En curso".
- Los tramos cuentan cantidad y el camino marca posición: con la 1 y la 4, uno llena los tramos 1 y 2 y el otro, no.

**Se espera:** definir y dibujar cuatro casos: sin empezar, 1 y 4 hechas, actual ya completada y 6 de 6.

### F-13. El rosa y el añil significan dos cosas
**Gravedad:** media

**Evidencia:**
- El rosa marca la sección actual (P:140) y la lección en curso (P:400), y también es adorno en todas las fichas de tablero y simulador. En el camino, ficha rosa significa "aquí vas"; en el tablero no significa nada.
- P:138 prohíbe `principal` en texto que no se toca, pero P:293 lo usa en la etiqueta "En curso", que no se toca.
- Las HIG piden no usar un mismo color para significados distintos ([Color](https://developer.apple.com/design/human-interface-guidelines/color#Best-practices)); la propia propuesta cita esa pauta (P:442).

**Se espera:** que "actual" tenga una señal que no se repita en el adorno y que la regla de `principal` se cumpla también en 5.3.

### F-14. La muestra enseña pantallas que no existirán y omite la primera vista real
**Gravedad:** media

**Evidencia:**
- "Platicando" y "Emergencia" no llevan muro y muestran el encabezado arriba. Según P:286 todas lo llevan, y según P:375 el encabezado no se queda fijo: esa combinación no puede ocurrir.
- Los marcos de celular del tutor no llevan el pie.
- El campo aparece al final del marco, sin explicar que va fijo. La primera vista real a 360×640 (muro, selector y campo, sin saludo) no se enseña.
- La muestra numera 1, 2 y 3; la propuesta usa A, B y C.

**Se espera:** marcos tomados de una pantalla posible, al menos uno a 360×640 recién abierto, una nota breve en lenguaje sencillo donde algo queda fijo y los mismos nombres en ambos documentos.

### F-15. La comparación de las 3 opciones no es pareja
**Gravedad:** media

**Evidencia:**
- La introducción promete "el mismo pedazo de tu página". La opción 1 muestra el carro y una herramienta; la 2 y la 3 muestran cuatro herramientas y ningún dibujo.
- Solo la 1 tiene inicio y tutor completos. Lo pide el encargo, pero no se advierte a quien elige.
- "Con prisa", "Con nervios" y "Personalidad" (P:73–77) son opinión y se presentan igual que las medidas.
- El castigo por azul se aplica solo a B (ver F-08).

**Se espera:** el mismo contenido en los tres fragmentos, separar lo medido de lo opinado y el mismo criterio de cercanía al azul para las tres.

### F-16. Presionar una fila casi no se nota
**Gravedad:** media

**Evidencia:** P:291 cambia el fondo a `suave`: 1.21:1 contra `superficie`. En computadora se pasa de hover a presionada con 1.02:1 y distancia 3. Las filas no llevan la escala de los botones. En el celular es la única respuesta al toque, y el encargo pide respuesta visible a cada acción.

**Se espera:** una señal que no dependa solo de ese cambio de fondo, visible en una captura a 360 px con la fila presionada.

### F-17. El glosario fijo tendrá su propio desplazamiento en computadoras comunes
**Gravedad:** media

**Evidencia:**
- P:402 limita el alto a `100vh − 7rem`: 608 px en una pantalla de 720. El glosario real, a 300 px de ancho, mide 721 px con letra de 15 px y 815 con 17 en la lección 1; en la 5, 809 y 938.
- Las HIG piden evitar un desplazamiento dentro de otro con la misma dirección y mostrar que hay más contenido ([Scroll views](https://developer.apple.com/design/human-interface-guidelines/scroll-views)). No se define ninguna señal.
- `tabIndex={0}` vale para todos los anchos: en celular agrega una parada de teclado sin uso.

**Se espera:** que los cuatro términos quepan a 1280×720 sin desplazamiento propio, o que no quede fijo cuando no quepa. Ninguna parada de teclado extra en celular.

### F-18. Quedan huecos para programar
**Gravedad:** media

**Evidencia:**
- `text-portada`, `text-pagina`, `text-apoyo` y `text-fila` no existen en la configuración: al compilar no generan CSS. P:98 solo declara colores nuevos.
- P:317 cambia el chat a dos columnas desde 1024, pero la muestra cambia todo a 768 (M:182). Nadie enseña cómo se ve entre 768 y 1023.
- 5.5 vale para "tutor y mecánico", pero el mecánico no tiene selector de lección: falta decir si lleva dos columnas y qué va a la izquierda.
- No se define el estilo de "Anterior" y "Siguiente" antes de aprobar el quiz.
- En la foto, el aviso va "antes" (P:309), sin decir si antes del título o del botón.

**Se espera:** dónde y con qué valores se crean los estilos de texto, una tabla de quiebres por componente y respuesta a los otros tres puntos.

### F-19. El sello de Netlify sigue sin resolverse y ahora estorba más
**Gravedad:** media

**Evidencia:**
- El encargo exige que no tape el menú inferior ni el botón de enviar. P:481 lo deja para después, con una variable que nadie usa todavía.
- Netlify lo coloca en la esquina inferior derecha ([documentación](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/)). El botón de enviar pasa a estar siempre ahí: x ≈ 298 a 348, y ≈ 519 a 569 a 360×640. Hoy solo coincide al llegar al final del chat.
- La misma página dice que los equipos gratuitos creados antes del 30 de octubre de 2026 pueden apagarlo en la configuración del proyecto, sin volver a publicar. La propuesta no menciona esa opción.

**Se espera:** preguntar al dueño si quiere y puede apagarlo. Si se queda, dejar escrita la regla de `--hueco-sello` en menú, campo y pie, y una comprobación en la vista previa con medidas.

### F-20. El menú superior se parte en dos renglones a 768 px
**Gravedad:** media

**Evidencia:** en la muestra a 768 px, "Tutor IA" y el lema del encabezado ocupan dos renglones; caben desde 784. Hoy a 768 px todo cabe en uno (enlaces de 44 px de alto y lema de 16). El ancho de 768 es uno de los tres que pide revisar el encargo.

**Se espera:** a 768 px, cada enlace del menú y el lema en un solo renglón.

### F-21. El semáforo real repetirá el veredicto y el emoji
**Gravedad:** media

**Evidencia:**
- La muestra enseña "Precio razonable" y una frase limpia. La API devuelve el veredicto con todo incluido: "🟢 Precio razonable: El precio está…" (`detectSemaphore` en `api/revisor/route.ts`).
- Con una respuesta simulada en ese formato, el resultado dice "Precio razonable" tres veces: título, veredicto y final del análisis. Con el diseño nuevo se suman las luces dibujadas junto al emoji.
- P:244 dice que los emojis de la IA "no se tocan", y P:353 no aclara el caso.

**Se espera:** decir cómo se presenta el veredicto tal como llega, sin tocar la detección, y que la muestra use una frase con el formato real para los tres colores.

---

## Bajas

### F-22. Citas de las HIG inexactas u omitidas
**Gravedad:** baja

**Evidencia:**
- [Materials](https://developer.apple.com/design/human-interface-guidelines/materials): P:448 dice "translucidez para navegación, no para contenido". Eso aplica a Liquid Glass; los materiales estándar sí se contemplan en la capa de contenido.
- [Accessibility](https://developer.apple.com/design/human-interface-guidelines/accessibility): recomienda unos 12 pt alrededor de controles con borde y 24 sin borde. La propuesta usa 10 a 12 (P:227).
- [Progress indicators](https://developer.apple.com/design/human-interface-guidelines/progress-indicators): pide mantener el indicador en movimiento. P:259 detiene la rueda con movimiento reducido y no define una alternativa.
- [Branding](https://developer.apple.com/design/human-interface-guidelines/branding): pide no repetir el logo sin necesidad. P:319 lo pone en cada respuesta del tutor.
- [Generative AI](https://developer.apple.com/design/human-interface-guidelines/generative-ai): no se cita, aunque tres herramientas usan IA.

**Se espera:** corregir la cita de Materiales y aplicar o justificar las otras cuatro.

### F-23. Reglas internas que se contradicen
**Gravedad:** baja

**Evidencia:**
- P:229: "un elemento dentro de otro siempre tiene la esquina más chica". La burbuja (18) y la emergencia (16) van dentro del chat (16).
- P:294: "nunca un marco dentro de otro marco". Desde 768 px, emergencia y error llevan borde dentro del marco del chat.

**Se espera:** ajustar las reglas o anotar las excepciones.

### F-24. La silueta del botón deshabilitado se ve menos que hoy
**Gravedad:** baja

**Evidencia:** P:20 critica el botón deshabilitado actual por su 1.48:1. El nuevo `apagado` da 1.30:1 sobre `superficie` y 1.22:1 sobre `fondo`. Su texto sí mejora, a 4.69:1. WCAG no exige contraste en controles deshabilitados.

**Se espera:** una silueta no más débil que la actual, o quitar la mejora del diagnóstico.

### F-25. Medidas distintas entre muestra y propuesta
**Gravedad:** baja

**Evidencia:**

| Elemento | Muestra | Propuesta |
|---|---|---|
| Separación del foco en campos | 1 px (M:158) | 2 px (P:265) |
| Foco interior de fila | −5 px (M:120) | −4 (P:291) |
| Separación de opciones del quiz | 8 px (M:229) | 10 a 12 px (P:227) |
| Botón discreto | "Reiniciar avance" con subrayado rosa; "Limpiar chat" sin subrayado | No menciona subrayado |

El subrayado rosa no se vería sobre el muro rosa, donde va "Reiniciar avance" en el curso.

**Se espera:** un solo valor en ambos documentos y una regla de subrayado que sirva sobre el muro.

### F-26. Los marcos de computadora no se leen en un celular
**Gravedad:** baja

**Evidencia:** con la muestra abierta a 360 px, los marcos de computadora se reducen a cerca de 0.28 de su tamaño y el texto es ilegible.

**Se espera:** poder ampliarlos o recorrerlos, o un aviso de abrir esa parte en computadora.

### F-27. Faltan pares de color prohibidos
**Gravedad:** baja

**Evidencia:** sobre `acento`, `tinta-suave` da 4.03:1 y `apagado-texto` 3.30:1; no llegan a 4.5. La propuesta no los usa, pero tampoco los prohíbe, y el muro rosa estará en todas las páginas con textos de apoyo y botones que pueden deshabilitarse.

**Se espera:** una línea que los prohíba sobre `acento` y diga qué usar en su lugar.

### F-28. El contorno de foco del menú inferior se sale de la pantalla
**Gravedad:** baja

**Evidencia:** por cálculo. Los enlaces terminan justo en la orilla (y = 640 de 640), y un contorno de 3 px separado 2 px necesita 5 px más abajo. El lado inferior no se vería; los otros tres, sí.

**Se espera:** contorno interior en ese menú, como en las filas, con los cuatro lados visibles.

---

## Comprobado sin falla

- Contrastes declarados: coinciden con el recálculo (±0.01).
- Distancias declaradas entre añil, rosa y semáforo, incluidos sus dos límites en tritanopía.
- Texto inactivo del menú translúcido: 6.61:1 en el peor caso.
- Sin desplazamiento horizontal de la muestra a 360, 768 y 1280 px.
- Controles de 44 px o más en los marcos de celular de la muestra; pestañas de 70 × 60 a 360 px.
- Muestra sin errores de consola.
- El campo fijo sí se fija en el tutor, y la página del tutor abre arriba con el marcador oculto.
- Las clases arbitrarias de Tailwind citadas compilan en la versión instalada, y los íconos existen en la versión de `lucide-react`.
- La rejilla de la lección con glosario a la derecha acomoda bien las secciones a 1280 px.
- Las demás pautas de las HIG citadas en la sección 8 corresponden a su texto publicado.
- Las tres direcciones son distintas entre sí en forma, letra y estructura, y ninguna copia iOS.

---

## Qué se hizo

"P" es `propuesta.md` y "M", `muestra.html`; los números son secciones. **Regla aplicada:** solo cambia cómo se ve. Lo que cambiaba el orden, los textos o el funcionamiento salió del diseño base y está en P 9, "Decisiones para el dueño".

**Cómo se comprobó.** "Sitio local" quiere decir la web actual con los estilos propuestos aplicados en memoria y respuestas de la IA simuladas, sin tocar `src/` ni hacer consultas reales, a 360×640, 360×560, 640×360 y 360×640 con texto al 200 %. Falta repetirlo con el diseño ya construido.

| ID | Estado | Qué cambió y dónde | Cómo se comprobó |
|---|---|---|---|
| F-01 | Corregida | El marcador del chat se queda como hoy (P 5.5). "Analizando tus preguntas…" pasa a aviso flotante arriba del menú (P 5.12) y `scroll-padding` deja libres las barras (P 4.6) | Sitio local, decidiendo con 0 y con 1 pregunta, en los cuatro tamaños y a 768 y 1280 px: el aviso y luego el título quedan completos entre encabezado y menú |
| F-02 | Corregida | Se quitó el campo fijo en tutor, lección y simulador; se queda donde está hoy (P 5.5) | Búsqueda en P: no queda ninguna regla de campo fijo |
| F-03 | Corregida en parte | Sin campo fijo desaparecen los tapados que medía la falla. Se agregó espacio de desplazamiento para encabezado, menú y campos con foco (P 4.6). Ver el selector y el inicio del saludo al abrir `/tutor` **no se aplicó**: hoy la página baja sola y eso es funcionamiento (P 9, decisión 2) | Sitio local con Tab en inicio, curso, lección, tutor, revisor y escenario, en los cuatro tamaños: 0 controles tapados al terminar el desplazamiento. Sin probar: teclado de un teléfono real |
| F-04 | Corregida | Filas con `flex flex-wrap`: el texto baja completo cuando no cabe (P 4.2). Misma regla en M | M a 360, 768 y 1280 px, al 100 y 200 %, midiendo cada renglón contra su contenedor: 0 textos cortados |
| F-05 | Corregida | La lista conserva su desplazamiento propio. Regla para partir palabras largas en burbujas, respuestas, resultados y nombre de la foto (P 4.2) | Sitio local a 360 px con un enlace de 129 caracteres en pregunta y respuesta: la página mide 360 px y el enlace se lee completo |
| F-06 | Corregida | Volvieron "Progreso general", "2 de 6 completadas (33%)" y "4 min de lectura", el encabezado fijo y el orden actual del inicio (P 5.10, 5.11 y 6; M). Las ideas de cambio, en una sola lista (P 9) | Comparación de P y M con los textos de `src/` |
| F-07 | Corregida | Contorno en el contenedor que sigue al campo oculto, definido para vacía, optimizando, lista y error; `aria-label` cuando hay foto (P 5.4). Dibujado en M | Sitio local con Tab en `/revisor`: contorno de 3 px alrededor del botón sin foto y del panel con foto |
| F-08 | Corregida | Añil hacia el violeta: `principal` #2D1C7B y `principal-fuerte` #1A0F52; neutros malva. Distancias declaradas para las tres opciones con el mismo criterio (P 3 y 4.1) | Recalculado con código: 18.9 del azul #1D4ED8 y 19.3 como mínimo del semáforo (normal, protanopía y deuteranopía). Sigue cerca de blue-900 (7.2) e indigo-900 (4.2), y así se declara. Capturas de M |
| F-09 | Corregida | `acento-suave` se eliminó. El hover del quiz solo cambia el borde; tip y presionado usan malva, no rosa (P 4.1, 5.3 y 5.7) | Distancia recalculada: `suave` contra `peligro-suave`, 3. Los fondos muy claros no llegan a 12, así que se tomó la segunda salida de la falla y ningún estado depende solo del fondo |
| F-10 | Corregida | Una fila por estado, con su diseño o "se queda como hoy" (P 5.13). El botón de enviar del simulador recibe nombre. La página 404 en español es la decisión 5 | Los once estados de la falla, cotejados uno por uno con el código |
| F-11 | Corregida | Verde solo con 2/3 y 3/3; neutro con 0/3 y 1/3 (P 5.3 y 5.7; M) | M muestra los cuatro puntajes; coincide con el mínimo aprobatorio del código |
| F-12 | Corregida | Cada parada muestra su propio estado y la línea es neutra; tabla de casos (P 5.10) | Los cuatro casos están dibujados en M |
| F-13 | Corregida | "Aquí vas" es una ficha añil oscuro con dibujo rosa, al revés del adorno. "En curso" va en blanco sobre `principal-fuerte` (P 4.1, 5.3 y 5.11; M) | Capturas de menús y camino en M; dibujo contra ficha, 9.20:1 |
| F-14 | Corregida | Tres celulares de 360×640 que se desplazan como la página real, con muro, pie, barras fijas y plática; el primero está recién abierto. Nombres A, B y C en ambos documentos (M) | Capturas de M. Al abrir, la vista es la de hoy: final de la plática, no el título |
| F-15 | Corregida | Mismo título, botones, carro, cuatro herramientas y semáforo en las tres. "Lo que medí" y "Mi opinión" van aparte, y se avisa que solo A tiene páginas completas (P 3; M) | Lectura de los tres fragmentos; medidas calculadas con código |
| F-16 | Corregida | Al presionar: fondo malva, raya añil de 6 px a la izquierda y flecha que avanza (P 5.3; M) | Captura de M a 360 px con la fila presionada. La raya contra el fondo da 10.85:1 |
| F-17 | Corregida | Glosario a 15 px, sin desplazamiento propio ni parada de teclado. Solo se queda a la vista desde 840 px de alto; a 1280×720 baja con la página (P 6) | Los seis glosarios medidos a 300 px de ancho: de 600 a 715 px |
| F-18 | Corregida | Bloques completos de `tailwind.config.ts` y `globals.css` (P 4.6), cambios por ancho (P 4.7), mecánico de una columna, "Anterior" y "Siguiente" siempre secundarios, aviso de foto entre título y botón | Los bloques se compilaron con el Tailwind instalado, sin avisos; las clases citadas generan CSS |
| F-19 | Corregida en parte | Regla de `--hueco-sello` en menú, pie, foco y aviso flotante, y prueba con medidas (P 5.11). Cómo apagarlo: decisión 6 | Lectura de la documentación de Netlify. **Falta** medirlo en la vista previa: el sello no aparece en local |
| F-20 | Corregida | Menú superior compacto de 768 a 1023 px (P 4.7; M) | M a 768 px: cada enlace mide 44 px de alto y el lema 17, un renglón cada uno |
| F-21 | Corregida | El título sale sin emoji junto a la luz; debajo, solo la frase; el análisis omite las dos líneas repetidas. Funciones exactas en P 5.8; `detectSemaphore` no cambia. M parte del formato real en los tres colores | Funciones probadas con la búsqueda real de la API y ocho formatos de respuesta, incluidos sin título, sin frase y sin semáforo |
| F-22 | Corregida | Cita de Materiales corregida; 12 px entre controles con orilla; símbolo solo en el saludo; IA generativa citada (P 4.3, 5.5 y 8). La rueda detenida con movimiento reducido se justifica: lo pide el encargo y la acompaña un texto (P 4.5) | Comparación con los textos publicados de las HIG |
| F-23 | Corregida | Excepciones de esquinas y marcos anotadas (P 4.3) | Lectura de P |
| F-24 | Corregida | `apagado` #D4C5D8 (P 4.1) | 1.64:1 sobre blanco y 1.55:1 sobre `fondo`; hoy, 1.48:1 |
| F-25 | Corregida | Foco a 2 px, en filas a −4 px, 12 px entre opciones y subrayado del color del texto (P 4.3, 5 y 5.1; M) | Comparación de valores en ambos documentos |
| F-26 | Corregida | En pantallas chicas los marcos de computadora se ven más grandes y se recorren de lado, con una indicación (M) | Captura de M a 360 px, sin ensanchar la página |
| F-27 | Corregida | Sobre el muro solo van `tinta`, `principal` y `principal-fuerte`; se explica qué usar en su lugar (P 4.1) | `tinta-suave` sobre `acento`: 4.09:1, prohibido |
| F-28 | Corregida | Contorno interior de −3 px en el menú inferior (P 5; M) | Cálculo: el contorno queda completo dentro del enlace |

**Cuenta final:** 26 corregidas y 2 en parte (F-03 y F-19). Ninguna alta o media quedó sin atender.
