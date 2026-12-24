# Propuesta de diseño: "Habla con tu Mecánico" con base en las Apple HIG

Muestra visual: [`muestra.html`](muestra.html) (se abre con doble clic, sin internet).
Alcance: solo apariencia. Nada de esta propuesta toca `src/app/api/`, `src/lib/`, `src/content/`, `next.config.ts` ni `netlify.toml`.

**En corto:** recomiendo la dirección **A. Rótulo de barrio**. Conserva la letra pintada, el carro y el tablero de servicios que ya existen, pero cambia vino y salmón por **añil y rosa mexicano claro**, porque los actuales se confunden con el rojo y el amarillo del semáforo. La personalidad se concentra arriba de cada página; donde se lee, se escribe y se decide, todo es blanco y tranquilo.

**Regla que manda:** solo cambia cómo se ve. El orden de las secciones, los textos, lo que se queda fijo y la forma de desplazarse del chat se quedan como hoy. Lo que valdría la pena cambiar está aparte, en la sección 9, y no forma parte del diseño base ni de la muestra.

---

## 1. Diagnóstico de lo actual

Revisado en el navegador a 360 y 1280 px (inicio también a 768) y en el código. Ninguna página se desborda ni marca errores de consola.

| # | Qué pasa hoy | Evidencia | Por qué importa |
|---|---|---|---|
| 1 | Hay dos diseños en la misma web | Inicio, menú y pie usan rótulo; las otras 5 pantallas usan tarjetas blancas con azul, índigo y gris | Parece que uno cambió de sitio al tocar "Tutor" |
| 2 | Vino y salmón se confunden con el semáforo | Distancia de color¹: vino contra rojo oscuro de aviso, **7.6**; salmón contra amarillo, **10.6**, y **7** con deuteranopía | En esta web, rojo y amarillo significan algo |
| 3 | El color delata la respuesta del simulador | "Autorizar" va en verde, "solo lo comprobado" en azul y "rechazar" en rojo | Da a entender que aceptar todo es lo correcto |
| 4 | Las categorías usan colores del semáforo | Frenos en rojo, Batería en amarillo, Check Engine en verde | Un mismo color significa dos cosas |
| 5 | Botones y campos poco visibles | Texto del botón deshabilitado 1.48:1, borde de campo 1.48:1, texto de ejemplo 2.56:1 | Dentro del taller o al sol casi desaparecen |
| 6 | Zonas táctiles chicas | Select 38 px, "Limpiar chat" 36, "Probar con ejemplo" 36, "Volver" 40, quitar foto 40, ideas del simulador 30 | Mínimo del encargo: 44 px |
| 7 | Texto chico en lo importante | Avisos, etiquetas y cotización a 12 px | Es justo lo que la persona vino a leer |
| 8 | Tarjeta dentro de tarjeta | En lección y tutor hay hasta 3 marcos anidados; a 360 px el texto pierde unos 80 px de ancho | Alarga la página sin dar jerarquía |
| 9 | Títulos con negrita falsa | `font-bold` o `font-extrabold` sobre Lilita One, que solo existe en peso 400 | La letra se ve empastada |
| 10 | El foco del teclado desaparece con una foto cargada | En `/revisor`, el campo oculto recibe el foco y no hay nada que lo muestre | Quien usa teclado se pierde |
| 11 | "Mejor puntaje" sale en verde con cualquier resultado | `MiniQuiz.tsx` pinta igual 0/3 que 3/3 | El verde deja de significar "bien" |

¹ Distancia perceptual en OKLab × 100, calculada con código para visión normal y simulación de daltonismo (matrices de Machado, severidad total). Como referencia de trabajo, abajo de 12 la considero confundible y arriba de 17, clara. Es un criterio mío, no una norma. En los tonos muy claros los números siempre son chicos, porque todos están cerca del blanco.

---

## 2. Referencias revisadas

Abiertas en ancho de celular el 23 de diciembre de 2026.

| Referencia | Qué tomo | Qué evito |
|---|---|---|
| [Banxico Educa](https://educa.banxico.org.mx/) (finanzas para principiantes, México) | Un bloque de color pleno con una frase clara y opciones dichas en primera persona | Mezclar muchos colores fuertes seguidos y texto grande sin jerarquía |
| [Nu México](https://nu.com.mx/) | Un solo color propio, un mensaje y una acción por pantalla | Que la imagen de marca ocupe casi toda la primera pantalla |
| [Autolab](https://autolab.com.co/) (talleres, Colombia) | Empezar por "¿Qué necesita tu vehículo?", desde la necesidad de la persona | Verde como color de marca (aquí significa "bien"), banners y cifras compitiendo con el título |
| [Autocosmos México](https://www.autocosmos.com.mx/) | Filas de ícono, título y una línea: se escanean rápido | Carrusel, mayúsculas y texto chico sobre fotos |
| [Kavak México](https://www.kavak.com/mx) | Acciones con verbos simples y grandes | Rojo para promociones, muchas tarjetas y botones flotantes |
| [Duolingo en español](https://es.duolingo.com/) | Una acción principal y una secundaria muy distintas entre sí | Mayúsculas en botones y tono infantil: aquí hay dinero y seguridad de por medio |

No las uso porque no cargaron o bloquearon la visita: PROFECO, CONDUSEF, RepairPal y Consumer Reports.

---

## 3. Tres direcciones

### A. Rótulo de barrio (recomendada)
Fachada pintada a mano: letra gorda con sombra, muro rosa, línea blanca y guardapolvo añil. El muro aparece en la cabecera de **todas** las páginas; debajo, superficies blancas, listas y pocas líneas.
- **Colores:** añil `#2D1C7B`, añil oscuro `#1A0F52`, rosa `#F5A8CC`, cal `#FCF7F9`, malva claro `#F0E3F2`.
- **Letra:** Lilita One (título de página) y Asap (todo lo demás). Ya están instaladas.
- **Estructura:** muro, tablero de servicios y listas.

### B. Señal de carretera
Letrero azul de servicios: lámina de color pleno con filo blanco, pictogramas de 52 px y muy pocas palabras, en cuadrícula de señales.
- **Colores:** azul señal `#0B4A8F`, azul noche `#072F5F`, blanco, gris `#EEF2F5`, asfalto `#14202C`.
- **Letra:** Overpass, inspirada en letreros viales.
- **Estructura:** cada opción es una señal cuadrada.

### C. Nota de taller
La nota con copias del mostrador: papel, renglones, columna de íconos y hojas rosa y azul asomándose.
- **Colores:** tinta negra `#232327`, morado de sello `#6B2C8A`, papel, copia rosa `#F3CFDB`, copia azul `#C9DCEE`, mostrador `#DFE3E6`.
- **Letra:** Zilla Slab en títulos y letra del sistema en texto.
- **Estructura:** todo es un documento con renglones; casi sin esquinas redondas.

### Lo medido

Mismas fórmulas y mismo criterio para las tres. El color principal es el del botón más importante.

| Medida | A. Rótulo de barrio | B. Señal de carretera | C. Nota de taller |
|---|---|---|---|
| Color principal | `#2D1C7B` | `#0B4A8F` | `#232327` |
| Distancia menor a los seis tonos del semáforo (visión normal, protanopía y deuteranopía) | **19.3** | 17.3 | 9.4 |
| La misma, con tritanopía | 9.6 | 4.7 | 15.4 |
| Distancia a azul del botón original, #1D4ED8 | 18.9 | 11.8 | 31.1 |
| Distancia a blue-800, #1E40AF | 11.8 | 5.9 | 24.0 |
| Distancia a blue-900, #1E3A8A | 7.2 | 4.2 | 17.8 |
| Distancia a indigo-800, #3730A3 | 8.3 | 7.7 | 22.0 |
| Distancia a indigo-900, #312E81 | 4.2 | 7.7 | 16.3 |
| Contraste de la letra blanca sobre el botón | 13.42:1 | 8.78:1 | 15.65:1 |
| Contraste del texto sobre blanco | 17.31:1 | 16.50:1 | 15.65:1 |
| Letras nuevas por agregar | Ninguna | 1 | 1 |
| Piezas ya construidas que se conservan (letra, carro, símbolo, tablero, guardapolvo, tramos) | 6 de 6 | 2 de 6: carro y símbolo | 2 de 6: carro y símbolo |

La C queda baja en la primera fila porque su tinta casi no lleva color: con protanopía se acerca al rojo oscuro. La B no llega a 17 contra el azul original porque su idea *es* un azul de señal.

### Lo que opino

Esto es criterio de diseño, no medición.

| Criterio | A. Rótulo de barrio | B. Señal de carretera | C. Nota de taller |
|---|---|---|---|
| Cómo se siente | Cercano, de barrio | Oficial, directo | Serio, documental |
| Con prisa | Bien: una acción principal y lista clara | **Muy bien**: pictogramas | Regular: hay que leer |
| Con nervios | **Muy bien**: baja la tensión | Bien: ordena | Regular: recuerda a un cobro |
| Personalidad | **Alta** | Media: parecida a gobierno | Alta |
| Texto largo (lecciones, tutor) | Bien | Regular | **Muy bien** |
| Riesgo | El rosa puede no gustar | Se siente fría | Se siente trámite |

### Recomendación: A. Rótulo de barrio

- **Baja la guardia.** Quien abre esto en el taller suele sentir que no sabe. Un rótulo se siente del lado de la gente; una señal o una nota suenan a autoridad o a cobro.
- **Protege el semáforo.** Es el único mensaje que se debe captar en un segundo. Añil y rosa quedan fuera de la zona rojo, amarillo y verde también con daltonismo rojo-verde.
- **Deja atrás el azul original** y no lo cambia por otro parecido.
- **Cuesta menos y conserva la identidad** que ya está construida en inicio, menú y pie.
- **De B tomo** los pictogramas grandes en el tablero; **de C**, las listas con renglones en lugar de tarjetas sueltas.

La muestra enseña los tres estilos con exactamente el mismo contenido, pero solo la A tiene inicio y tutor completos. Si se elige B o C, primero se prepara su muestra completa.

---

## 4. Sistema de la dirección recomendada

### 4.1 Colores por uso

Se conservan los nombres de `src/app/globals.css` y `tailwind.config.ts`. **Nuevos:** `apagado` y `apagado-texto`. El bloque para copiar está en 4.6.

| Nombre | Hex | Para qué sí | Para qué no |
|---|---|---|---|
| `fondo` | #FCF7F9 | Fondo general, "blanco cal" | |
| `superficie` | #FFFFFF | Donde se lee, se escribe y se elige | |
| `suave` | #F0E3F2 | Avance, tip y ejemplo de lección, opción elegida, hover y presionado | Avisos |
| `tinta` / `tinta-suave` | #211433 / #5E4F63 | Texto / texto de apoyo y ejemplos dentro de campos | `tinta-suave` sobre `acento` |
| `principal` | #2D1C7B | Botón principal, enlaces, foco, burbuja de la persona, opción elegida, tramos de avance, viñetas | Texto que no se puede tocar |
| `principal-fuerte` | #1A0F52 | Títulos, guardapolvo, pie, hover y presionado del botón; con dibujo rosa, "aquí vas" | |
| `acento` | #F5A8CC | Muro y ficha de ícono, siempre como adorno; dibujo dentro de la señal "aquí vas" | Texto sobre claro; señalar algo por sí solo |
| `borde` | #DECFE1 | Separadores decorativos | Orilla de un control |
| `borde-fuerte` | #836D8A | Orilla de campos, opciones y menú inferior | |
| `apagado` / `apagado-texto` | #D4C5D8 / #55485A | Botón y campo deshabilitados | |
| `bien`, `cuidado`, `peligro` | ver 4.6 | Semáforo, avisos, quiz y estados guardados | Categorías, decisiones, adorno |

En `-suave` va el fondo, en `-borde` la orilla y en `-fuerte` el texto. El amarillo pleno `cuidado` nunca se usa como texto ni como ícono sobre claro: solo como relleno con `tinta` encima, o como orilla sobre el pie oscuro. El rojo queda para peligro, respuesta incorrecta y campo con error.

**Señal de "aquí vas".** Ficha `principal-fuerte` con el dibujo en `acento`: el adorno al revés (ahí la ficha es rosa y el dibujo, añil). Marca la sección actual del menú y la lección en curso, siempre con texto en negrita o etiqueta y, en los menús, `aria-current`. No se usa para nada más.

**Sobre el muro (`acento`)** solo van `tinta`, `principal` y `principal-fuerte`. `tinta-suave` da 4.09:1 y no alcanza: el texto de apoyo del muro va en `tinta`. Un control deshabilitado sobre el muro lleva su propio fondo `apagado`.

**Contraste calculado (WCAG 2.x).** Meta: 4.5:1 en texto y 3:1 en bordes de controles, íconos y foco.

*Texto (4.5:1)*

| Color encima | Sobre | Contraste |
|---|---|---|
| `tinta` | `fondo` / `superficie` / `suave` / `acento` | 16.33 / 17.31 / 13.99 / 9.36 |
| `tinta-suave` | `fondo` / `superficie` / `suave` | 7.14 / 7.56 / 6.11 |
| `principal` | `superficie` / `fondo` / `suave` / `acento` | 13.42 / 12.66 / 10.85 / 7.26 |
| `principal-fuerte` | `superficie` / `fondo` / `suave` / `acento` | 17.01 / 16.05 / 13.75 / 9.20 |
| `superficie` | `principal` / `principal-fuerte` | 13.42 / 17.01 |
| `suave` | `principal-fuerte` | 13.75 |
| `apagado-texto` | `apagado` / `superficie` | 5.19 / 8.53 |

*Texto en estados (4.5:1)*

| Color encima | Sobre | Contraste |
|---|---|---|
| `tinta` | `bien-suave` / `cuidado-suave` / `cuidado` / `peligro-suave` | 15.33 / 15.69 / 9.26 / 14.74 |
| `bien-fuerte` | `bien-suave` / `superficie` | 7.98 / 9.02 |
| `cuidado-fuerte` | `cuidado-suave` / `superficie` | 7.71 / 8.52 |
| `peligro-fuerte` | `peligro-suave` / `superficie` | 8.17 / 9.60 |
| `superficie` | `peligro` | 5.67 |

*Bordes, íconos y foco (3:1)*

| Color encima | Sobre | Contraste |
|---|---|---|
| `borde-fuerte` | `superficie` / `fondo` / `suave` | 4.64 / 4.38 / 3.75 |
| `principal` | `superficie` / `fondo` / `suave` / `bien-suave` | 13.42 / 12.66 / 10.85 / 11.88 |
| `principal-fuerte` | `acento` | 9.20 |
| `acento` | `principal-fuerte` | 9.20 |
| `bien` | `superficie` / `fondo` / `bien-suave` | 5.38 / 5.08 / 4.76 |
| `bien-borde` | `bien-suave` / `superficie` | 3.02 / 3.41 |
| `cuidado` | `principal-fuerte` | 9.10 |
| `cuidado-borde` | `cuidado-suave` / `superficie` | 3.51 / 3.88 |
| `peligro` | `superficie` / `peligro-suave` | 5.67 / 4.83 |
| `peligro-borde` | `peligro-suave` / `superficie` / `fondo` | 3.39 / 3.98 / 3.76 |

`borde` no llega a 3:1 (1.48 sobre blanco) y por eso solo separa contenido; nunca marca un control. La silueta del botón deshabilitado da 1.64:1 sobre blanco y 1.55:1 sobre `fondo`; la actual da 1.48:1. WCAG no exige contraste ahí, pero su texto sí se lee: 5.19:1.

**Luces del semáforo** (caja `tinta`): roja `#E5392F` contra la caja 4.08:1 y con su ícono blanco 4.24:1; verde `#1B8A43`, 3.92:1 y 4.41:1; ámbar `#F0B400` con ícono `tinta`, 9.26:1. Luz apagada `#4A3D59`, decorativa. Estos valores solo existen dentro del componente `Semaforo`.

**Distancia al semáforo** (visión normal / protanopía / deuteranopía / tritanopía; más es mejor):

| | contra `bien` | contra `bien-fuerte` | contra `cuidado` | contra `peligro` | contra `peligro-fuerte` |
|---|---|---|---|---|---|
| Vino actual | 27 / 22 / 12 / 26 | 22 / 11 / 3 / 22 | 45 / 47 / 44 / 40 | 18 / 14 / 18 / 19 | 8 / 9 / 8 / 5 |
| Añil (`principal`) | 32 / 29 / 27 / 21 | 24 / 21 / 19 / 10 | 57 / 52 / 58 / 52 | 36 / 23 / 34 / 38 | 26 / 20 / 24 / 26 |
| Añil oscuro (`principal-fuerte`) | 35 / 34 / 31 / 29 | 24 / 23 / 21 / 17 | 63 / 58 / 63 / 59 | 40 / 25 / 38 / 43 | 28 / 18 / 26 / 29 |
| Salmón actual | 33 / 18 / 28 / 34 | 42 / 31 / 40 / 42 | 11 / 9 / 7 / 5 | 25 / 29 / 23 / 21 | 37 / 40 / 37 / 33 |
| Rosa (`acento`) | 38 / 26 / 31 / 36 | 46 / 37 / 43 / 46 | 20 / 19 / 18 / 3 | 31 / 37 / 29 / 28 | 42 / 46 / 41 / 39 |

Dos límites conocidos, ambos en tritanopía (poco frecuente): rosa contra `cuidado` (3) y añil contra `bien-fuerte` (10). Por eso el rosa nunca comunica un estado y todo estado lleva ícono y texto.

**Fondos claros.** `suave` y `peligro-suave` son tan claros que su distancia es de apenas 3 (3 / 3 / 3 / 2); con `bien-suave`, 5 (5 / 5 / 4 / 4). Por eso ningún estado se apoya solo en el fondo: la respuesta incorrecta lleva además borde rojo de 2 px, `CircleX` y peso 600; el hover del quiz no pinta fondo, y el tip lleva su ficha rosa y su título. Ninguna zona de apoyo usa rosa claro.

**Distancia al estilo azul y gris original** (visión normal):

| | #1D4ED8 | blue-800 | blue-900 | indigo-800 | indigo-900 |
|---|---|---|---|---|---|
| Añil (`principal`) | 18.9 | 11.8 | 7.2 | 8.3 | 4.2 |
| Añil oscuro (`principal-fuerte`) | 27.3 | 20.0 | 14.6 | 17.1 | 12.1 |
| Rosa (`acento`) | 40.1 | 43.8 | 46.6 | 45.3 | 47.8 |

El añil queda claro frente al azul que la gente veía en los botones (#1D4ED8). Sigue siendo pariente de los azules e índigos más oscuros de la paleta genérica, que en la web original casi solo aparecían en detalles y al pasar el cursor; lo separan la compañía del rosa y unos neutros propios. Los neutros dejaron el gris azulado (tono 255 a 257) y pasaron a un malva cálido (tono 317 a 322), entre el añil y el rosa del muro:

| Neutro | Gris original más parecido en uso | Distancia | Tono: original → nuevo |
|---|---|---|---|
| `suave` | slate-200 | 2 | 256° → 322° |
| `borde` | slate-200 | 6 | 256° → 321° |
| `borde-fuerte` | slate-500 | 5 | 257° → 318° |
| `tinta-suave` | slate-600 | 4 | 257° → 318° |
| `apagado` | slate-300 | 4 | 253° → 319° |
| `tinta` | slate-900 | 4 | 266° → 301° |

**Más contraste:** con `@media (prefers-contrast: more)`, `--borde` toma el valor de `--borde-fuerte` y `--tinta-suave` el de `--tinta`.

### 4.2 Tipografía

- **Lilita One** (400, `--font-rotulo`): solo el `h1` de cada página, el nombre de la web y el `h2` "¿Qué quieres hacer hoy?". Siempre con `font-normal`, sin `tracking-tight`.
- **Asap** variable (400 a 700, `--font-texto`): todo lo demás, incluidos los `h2` y `h3`.
- "¿Qué quieres hacer hoy?" lleva las clases `font-rotulo font-normal` a mano, porque la regla general de `h2` pasa a Asap 700.

| Estilo | Clases | Tamaño celular → desde 768 px | Interlineado | Peso | Uso |
|---|---|---|---|---|---|
| Portada | `text-portada md:text-portada-ancha` | 2.0625 → 3.375rem | 1.05 | Lilita | `h1` del inicio, con sombra pintada |
| Página | `text-pagina md:text-pagina-ancha` | 1.75 → 2.375rem | 1.1 | Lilita | `h1` de las demás páginas y "¿Qué quieres hacer hoy?", sin sombra |
| Sección | `text-seccion md:text-seccion-ancha` | 1.375 → 1.5rem | 1.25 | 700 | `h2` |
| Fila | `text-fila` | 1.1875rem | 1.25 | 700 | Título de fila, semáforo |
| Subtítulo | `text-subtitulo` | 1.125rem | 1.35 | 700 | `h3` de respuestas, pregunta del quiz, saludo |
| Cuerpo | `text-cuerpo` | 1.0625rem (17 px) | 1.55 | 400 | Lectura, chat, campos, botones (700) |
| Apoyo | `text-apoyo` | 0.9375rem (15 px) | 1.45 | 400 / 600 | Datos secundarios, ayudas, errores, glosario, pie |
| Nota | `text-nota` | 0.8125rem (13 px), tope de 16 px | 1.3 | 400 / 500 | Solo lema del encabezado y menú inferior |

Reglas: nada por debajo de 13 px. Renglones de 65 caracteres como máximo (`max-w-[62ch]`). Sin mayúsculas sostenidas. `text-wrap: balance` en títulos. Cifras y precios como vienen en el texto.

**Palabras largas.** Enlaces y nombres de archivo pueden venir sin espacios. Burbujas, respuestas de la IA, resultado del revisor, resultado del simulador y nombre de la foto llevan `[overflow-wrap:anywhere]`, y su contenedor flexible, `min-w-0`. Así el texto se parte y se lee completo sin ensanchar la página.

**Al 200 %:**
- Todo va en `rem`; las alturas son mínimas (`min-h`), nunca fijas, salvo el área de escribir.
- Las filas son `flex flex-wrap`: ficha fija y bloque de texto con `min-w-0 flex-1 basis-36`. Cuando el texto ya no cabe junto a la ficha, baja completo a otro renglón. No se usan rejillas de columna fija para texto.
- El texto de ejemplo del chat se ve entero: con el campo vacío, `placeholder-shown:h-auto placeholder-shown:[field-sizing:content]` lo hace crecer. Al 100 % no se nota. Un navegador sin esa función muestra solo los primeros renglones; el campo conserva su nombre para lectores de pantalla.
- Excepción: el nombre y el lema del encabezado y las etiquetas del menú inferior crecen hasta un tope (24 y 16 px) para que las barras fijas no se coman la pantalla. Las HIG aceptan que los títulos de pestañas no crezcan igual que el contenido. Con el zoom del navegador sí crecen.

### 4.3 Espacio, esquinas y elevación

- **Espacio (px):** 4, 8, 12, 16, 24, 32, 48. Márgenes laterales: 16 en celular, 32 desde 768. Entre secciones: 36 en celular, 52 en computadora.
- **Entre controles vecinos con orilla:** 12 px. Las filas de una lista (tablero, sugerencias, ideas) van pegadas y solo las separa una línea: cada una mide 44 px o más y ocupa todo el ancho, así que el espacio de seguridad queda dentro de la fila.
- **Ancho:** contenido 976 px; lectura 640 px.
- **Esquinas:** 4 tramo de avance · 8 etiqueta · 10 campo · 12 botón, opción, ficha y aviso · 16 grupo o panel · 18 burbuja (5 en la punta). Un control dentro de un grupo lleva una esquina menor que la del grupo. Excepciones a propósito: la burbuja, porque su forma es la que dice "esto lo dijiste tú", y la emergencia (16), que se trata como grupo propio.
- **Elevación:** no hay sombras grises. Tres niveles: 0, sobre el fondo; 1, `superficie` con línea `borde` de 1 px; 2, menús fijos con línea y desenfoque. El tablero es el único con marco `principal` de 2 px.
- **Marcos anidados:** el contenido no lleva un marco decorativo dentro de otro. Sí pueden llevar orilla los controles y los mensajes de estado (emergencia y errores), porque ahí la orilla informa.
- **Desenfoque:** solo en el menú inferior y el encabezado de computadora: blanco al 94 % con `backdrop-blur-[14px]`. Sin soporte o con `prefers-reduced-transparency: reduce`: blanco sólido. Aun en el peor caso (añil oscuro detrás), el texto inactivo conserva 6.70:1.

### 4.4 Íconos

`lucide-react`, trazo 2, siempre con `aria-hidden` y texto al lado (o `aria-label` en el botón si va solo).

| Tamaño | Uso |
|---|---|
| 20 px (1.25rem) | Dentro de botones, listas y ayudas |
| 22 px | Menú inferior, resultado del quiz |
| 26 px en ficha de 48 × 48 (3rem), rosa, esquina 12 | Filas del tablero, lecciones y escenarios |
| 28 a 34 px | Avisos y emergencia |

Cambios: `ArrowRight` pasa a `ChevronRight` en filas que abren otra pantalla; `Sparkles` se quita (es adorno genérico de IA); `Loader2` se cambia por `Rueda`. Los emojis 🔒, 💡, 🛑, 🟢, 🟡 y 🔴 **escritos en los componentes** se cambian por su ícono; las palabras quedan igual. Los que llegan en las respuestas de la IA se muestran como vienen, con una sola excepción explicada en 5.8. La detección no se toca.

### 4.5 Movimiento

| Qué se mueve | Duración y curva | Por qué |
|---|---|---|
| Botón al presionar: escala 0.97 | 120 ms, `cubic-bezier(.2,.8,.2,1)` | Confirma el toque |
| Fila al presionar: la flecha avanza 4 px | 120 ms, igual | Confirma el toque |
| Colores de hover y selección | 200 ms, `cubic-bezier(.4,0,.2,1)` | Suaviza el cambio |
| Mensaje nuevo: opacidad y 6 px hacia arriba | 180 ms, salida | Señala dónde apareció |
| Panel del tutor en la lección: opacidad y 8 px hacia abajo | 220 ms, salida | Muestra de dónde sale. Al cerrar, inmediato |
| Luz del semáforo: opacidad y escala 0.8 → 1 | 240 ms, 120 ms de espera | Lleva la vista al resultado |
| Tramo de avance que se llena | 300 ms | Confirma el logro |
| Rueda de carga: un giro | 1.1 s, lineal, continuo | "Sigo trabajando" |
| Carro que se estaciona | 0.9 s, una vez al abrir inicio | Único momento de marca; no bloquea nada |

Con `prefers-reduced-motion: reduce` todo queda quieto en su estado final (ya existe la regla global), también la rueda. Las HIG piden que un indicador de carga no se detenga; aquí manda el encargo, que pide animaciones desactivadas, y lo compenso con un texto de espera siempre visible al lado y `role="status"`. No hay animaciones al bajar por la página ni tarjetas que se levantan.

### 4.6 Bloques para programar

**`src/app/globals.css`**: sustituye `:root` y las reglas de `html`, `h1, h2` y botones. Lo que no aparece aquí (`body`, foco, `.sobre-oscuro`, `.rotulo-sombra`, `.muro-completo`, movimiento reducido) se conserva.

```css
@layer base {
  :root {
    --fondo: 252 247 249; /* #FCF7F9 */
    --superficie: 255 255 255; /* #FFFFFF */
    --suave: 240 227 242; /* #F0E3F2 */
    --tinta: 33 20 51; /* #211433 */
    --tinta-suave: 94 79 99; /* #5E4F63 */
    --principal: 45 28 123; /* #2D1C7B */
    --principal-fuerte: 26 15 82; /* #1A0F52 */
    --acento: 245 168 204; /* #F5A8CC */
    --borde: 222 207 225; /* #DECFE1 */
    --borde-fuerte: 131 109 138; /* #836D8A */
    --bien: 27 122 61; /* #1B7A3D */
    --bien-suave: 230 245 232; /* #E6F5E8 */
    --bien-borde: 79 154 103; /* #4F9A67 */
    --bien-fuerte: 18 84 42; /* #12542A */
    --cuidado: 240 180 0; /* #F0B400 */
    --cuidado-suave: 255 244 200; /* #FFF4C8 */
    --cuidado-borde: 166 122 0; /* #A67A00 */
    --cuidado-fuerte: 104 70 0; /* #684600 */
    --peligro: 200 34 26; /* #C8221A */
    --peligro-suave: 254 232 228; /* #FEE8E4 */
    --peligro-borde: 212 87 76; /* #D4574C */
    --peligro-fuerte: 138 20 14; /* #8A140E */
    --apagado: 212 197 216; /* #D4C5D8 */
    --apagado-texto: 85 72 90; /* #55485A */

    /* Alto de las barras fijas; sirve para que nada quede tapado */
    --alto-encabezado: 61px;
    --alto-menu: calc(61px + env(safe-area-inset-bottom));
    /* Lugar para el sello de Netlify. 0 = sin sello (ver sección 5.11) */
    --hueco-sello: 0px;
  }

  @media (min-width: 768px) {
    :root {
      --alto-encabezado: 69px;
      --alto-menu: 0px;
    }
  }

  @media (prefers-contrast: more) {
    :root {
      --borde: var(--borde-fuerte);
      --tinta-suave: var(--tinta);
    }
  }

  html {
    -webkit-tap-highlight-color: transparent;
    scroll-padding-top: calc(var(--alto-encabezado) + 12px);
    scroll-padding-bottom: calc(var(--alto-menu) + var(--hueco-sello) + 12px);
  }

  /* Al escribir en el celular, el campo completo queda arriba del menú */
  @media (max-width: 767px) {
    html:has(:is(input, textarea):focus) {
      scroll-padding-bottom: calc(var(--alto-menu) + var(--hueco-sello) + 6rem);
    }
  }

  h1 {
    @apply font-rotulo font-normal;
    text-wrap: balance;
  }

  h2 {
    @apply font-texto font-bold;
    text-wrap: balance;
  }
}

@layer components {
  .btn-principal,
  .btn-secundario,
  .btn-discreto {
    @apply inline-flex min-h-[50px] items-center justify-center gap-2 rounded-control border-2 px-5 py-2.5 text-center text-cuerpo font-bold leading-tight transition duration-200 active:scale-[0.97];
  }

  .btn-principal {
    @apply border-principal bg-principal text-white hover:border-principal-fuerte hover:bg-principal-fuerte active:border-principal-fuerte active:bg-principal-fuerte;
  }

  .btn-secundario {
    @apply border-principal bg-superficie text-principal hover:bg-suave hover:text-principal-fuerte active:bg-suave active:text-principal-fuerte;
  }

  .btn-discreto {
    @apply min-h-[44px] border-transparent px-3 text-principal underline decoration-2 underline-offset-[5px] hover:bg-suave active:scale-100 active:bg-suave;
  }

  /* Deshabilitado. Con aria-busy="true" el botón está trabajando y conserva su color */
  .btn-principal:disabled:not([aria-busy="true"]),
  .btn-secundario:disabled {
    @apply cursor-not-allowed border-apagado bg-apagado text-apagado-texto active:scale-100;
  }

  .btn-principal[aria-busy="true"] {
    @apply cursor-progress active:scale-100;
  }

  /* Fila que se toca: tablero, lecciones, escenarios, sugerencias e ideas */
  .fila {
    @apply flex flex-wrap items-start bg-superficie text-left transition-colors duration-200 hover:bg-suave focus-visible:-outline-offset-4 active:bg-suave;
  }

  .fila:active:not(:disabled) {
    box-shadow: inset 6px 0 0 rgb(var(--principal));
  }

  .fila:active:not(:disabled) .fila-flecha {
    transform: translateX(4px);
  }

  .fila:disabled {
    @apply cursor-not-allowed bg-superficie text-apagado-texto;
  }

  /* Barras fijas: sólidas por omisión, translúcidas solo si se puede */
  .barra-fija {
    @apply bg-superficie;
  }

  @media (prefers-reduced-transparency: no-preference) {
    @supports (backdrop-filter: blur(1px)) {
      .barra-fija {
        @apply bg-superficie/[0.94] backdrop-blur-[14px];
      }
    }
  }
}
```

**`tailwind.config.ts`**: `future` va en la raíz; lo demás sustituye a `theme.extend`.

```ts
future: { hoverOnlyWhenSupported: true }, // en pantallas táctiles el hover no se queda pegado
theme: {
  extend: {
    colors: {
      fondo: color("fondo"),
      superficie: color("superficie"),
      suave: color("suave"),
      tinta: { DEFAULT: color("tinta"), suave: color("tinta-suave") },
      principal: { DEFAULT: color("principal"), fuerte: color("principal-fuerte") },
      acento: color("acento"),
      borde: { DEFAULT: color("borde"), fuerte: color("borde-fuerte") },
      apagado: { DEFAULT: color("apagado"), texto: color("apagado-texto") },
      // Semáforo: solo para avisos y resultados, nunca como decoración
      bien: { DEFAULT: color("bien"), suave: color("bien-suave"), borde: color("bien-borde"), fuerte: color("bien-fuerte") },
      cuidado: { DEFAULT: color("cuidado"), suave: color("cuidado-suave"), borde: color("cuidado-borde"), fuerte: color("cuidado-fuerte") },
      peligro: { DEFAULT: color("peligro"), suave: color("peligro-suave"), borde: color("peligro-borde"), fuerte: color("peligro-fuerte") },
    },
    fontFamily: {
      rotulo: ["var(--font-rotulo)", "Impact", "sans-serif"],
      texto: ["var(--font-texto)", "system-ui", "sans-serif"],
    },
    fontSize: {
      portada: ["2.0625rem", { lineHeight: "1.05" }],
      "portada-ancha": ["3.375rem", { lineHeight: "1.05" }],
      pagina: ["1.75rem", { lineHeight: "1.1" }],
      "pagina-ancha": ["2.375rem", { lineHeight: "1.1" }],
      seccion: ["1.375rem", { lineHeight: "1.25" }],
      "seccion-ancha": ["1.5rem", { lineHeight: "1.25" }],
      fila: ["1.1875rem", { lineHeight: "1.25" }],
      subtitulo: ["1.125rem", { lineHeight: "1.35" }],
      cuerpo: ["1.0625rem", { lineHeight: "1.55" }],
      apoyo: ["0.9375rem", { lineHeight: "1.45" }],
      nota: ["min(0.8125rem, 16px)", { lineHeight: "1.3" }],
      marca: ["min(1.125rem, 24px)", { lineHeight: "1.15" }],
    },
    borderRadius: {
      tramo: "0.25rem",
      etiqueta: "0.5rem",
      campo: "0.625rem",
      control: "0.75rem",
      panel: "1rem",
      burbuja: "1.125rem",
    },
    keyframes: {
      estacionar: { from: { transform: "translateX(56px)" }, to: { transform: "translateX(0)" } },
      rodar: { from: { transform: "rotate(115deg)" }, to: { transform: "rotate(0deg)" } },
      girar: { to: { transform: "rotate(360deg)" } },
      aparecer: { from: { opacity: "0", transform: "translateY(6px)" }, to: { opacity: "1", transform: "none" } },
      desplegar: { from: { opacity: "0", transform: "translateY(-8px)" }, to: { opacity: "1", transform: "none" } },
      encender: { from: { opacity: "0", transform: "scale(0.8)" }, to: { opacity: "1", transform: "none" } },
    },
    animation: {
      estacionar: "estacionar 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both",
      rodar: "rodar 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) both",
      girar: "girar 1.1s linear infinite",
      aparecer: "aparecer 180ms ease-out both",
      desplegar: "desplegar 220ms ease-out both",
      encender: "encender 240ms cubic-bezier(0.2, 0.8, 0.2, 1) 120ms both",
    },
  },
},
```

### 4.7 Qué cambia en cada ancho

Los cambios de estructura ocurren solo en 768 (`md`) y 1024 (`lg`). Se dejan de usar los quiebres en 640 (`sm`).

| Componente | 360 a 767 | 768 a 1023 | Desde 1024 |
|---|---|---|---|
| Menú | Inferior fijo; arriba, símbolo y nombre | Superior fijo: enlaces a 16 px, ícono de 18, relleno lateral 10, separación 2, `whitespace-nowrap`; todo en un renglón | Superior: 17 px, ícono de 20, relleno 14, separación 4 |
| Muro | Una columna | Una columna; en inicio, texto a la izquierda y carro a la derecha bajo el título | Igual; en tutor, el aviso de seguridad pasa a la derecha |
| Botones del muro | Uno sobre otro, a todo el ancho | En fila; si no caben, bajan | En fila |
| Tablero (inicio y simulador) | 1 columna | 2 columnas | 2 columnas; descripción y acción alineadas con el título |
| Avance del inicio | Botón a todo el ancho, abajo | Botón a la derecha | Igual |
| Camino del curso | 1 columna | 1 columna de 760 px como máximo | Igual |
| Lección | 1 columna | 1 columna de 640 px | Lectura de 640 px y glosario de 300 a la derecha |
| Chat del tutor | Sin marco, a todo el ancho | Con marco, 1 columna | Con marco, 2 columnas: `320px 1fr` |
| Chat del mecánico y chat dentro de la lección | 1 columna | 1 columna | 1 columna, 760 px como máximo |
| Botón de enviar | Solo ícono, 50 × 50 | Ícono y "Preguntar" | Igual |
| Formulario del revisor | 1 columna | Marca, modelo y año en `1fr 1fr 8rem` | Igual |
| Decisiones del simulador | Apiladas | 3 columnas | 3 columnas |

---

## 5. Componentes y estados

Foco en todos: contorno de 3 px `principal`, separado 2 px. Sobre el muro, `principal-fuerte`; sobre el pie, `acento`. En filas va por dentro (−4 px) y en el menú inferior también (−3 px), para que se vean los cuatro lados. Área táctil mínima de 44 × 44.

### 5.1 Botones

Base: alto mínimo 50 px, esquina 12, borde 2 px, 17 px en 700, relleno 10 × 20.

| Estado | `btn-principal` | `btn-secundario` | `btn-discreto` (nuevo) |
|---|---|---|---|
| Normal | `principal`, texto blanco | `superficie`, borde y texto `principal` | Sin fondo, texto `principal` 700, alto 44, subrayado de 2 px del mismo color del texto |
| Hover | `principal-fuerte` | fondo `suave`, texto `principal-fuerte` | fondo `suave` |
| Presionado | `principal-fuerte` y escala 0.97 | `suave` y escala 0.97 | `suave` |
| Foco | contorno | contorno | contorno |
| Deshabilitado | fondo `apagado`, texto `apagado-texto`, sin escala | igual | no se da en la web |
| Trabajando | conserva su color con `aria-busy="true"`, `Rueda` de 24 px y el texto que ya existe | no aplica | no aplica |

- Un botón principal por zona, dos como máximo por pantalla. En inicio, la tarjeta de avance usa secundario con 0 lecciones (el muro ya tiene "Empezar curso piloto") y principal cuando ya hay avance.
- **Principal:** Empezar curso piloto, Continuar curso, Revisar cotización ahora, Calificar mis respuestas, Siguiente lección dentro del quiz aprobado, Escenario sorpresa, enviar, Preguntar aquí mismo, Probar otro escenario.
- **Secundario:** Revisar mi cotización, Elegir foto, Volver a intentar, Repetir este escenario, las tres decisiones y la navegación "Anterior" y "Siguiente" al final de la lección. Esta última es secundaria antes y después de aprobar el quiz: el paso recomendado es el quiz.
- **Discreto:** Reiniciar avance, Limpiar chat, Probar con ejemplo, Pantalla completa, Volver. Sobre el muro su texto va en `principal-fuerte`, y el subrayado toma ese color. Reiniciar y Limpiar no van en rojo: el rojo está reservado y Reiniciar ya pide confirmación.

### 5.2 Muro (cabecera de todas las páginas)

Componente nuevo `Muro`: banda `acento` de orilla a orilla (con `muro-completo`, que ya existe), `h1`, texto y acción opcional; abajo, línea blanca de 6 px y guardapolvo `principal-fuerte` de 10 px (en inicio, alto normal con las tres promesas). Relleno vertical 22/20 px en celular y 34/30 desde 768. Todo el texto en `tinta` o `principal-fuerte`. Las etiquetas de arriba ("Tutor IA · Vocabulario de México…") se conservan completas como línea de apoyo en `text-apoyo` 600, sin píldora.

### 5.3 Tablero, filas y paneles

- **Tablero** (inicio y simulador): un marco `principal` de 2 px, esquina 16, y filas separadas por 2 px del mismo color. Fila: ficha, título, dato, descripción y acción con `ChevronRight`. En celular la descripción usa todo el ancho.
- **Fila** (clase `fila`): normal `superficie`; hover `suave`; **presionada, `suave` más una raya `principal` de 6 px en la orilla izquierda, y la flecha avanza 4 px**; foco con contorno interior; terminada, con etiqueta de estado.
- **Panel:** fondo `suave`, sin borde, esquina 16, relleno 16 a 24. Para avance, tip, ejemplo y tutor de la lección.
- **Etiqueta de estado:** esquina 8, `text-apoyo` 600, ícono de 16 px.

| Etiqueta | Fondo y texto |
|---|---|
| "Completada (3/3)", "Practicado", "Mejor puntaje" con 2 o 3 aciertos | `bien-suave` y `bien-fuerte` |
| "Mejor puntaje" con 0 o 1 aciertos | `suave` y `tinta` |
| "En curso" | `principal-fuerte` y blanco (señal "aquí vas") |

### 5.4 Formularios

| Parte | Diseño |
|---|---|
| Etiqueta | Arriba del campo, 17 px en 700, siempre visible |
| Campo normal | Alto mínimo 48, borde 1.5 px `borde-fuerte`, esquina 10, texto 17 px, ejemplo en `tinta-suave` |
| Hover / foco | Borde `principal` / borde `principal` y contorno separado 2 px |
| Lleno | Igual que normal, texto `tinta` |
| Error | Borde 2 px `peligro`; debajo, `CircleAlert` y mensaje en `peligro-fuerte` 600, unido con `aria-describedby` |
| Deshabilitado | Fondo `apagado`, texto `apagado-texto` |
| Select | Igual, con `appearance-none` y `ChevronDown` propio |

**Foto.** Mismo orden que hoy: título, aviso de tapar datos (con `Lock`, 15 px, en `tinta`) y botón.

| Estado | Diseño | Foco con teclado |
|---|---|---|
| Vacía | Botón secundario con `Camera` (sobra `Upload`), a todo el ancho en celular | Contorno alrededor del botón |
| Optimizando | El botón sigue visible y activo, como hoy; debajo, rueda de 24 px y el texto existente con `role="status"` | Igual que vacía |
| Lista | Panel `bien-suave`, orilla `bien-borde`, miniatura de 64 px, nombre partido si es largo, `CircleCheck` y "Quitar foto" de 44 × 44 | Contorno alrededor de todo el panel; la siguiente parada es "Quitar foto" |
| Error | Vuelve el botón, con borde `peligro`, y el mensaje debajo | Igual que vacía |

El campo real está oculto y es quien recibe el foco. Lleva `peer`, y el contenedor que le sigue (el del botón o el panel de la foto) lleva `peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-principal`. En vacía, ese contenedor mide lo mismo que el botón (`md:w-fit`). El campo lleva además `scroll-mb-32`, para que al llegar con Tab el botón quede arriba del menú. Con foto, el campo se queda sin etiqueta en el código actual: se le agrega `aria-label="Cambiar foto de la cotización"` solo en ese estado.

### 5.5 Chat (tutor, lección y mecánico)

Se conserva como hoy: la lista de mensajes tiene su propio desplazamiento, el campo va debajo de la lista y no se queda fijo, y la página baja al último mensaje.

- **Contenedor:** en celular ocupa todo el ancho (`-mx-4`), blanco y sin marco. Desde 768 px, marco `borde` y esquina 16. Desde 1024, el **tutor** usa dos columnas: contexto de lección y "Limpiar chat" a la izquierda; mensajes y campo a la derecha. El **mecánico** no tiene selector: siempre una columna de 760 px como máximo, y en su lugar la ficha del caso queda arriba. El de la lección (`compact`), siempre una columna.
- **Alto de la lista:** como hoy. Tutor, 360 a 540 px; lección, 280 a 420; mecánico, 280 a 460.
- **Nada tapado:** `scroll-padding` en `html` (4.6) deja libre el alto del encabezado y del menú, así que ni el último mensaje ni un campo con el foco quedan detrás.
- **Persona:** burbuja `principal`, texto blanco, alineada a la derecha, 86 % de ancho máximo.
- **Tutor:** sin burbuja y sin logotipo repetido: texto a todo el ancho, porque sus respuestas son largas. El símbolo de 36 px solo aparece en el saludo. Subtítulos y números en `principal-fuerte` 700; viñetas cuadradas de 7 px `principal`.
- **Mecánico:** burbuja `suave` con su nombre en `principal-fuerte` 700. Así se distingue de un consejo del tutor.
- **Vacío:** saludo con el símbolo y preguntas sugeridas como filas de 52 px mínimo con `ChevronRight`; desde 768, dos columnas.
- **Ideas para preguntar (mecánico):** filas de 44 px mínimo, una debajo de otra; desde 768, dos columnas.
- **Cargando:** `Rueda` de 36 px donde irá la respuesta y el texto actual, en un contenedor con `role="status"`.
- **Antes de cargar la página del tutor** ("Cargando Tutor IA..."): `Rueda` y texto centrados en `superficie`, con 360 px de alto mínimo para que nada brinque.
- **Error:** aviso de servicio (5.9) dentro de la plática. El campo queda disponible.
- **Escribir:** área de 5.9rem en celular y 4.4rem desde 768, así cabe completo el texto de ejemplo, y botón de enviar de 50 × 50.

### 5.6 Emergencia

El elemento más fuerte de la web. Panel blanco con borde 2 px `peligro` y esquina 16; franja superior `peligro` con `OctagonAlert` de 34 px y **"No manejes el carro"** en blanco, 1.5rem, 700. Debajo, la instrucción en 1.125rem 500 y el resto en texto normal. Viñetas `peligro`. Conserva `role="alert"`. No parpadea ni se puede cerrar.

### 5.7 Quiz

Cada pregunta: `legend` en 1.125rem 700 y opciones de 50 px mínimo, sin caja alrededor, separadas 12 px. Entre preguntas, 32 px.

| Estado | Diseño |
|---|---|
| Normal | Borde 1.5 px `borde-fuerte`, círculo vacío a la izquierda |
| Hover | Borde 2 px `principal`, **fondo blanco** |
| Presionada | Fondo `suave` y raya `principal` de 6 px a la izquierda |
| Elegida | Borde 2 px `principal`, fondo `suave`, círculo relleno, 600; con `aria-pressed` |
| Correcta | Borde 2 px `bien`, fondo `bien-suave`, `CircleCheck`, 600 |
| Elegida e incorrecta | Borde 2 px `peligro`, fondo `peligro-suave`, `CircleX` |
| Otras, ya calificado | Como normal, texto `tinta`, sin hover |
| Explicación | Panel `bien-suave` ("¡Exacto!") o `cuidado-suave` ("Para tomar en cuenta") |
| Calificar | Deshabilitado hasta contestar las tres |
| Mejor puntaje guardado | Etiqueta con `Award` y el texto actual: verde con 2/3 y 3/3; neutra con 0/3 y 1/3. Mismo mínimo que usa la web para dar por completada la lección |
| Aprobado | Panel `bien-suave`; "Siguiente" principal y "Volver a intentar" secundario |
| Por repasar | Panel `cuidado-suave`; "Volver a intentar" principal. Nunca rojo: no es una falla grave |

El fondo rosado solo aparece en la respuesta incorrecta: ni el hover ni la opción elegida se le parecen.

### 5.8 Semáforo de cotización

Componente nuevo `Semaforo`: caja vertical `tinta` con tres luces de 28 px (rojo arriba, ámbar en medio, verde abajo). Solo una encendida y con ícono: `OctagonAlert`, `TriangleAlert` o `Check`. Al lado, el título actual en `text-fila` 700 y la frase del veredicto. Se entiende por color, posición, ícono y texto. La caja de luces es `aria-hidden`; el texto manda.

**Sin repetir.** La IA termina su análisis así:

```
**Semáforo:**
- 🟢 Precio razonable: El precio está dentro del rango normal; solo confirma que ya incluya la mano de obra.
```

y la API manda esa línea aparte, como veredicto. Hoy se ve "Precio razonable" tres veces. En `QuoteReport.tsx`, solo para mostrar:

1. El título sale del propio componente, sin emoji: "Precio razonable", "Pide más información" o "Señales claras de cobro excesivo". La luz dibujada ocupa el lugar del emoji.
2. Debajo va la frase, sin el emoji ni el título que ya se leyeron. Si el veredicto no empieza con el mismo título, se muestra completo y solo se le quita el emoji. Si no trae frase, no se deja un renglón vacío.
3. En el análisis de abajo se omiten solo esas dos líneas, porque ya están arriba. Todo lo demás se muestra igual.

```ts
/** La línea llega como "🟢 Precio razonable: frase". Devuelve la frase, o todo el texto sin emoji si no coincide. */
function fraseDelVeredicto(verdict: string, titulo: string): string {
  const inicio = verdict.search(/🟢|🟡|🔴/u);
  const texto = verdict
    .slice(Math.max(inicio, 0))
    .replace(/^(?:🟢|🟡|🔴)\s*/u, "")
    .replaceAll("**", "")
    .trim();
  if (!texto.toLowerCase().startsWith(titulo.toLowerCase())) {
    return verdict.replace(/(?:🟢|🟡|🔴)\s*/gu, "").replaceAll("**", "").trim();
  }
  return texto.slice(titulo.length).replace(/^[\s:.,–—-]+/u, "");
}

/** Quita del análisis el renglón "Semáforo:" y el veredicto, que ya se muestran arriba. */
function analisisSinRepetir(markdown: string, verdict: string): string {
  return markdown
    .split("\n")
    .filter((linea) => {
      const texto = linea.trim();
      return texto !== "**Semáforo:**" && texto.replace(/^[-*•\s]+/, "").trim() !== verdict;
    })
    .join("\n")
    .trim();
}
```

`analisisSinRepetir` se usa solo cuando llegaron semáforo y veredicto. `detectSemaphore` y las instrucciones de la IA no se tocan.

- Resultado: semáforo arriba y el análisis debajo, en `superficie`, sin caja interior.
- Falta información: panel `cuidado-suave`, borde `cuidado-borde`, `CircleAlert` en `cuidado-fuerte`. Sin luces, porque aún no hay resultado.

### 5.9 Avisos

| Aviso | Diseño |
|---|---|
| Seguridad del pie | `cuidado-suave`, borde 2 px `cuidado` sobre el pie, 15 px |
| "¿Testigo rojo, humo…?" (inicio) | `peligro-suave`, borde 1.5 px `peligro-borde`, título `peligro-fuerte` |
| Seguridad del tutor | Dentro del muro, con `ShieldAlert`; desde 1024, columna derecha con línea `principal-fuerte` |
| Tip para el taller | Panel `suave` con ficha rosa de 36 px y `Lightbulb` |
| Servicio: límite de consultas, fallo de verificación, sin conexión o error de la IA | `cuidado-suave`, borde 1.5 px `cuidado-borde`, `CircleAlert` en `cuidado-fuerte`, mensaje actual en `tinta`; conserva `role="alert"` |
| Privacidad del pie | `suave` sobre `principal-fuerte`, 15 px |

Los errores de servicio van en amarillo porque piden esperar o intentar de nuevo; no son un peligro. En esta web, una franja roja debe significar "no manejes".

### 5.10 Avance y camino del curso

**Tramos.** Seis de 14 px, borde 2 px `principal`. Lleno `principal`, vacío `superficie`. Se llenan de izquierda a derecha según **cuántas** lecciones hay completas. Se usan igual en inicio y en curso, donde hoy hay una barra continua, con los textos de hoy: "2 de 6 lecciones" en inicio; "Progreso general" y "2 de 6 completadas (33%)" en curso. Conservan `role="progressbar"` y sus valores.

**Camino.** Dice **cuáles**. Es una lista en orden; la línea que une las paradas es siempre `borde`, de 4 px, y no indica avance. Lo que informa es cada parada:

| Parada | Ficha de 48 px | Etiqueta |
|---|---|---|
| Pendiente | Rosa con el ícono de la lección | Ninguna |
| Actual | `principal-fuerte` con ícono rosa ("aquí vas") | "En curso" |
| Completada | `bien-suave`, orilla 2 px `bien`, `CircleCheck` | "Completada (3/3)" |

| Caso | Tramos llenos | Camino |
|---|---|---|
| Sin empezar | 0 | La 1 como actual, igual que hoy |
| Hechas la 1 y la 4, va en la 5 | 2 | 1 y 4 completadas, 5 actual |
| Repasa una ya completada | Los que lleve | Gana "Completada", igual que hoy; ninguna sale como actual |
| 6 de 6 | 6 | Las seis completadas |

Los cuatro casos están dibujados en la muestra.

### 5.11 Menús y sello de Netlify

- **Inferior (menos de 768):** cinco secciones, alto 60, `barra-fija`, línea `borde-fuerte`. Activa: ficha `principal-fuerte` de 52 × 28 con ícono rosa, texto 700 `principal-fuerte` y `aria-current`. Inactiva: `tinta-suave`. Presionada: ficha `suave`. Siempre visible, pegado a la orilla y sin forma flotante, para no imitar iOS.
- **Superior, celular:** 60 px, blanco, símbolo y nombre; se queda fijo, como hoy.
- **Superior, desde 768:** 68 px, fijo, con desenfoque. Activa: fondo `principal-fuerte`, texto blanco e ícono rosa. Hover: `suave`.

**Si el sello "Powered by Netlify" se queda.** Aparece abajo a la derecha, encima de la página, y su aspecto no se puede cambiar. El diseño base le reserva un lugar con `--hueco-sello`, que normalmente vale `0px`:

| Lugar | Regla |
|---|---|
| Menú inferior | `pb-[calc(env(safe-area-inset-bottom)+var(--hueco-sello))]`: los cinco botones suben y el sello cae en una franja blanca debajo de ellos |
| Pie | Relleno inferior `calc(var(--alto-menu) + var(--hueco-sello) + 2rem)` |
| Último mensaje y campos con foco | Ya lo descuenta `scroll-padding` en `html` |
| Aviso flotante del simulador (5.12) | Lo suma a su distancia de abajo |

Comprobación en la vista previa, a 360, 768 y 1280 px: medir el alto del sello más su separación de la orilla, poner ese valor en `--hueco-sello` y confirmar que no cruza ningún botón del menú ni el de enviar cuando el campo tiene el foco. Es una línea en `globals.css`.

### 5.12 Tutor en la lección y espera del simulador

**Tutor en la lección.** Se queda como **panel que se despliega en su lugar**, no como hoja ni ventana. Las HIG recomiendan una vista no modal cuando el contenido apoya la tarea principal, y aquí la persona quiere seguir viendo la lección.

- Cerrado: panel `suave`, título, texto, "Preguntar aquí mismo" (principal, `ChevronDown`) y "Pantalla completa" (discreto).
- Abierto: el botón cambia a "Ocultar Tutor IA" (secundario, `ChevronUp`) y aparece el chat `compact` en blanco.

**"Analizando tus preguntas y tu decisión..."** Al decidir, la página sube al final de la plática, como hoy, y con letra más grande ese mensaje quedaría fuera de la vista. Se muestra como aviso flotante: blanco sólido, borde 2 px `principal`, esquina 12, rueda de 24 px y `role="status"`, con `fixed inset-x-4 bottom-[calc(var(--alto-menu)+var(--hueco-sello)+12px)] z-30 mx-auto max-w-md`. Los botones de decisión ya no están en ese momento, así que no tapa nada que se use.

### 5.13 Estados que faltaban

| Estado | Diseño |
|---|---|
| Límite de consultas (429) | Aviso de servicio en amarillo con el mensaje actual, que ya dice cuántos segundos esperar |
| Fallo de verificación (401), sin conexión o error de la IA | El mismo aviso de servicio |
| Botón "Revisar cotización" trabajando | `disabled` como hoy, más `aria-busy="true"`: conserva el añil, rueda y texto existente |
| Botón de enviar mientras responde | Deshabilitado normal (`apagado`): el campo está vacío y la espera se ve en la plática |
| Sugerencias del tutor mientras se envía | Se queda como hoy: desaparecen al enviar la primera pregunta |
| Ideas del mecánico mientras responde | Texto `apagado-texto`, sin hover ni raya, sin bajar la opacidad |
| Decisiones mientras el mecánico responde | `btn-secundario` deshabilitado, las tres iguales |
| Evaluando la decisión | Aviso flotante (5.12) |
| Error al decidir | Se queda como hoy: aparece al final de la plática y la página ya sube hasta ahí. Usa el aviso de servicio. Los tres botones vuelven a estar disponibles |
| Enviar en el simulador, en celular | Se agrega `aria-label="Enviar pregunta"`, igual que en el tutor: hoy no tiene nombre |
| Resultado del revisor sin semáforo | Sin caja de luces ni título; solo el análisis completo |
| Resultado del revisor con semáforo y sin veredicto | Luces y título, sin frase; el análisis va completo |
| Resultado del simulador sin perfil de honestidad | Se queda como hoy: sin etiqueta; el título usa todo el ancho |
| Foto optimizándose | El botón sigue activo; ver 5.4 |
| "Reiniciar avance" | Se queda como hoy: pregunta con la ventana del navegador |
| Avance antes de leer lo guardado | Se queda como hoy: tramos vacíos, paradas pendientes y sin etiquetas; luego aparecen sin animación |
| Dirección que no existe (página, lección o escenario) | Se queda como hoy: el texto en inglés de Next.js, entre el menú y el pie nuevos. Ver decisión 5 en la sección 9 |

**Ajustes de accesibilidad incluidos.** No cambian lo que se ve ni cómo funciona: los dos nombres que faltaban (enviar en el simulador y cambiar foto), el contorno de foco de la foto, `role="status"` en las esperas, `aria-pressed` en el quiz y texto solo para lectores de pantalla en las respuestas ya calificadas ("Respuesta correcta", "Tu respuesta, incorrecta"), que hoy solo se distinguen por ícono y color.

---

## 6. Cómo queda cada página

**Inicio.** Mismo orden que hoy: encabezado, muro (título, texto, dos botones, carro), promesas, avance, tablero, dos reglas y pie. Computadora: título en dos renglones a todo lo ancho; debajo, texto con botones a la izquierda y carro a la derecha; tablero de 2 × 2.

**Curso.** Muro con etiqueta, título, texto y "Reiniciar avance" discreto cuando ya hay avance. Debajo, panel con "Progreso general", "2 de 6 completadas (33%)" y los tramos. Las seis tarjetas pasan a ser **un camino** (5.10) con los textos de hoy.

```
 (✓)  Lección 1 de 6 · 4 min de lectura     Completada (3/3)
  │   Partes básicas del carro
  │   Resumen…                              Repasar lección ›
 (●)  Lección 2 de 6 · 4 min de lectura     En curso
  │   Testigos (luces) del tablero
```

**Lección.** Muro con "Volver al mapa del curso", "Lección 1 de 6 · 4 min", título y resumen. Celular: una columna sin tarjetas; `h2`, párrafos y viñetas con separador; tip; ejemplo real en panel `suave`; glosario como lista; tutor; quiz; anterior y siguiente. Desde 1024: lectura de 640 px y **glosario a la derecha** de 300 px. Se logra con `grid`, sin cambiar el orden del código: `lg:col-start-2 lg:row-start-2 lg:row-span-5 lg:self-start`. Definiciones en `text-apoyo`.

El glosario se queda a la vista al bajar **solo si cabe entero**: `lg:[@media(min-height:52.5rem)]:sticky lg:[@media(min-height:52.5rem)]:top-24` (840 px de alto o más; el glosario más largo mide 715). En pantallas más bajas, como 1280 × 720, baja con la página. Nunca lleva desplazamiento propio ni parada extra de teclado.

**Tutor.** Muro y chat (5.5). Celular: chat a todo el ancho. Desde 1024: contexto a la izquierda, plática a la derecha.

**Revisor.** Muro y formulario en `superficie`, a todo el ancho en celular. Desde 768: marca y modelo iguales, año más angosto. Mismo orden: datos, texto, título de la foto, aviso de privacidad, foto, botón. El resultado aparece debajo, con el semáforo primero.

**Simulador.** Muro con etiqueta, título, texto, "Escenario sorpresa" y "Escenarios practicados: 0 de 5". Los cinco casos en un tablero; en dos columnas, el quinto va a lo ancho (`md:last:col-span-2`). Todas las categorías con ficha rosa: lo que cambia es el ícono y el texto. La cotización inicial va a 15 px, separada por una línea.

**Escenario.** Muro compacto con "Volver a los 5 escenarios", taller, quien atiende, carro y título. Debajo, situación y cotización presentada en panel `suave` a 17 px: es el dato central. Luego la plática, las ideas para preguntar y el campo. Al final, la decisión: **tres botones secundarios idénticos**, con ícono en `principal` y sin verde ni rojo. Resultado: título; "Era un mecánico honesto" en `bien-suave` o "Tenía cobros inflados / extras" en `cuidado-suave`; texto; "Repetir este escenario" secundario y "Probar otro escenario" principal, en el orden de hoy.

**Pie.** Igual que hoy, en `principal-fuerte` con filo `acento` de 6 px.

---

## 7. Qué pasa con lo ya construido

| Elemento | Decisión | Por qué |
|---|---|---|
| Letra pintada (Lilita One) | **Se conserva y se limita** | Da identidad; repetida en cada subtítulo cansa. La sombra queda solo en la portada |
| Carro que habla | **Se conserva**, recoloreado | Es la idea de la web en un dibujo. Blanco con franja añil destaca sobre el rosa |
| Símbolo (carro en globo) | **Se conserva**, recoloreado | Funciona chico. Aparece en el encabezado y en el saludo del tutor. Actualizar `icon.svg`: fondo `#2D1C7B`, globo `#F5A8CC`, carro `#1A0F52`, detalles `#FFFFFF` |
| Tablero de servicios | **Se conserva y se extiende** al simulador | Ordena sin caer en tarjetas sueltas |
| Guardapolvo | **Crece**: cierra la cabecera de todas las páginas | Une la web |
| Tramos de avance | **Se conservan** y llegan al curso | Se cuentan de un vistazo |
| Vino, salmón y crema | **Se van** | Cercanía con el semáforo |
| Encabezado vino | **Cambia a blanco** | El color de marca pasa al contenido y el menú queda neutro |
| Íconos en círculo | **Cambian a ficha cuadrada** de esquina 12 | Misma familia que botones |
| Tarjetas con sombra, píldoras, azul, índigo y gris | **Se van** | Restos del diseño original |
| Rueda del carro | **Nueva** como indicador de carga | Detalle propio en lugar del círculo genérico |

`themeColor` en `layout.tsx` pasa a `#FFFFFF`, como el encabezado.

---

## 8. Pautas HIG aplicadas

Se leyeron los textos completos de estas páginas desde los datos públicos de developer.apple.com.

| Pauta (resumida) | Dónde se aplica |
|---|---|
| [Color](https://developer.apple.com/design/human-interface-guidelines/color#Best-practices): un color no debe significar cosas distintas; probar con diversas luces | Semáforo reservado; categorías y decisiones neutras; "aquí vas" distinto del adorno |
| [Color inclusivo](https://developer.apple.com/design/human-interface-guidelines/color#Inclusive-color): no depender solo del color | Ícono, posición y texto en cada estado |
| [Tipografía](https://developer.apple.com/design/human-interface-guidelines/typography#Ensuring-legibility): tamaño base de 17 pt y mínimo de 11 pt en iOS, evitar pesos delgados, pocas familias | Texto a 17 px, mínimo 13, dos letras |
| [Layout](https://developer.apple.com/design/human-interface-guidelines/layout#Visual-hierarchy): agrupar, alinear, prepararse para texto grande | Listas y renglones; filas que se apilan al 200 % |
| [Accesibilidad](https://developer.apple.com/design/human-interface-guidelines/accessibility#Vision): texto al 200 %, contraste AA, controles de 44 × 44 pt, unos 12 pt entre controles con orilla y 24 alrededor de los que no la tienen | Secciones 4 y 5. En filas sin orilla el espacio va dentro de la fila (4.3) |
| [Movimiento](https://developer.apple.com/design/human-interface-guidelines/motion#Best-practices): con propósito, breve, opcional | Sección 4.5 |
| [Materiales](https://developer.apple.com/design/human-interface-guidelines/materials): Liquid Glass forma la capa de controles y navegación, no la de contenido; ahí caben los materiales estándar | Desenfoque ligero solo en los menús fijos; el contenido va sobre color sólido, por encargo |
| [Botones](https://developer.apple.com/design/human-interface-guidelines/buttons#Best-practices): estado presionado, uno o dos destacados por vista, estilo antes que tamaño, indicador dentro del botón | Sección 5.1 y decisiones del simulador |
| [Campos de texto](https://developer.apple.com/design/human-interface-guidelines/text-fields#Best-practices): etiqueta aparte del ejemplo, tamaño según el dato | Etiquetas visibles; año más angosto |
| [Captura de datos](https://developer.apple.com/design/human-interface-guidelines/entering-data#Best-practices): decir con claridad qué se necesita | Revisor |
| [Barras de pestañas](https://developer.apple.com/design/human-interface-guidelines/tab-bars#Best-practices): siempre visible, etiquetas de una palabra, para navegar y no para acciones | Menú inferior |
| [Vistas con desplazamiento](https://developer.apple.com/design/human-interface-guidelines/scroll-views): evitar una dentro de otra en la misma dirección | Glosario sin desplazamiento propio. El chat sí lo conserva, porque así funciona hoy |
| [Hojas](https://developer.apple.com/design/human-interface-guidelines/sheets#Best-practices): vista no modal para contenido complementario | Tutor dentro de la lección |
| [Retroalimentación](https://developer.apple.com/design/human-interface-guidelines/feedback#Best-practices): el estado cerca de lo que describe; fuerza según importancia | Errores junto al campo; emergencia como lo más fuerte; esperas en amarillo |
| [Progreso](https://developer.apple.com/design/human-interface-guidelines/progress-indicators#Best-practices): indicador en movimiento, en un lugar constante y con descripción útil | Rueda y tramos. Con movimiento reducido la rueda se detiene por encargo y la explica el texto |
| [Marca](https://developer.apple.com/design/human-interface-guidelines/branding#Best-practices): la marca cede ante el contenido; no repetir el logotipo; letra propia en títulos | Muro rosa, menú neutro, símbolo solo en encabezado y saludo |
| [IA generativa](https://developer.apple.com/design/human-interface-guidelines/generative-ai#Transparency): decir dónde se usa IA, qué puede y qué no, y qué pasa con los datos | Se conservan "Tutor IA", el aviso de seguridad del tutor, "Es solo una referencia" en los precios y los avisos de privacidad del pie y de la foto, ahora a 15 px o más |
| [Íconos](https://developer.apple.com/design/human-interface-guidelines/icons#Best-practices): mismo trazo y detalle | `lucide-react`, trazo 2 |
| [Escritura](https://developer.apple.com/design/human-interface-guidelines/writing#Best-practices): claridad, verbos en acciones, siguiente paso en pantallas vacías | Se conservan los textos; mejoras opcionales en la sección 9 |

**Diferencias deliberadas:** no se usa Liquid Glass ni menú flotante, para no copiar iOS; las esquinas y el tablero son propios; solo hay modo claro, por encargo.

---

## 9. Decisiones para el dueño

Son opcionales. **Nada de esto está en el diseño base ni en la muestra.** Si no se decide, todo se queda como hoy.

| # | Qué cambiaría | Para qué sirve | Si se deja como está |
|---|---|---|---|
| 1 | En el inicio, las cuatro herramientas irían antes que "Tu avance" | Quien llega con prisa desde el taller encuentra más rápido el revisor | El avance sigue arriba; hay que bajar un poco más |
| 2 | El tutor y el simulador abrirían desde el título, y cada respuesta larga se mostraría desde su primer renglón | Hoy la página baja sola hasta el final: se pierde el título y hay que subir para leer desde el principio, también en una emergencia | Sigue bajando sola; el diseño solo cuida que nada quede tapado |
| 3 | En el celular, la barra de arriba se iría al bajar | Deja 60 px más para leer; el menú de abajo seguiría a la mano | La barra sigue siempre visible |
| 4 | Cuatro textos: (a) ejemplo del chat, "Escribe tu duda"; (b) "Contexto de lección:" por "¿Sobre qué lección es tu duda?"; (c) el mismo nombre en los dos menús, porque hoy uno dice "Taller" y otro "Simulador"; (d) quitar el "1." de "1. Datos de tu carro y cotización", porque no hay paso 2 | Son más cortos o más claros | Se quedan los actuales |
| 5 | Una página propia en español para direcciones que no existen | Hoy sale un mensaje en inglés | Sigue el mensaje en inglés, con el menú y el pie nuevos |
| 6 | Apagar el sello "Powered by Netlify" | Libera la esquina donde están el menú y el botón de enviar | El menú sube un poco y deja una franja blanca para el sello (5.11) |

Sobre la 6: se apaga gratis en Netlify, en *Project configuration → General → Powered by Netlify badge*, si el equipo se creó **antes del 30 de octubre de 2026**. No hace falta volver a publicar. Los equipos gratuitos más nuevos no pueden apagarlo sin pagar. También puede que no aparezca: los proyectos creados antes del 19 de agosto de 2026 lo traen apagado ([documentación de Netlify](https://docs.netlify.com/manage/projects/powered-by-netlify-badge/)).

---

## 10. Supuestos y pendientes

1. **Rosa y añil** los elijo por su presencia en fachadas y artesanía de México. Es criterio de diseño, no un dato investigado; conviene enseñar la muestra a 2 o 3 personas del público.
2. **Muestra:** las frases del veredicto en el semáforo son ejemplos míos, escritos con el formato que pide la IA. Las respuestas del tutor son fragmentos de dos consultas reales. El resto de los textos sale de la web.
3. **Reglas de desplazamiento y foco:** se probaron en el sitio local con los estilos aplicados en memoria y respuestas simuladas, a 360 × 640, 360 × 560, 640 × 360 y 360 × 640 con texto al 200 %. Hay que repetir la prueba con el diseño ya construido.
4. **Sin probar todavía:** el sello de Netlify, un teléfono real bajo el sol y con su teclado abierto, lectores de pantalla y navegadores distintos de Edge.
