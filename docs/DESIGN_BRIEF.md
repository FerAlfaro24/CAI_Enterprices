# CAI — Brief de diseño visual (v2)

**Insignias vigentes30-11:** [Rango con estrellas y próximas constelaciones](CELESTIAL_BADGES_2026-11-30.md). El titular autorizó las vistas previas futuras y las cinco estrellas de nivel; sustituye la regla histórica «solo se ve la actual» para esas vistas previas. La constelación actual conserva sus insignias interactivas; requisitos y concesiones intactos.

**Identidad visual vigente29-11: [CAI Canela](CINNAMON_DESIGN.md).** Rojo canela, fondos arena/crema tostada, mostaza/naranja y acentos oliva/ciruela; oscuro café/grafito más claro y patrón original sutil. Sustituye las paletas anteriores y el color dominante por apartado. Rama `design/cai-canela-otono-2026-11-29`, desde `9d90bae`; respaldo `backup/cai-antes-canela-2026-11-29`. Funciones, datos, privacidad, esquema25 y contenido oficial conservados. Pruebas y publicación en la guía; no repetir funcionalidades o migraciones.

**Paleta vigente:** [Equilibrio de colores](BALANCED_PALETTE.md). Crema/coral como base y acciones, amarillo/naranja/lila/turquesa/verde por apartado; noche grafito cálido. Sustituye el protagonismo verde agua. Formularios centrados, constelaciones y rangos se conservan.

**Ajuste posterior de v2:** [Verde agua y constelaciones](AQUA_CONSTELLATIONS.md): azul principal sustituido por verde agua, noche gris verdosa, editor de Logros centrado y recorrido de 18 insignias automáticas en 4 constelaciones con rangos. Solo se ve la actual; 3 distinciones institucionales aparte. Sin canjes automáticos ni cambios de requisitos/datos.

> Archivo para agentes. Para trabajo visual, leer este archivo, `docs/COMMUNITY_DESIGN.md` y las decisiones vigentes en `docs/UI_REFINEMENTS_2026-11-28.md`. Comprobar rama y cambios antes de editar.
> No hace falta leer NEXT_STEPS, PROJECT_HISTORY ni los informes de despliegue.

## 0. Autorización y petición del cliente

El cliente pidió expresamente:
1. **Modo claro y modo oscuro más claros.** No quiere el azul muy oscuro (lo asocia con hospitales).
2. Que el diseño deje de ser aburrido: **colores vivos y divertidos** (ejemplos del cliente: azul claro,
   naranja, verde, lila, turquesa) que den ganas de entrar e interactuar.
3. Que toda la app se vea mucho mejor, con prioridad en **Inicio**, luego Logros y Galería.

Esto autoriza un **rediseño ambicioso de la capa visual** y sustituye, solo en lo visual, las reglas
anteriores de "mantener identidad azul/amarillo", "conservar composición/arte de v1.0" y "no rehacer".
Se conservan como anclas de marca el **azul cielo** y el **amarillo sol** del logo.

**No cambia:** funciones, permisos, rutas, textos de servidor, privacidad, datos, accesibilidad, tests ni
`prefers-reduced-motion`. Cambios ya acordados que se respetan: Mi perfil (panel compacto) distinto de Mi
espacio, Inicio centrado en convivencia, Retos con tres respuestas diarias, Galería unificada, Top sin
inventar reglas de puntuación.

## 1. Concepto: "Pasos que se conectan" — pero con alegría

*"El inglés nos conecta"* / *"Cada pequeño paso cuenta"*. Cada logro es una estrella; las estrellas se
unen con líneas formando una constelación. Ahora con tono de **juego y celebración**: pegatinas (stickers),
formas orgánicas, color por sección, microanimaciones con resorte. Debe dar ganas de tocar cosas.

## 2. Reglas de color (lo más importante)

- **Prohibido** usar azul marino/negro azulado como color de fondo dominante. Fondos claros y cálidos en
  modo claro; noche grafito cálido neutro en modo oscuro.
- **Ningún bloque grande de azul oscuro.** El azul fuerte solo para botones, enlaces y detalles.
- Texto con **tinta café `--ink`**, no azul marino.
- **Color por sección ("mundos")**: cada apartado tiene su par color fuerte + color suave, usados en la
  cabecera de página, chips, tarjetas destacadas y fondos de ilustración:

| Sección | Color principal | Apoyo |
|---|---|---|
| Inicio | Amarillo sol | Coral y lila |
| Logros | Naranja | Amarillo sol |
| Galería | Turquesa | Coral |
| Retos | Lila/violeta | Verde |
| Alumnos / Comunidad | Coral | Menta |

- **Máximo 2 colores de acento por zona** de pantalla; el resto neutro. Vivo no significa caótico.
- Texto sobre fondos de color: usar `--ink` sobre fills pastel/brillantes; **texto blanco solo sobre las
  variantes `-strong`**. (Contrastes verificados: ver tabla del §3.)
- No comunicar nada solo con color: conservar iconos/texto (p. ej. errores con cruz y texto).

## 3. Tokens (en `src/styles/index.css`; migrar el CSS existente a estos tokens)

```css
:root {
  --on-accent: #42362F;
  --on-strong: #FFFFFF;
  color-scheme: light;
  /* Base */
  --canvas: #FFF8EC;        /* crema cálida, no blanco-azulado */
  --surface: #FFFFFF;
  --ink: #42362F;           /* tinta café para lectura */
  --muted: #60534A;
  --line: #E9DDCC;

  --brand: #FF8266; --brand-soft: #FFE8DD; --brand-strong: #C44532;

  /* Paleta viva: cada color con 3 variantes */
  --sky-soft: #DDF0FF;   --sky: #2B8CFF;    --sky-strong: #0F66D1;
  --sun-soft: #FFF1C2;   --sun: #FFC93C;    --sun-strong: #E5A100;
  --orange-soft: #FFE3CF; --orange: #FF8A3D; --orange-strong: #C2410C;
  --green-soft: #BFF0D4; --green: #3CCB7F;  --green-strong: #12804D;
  --lilac-soft: #D9CCFF; --lilac: #A78BFA;  --violet-strong: #6D4AE0;
  --turq-soft: #CFF5F2;  --turq: #19C3C8;   --turq-strong: #0E7C86;
  --coral-soft: #FFD9D0; --coral: #FF7A66;  --coral-strong: #C23B2A;

  /* Tipografía */
  --font-display: "Bricolage Grotesque", "Figtree", system-ui, sans-serif;
  --font-body: "Figtree", system-ui, sans-serif;
  --text-hero: clamp(2.75rem, 1rem + 7vw, 6rem);
  --text-h2: clamp(2rem, 0.5rem + 4vw, 3.5rem);
  --text-h3: clamp(1.25rem, 1rem + 1vw, 1.75rem);

  /* Forma */
  --radius-s: 12px; --radius-m: 24px; --radius-l: 32px; --radius-pill: 999px;
  --shadow-1: 0 1px 2px rgb(43 42 76 / .08);
  --shadow-2: 0 10px 28px rgb(43 42 76 / .12);
  --shadow-3: 0 28px 60px rgb(43 42 76 / .20);
  --edge: 0 4px 0 rgb(43 42 76 / .16); /* borde inferior tipo botón "gordito" */

  /* Movimiento */
  --ease-out: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.56, .64, 1);
  --dur-fast: 150ms; --dur-base: 300ms; --dur-slow: 600ms; --dur-hero: 900ms;
}

/* Modo noche: grafito cálido neutro y acentos de varios colores. */
:root[data-theme='dark'] {
  color-scheme: dark;
  --canvas: #34322F;
  --surface: #44413C;
  --ink: #FFF9ED;
  --muted: #E2D7C8;
  --line: #756D63;
  --brand-soft: rgb(255 130 102 / .18);
  /* Los colores vivos se mantienen; los -soft pasan a fondos translúcidos */
  --sky-soft: rgb(43 140 255 / .22);   --sun-soft: rgb(255 201 60 / .20);
  --orange-soft: rgb(255 138 61 / .22); --green-soft: rgb(60 203 127 / .20);
  --lilac-soft: rgb(167 139 250 / .24); --turq-soft: rgb(25 195 200 / .20);
  --coral-soft: rgb(255 122 102 / .22);
}

:root { --v2-canvas: var(--canvas); --v2-surface: var(--surface); --v2-ink: var(--ink); --v2-muted: var(--muted); --v2-line: var(--line); --link-ink: #B83D2C; --focus-ring: #C44532; }
:root[data-theme='dark'] { --link-ink: #FFBAA4; --focus-ring: #FFC93C; }
h1, h2, h3 { font-family: var(--font-display); }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
```

Valores orientativos del documento original; comprobar las combinaciones reales, especialmente las superficies compuestas del modo oscuro. Usar --on-accent (tinta fija oscura) sobre colores brillantes y --on-strong sobre variantes fuertes; no usar --ink del tema oscuro en amarillo/naranja brillantes. La tabla original siguiente NO constituye una verificación de la implementación:

Contrastes declarados en el original (WCAG): `--ink` sobre `--canvas` 13.2:1; sobre cualquier `-soft` y sobre
`--sun`/`--orange`/`--turq`/`--coral` entre 5.8:1 y 11.7:1; blanco sobre `--sky-strong` 5.5:1,
`--green-strong` 5.0:1, `--violet-strong` 5.7:1, `--orange-strong` 5.2:1; en oscuro, `--ink` sobre
`--canvas` 12.9:1 y sobre `--surface` 10.4:1. **No usar blanco sobre `--sky`, `--orange`, `--green`
ni `--sun`** (no cumplen para texto normal).

Además: añadir *Bricolage Grotesque* (700–800) al `<link>` de Google Fonts en `index.html` y poner el
`font-family` del `body` (hoy `Arial`) a `var(--font-body)`. Migrar radios sueltos (8/10/12/14/50px) a los
tokens.

## 4. Lenguaje visual "divertido" (usar con criterio, no todo a la vez)

- **Stickers:** insignias, etiquetas y puntos como pegatinas con borde blanco grueso, sombra suave y
  rotación de ±2–4°.
- **Formas orgánicas:** manchas (blobs) de color suave tras títulos e ilustraciones; divisores ondulados
  entre bandas de color en el sitio público.
- **Botones "gorditos":** color fuerte + `--edge` inferior; al presionar bajan 3px (efecto físico).
- **Subrayado dibujado a mano** (SVG) en la palabra clave de cada titular.
- **Fondo de garabatos** (ya existe): mantenerlo, tiñéndolo con el color de la sección.
- **Avatares** con color asignado de la paleta por alumno.
- Evitar: tarjetas idénticas repetidas, degradados morados genéricos, emojis como decoración principal,
  arcoíris sin criterio, sombras duras negras.

## 5. Reglas de movimiento

Usar la librería `motion` ya instalada (no añadir GSAP ni otras dependencias).

- **Entrada al scroll:** `whileInView`, fade + 24px, `once: true`, escalonado de 60–90 ms.
- **Resorte (`--spring`)** en hover/press de tarjetas, chips, botones y estrellas; las estrellas pueden
  "guiñar" o girar al hover.
- **Contadores animados** (puntos, insignias, alumnos). **Trazos SVG** que se dibujan (`pathLength`) para
  la constelación y el camino de progreso.
- **Celebraciones:** conservar y mejorar `CelebrationBurst` y `BadgeUnlockNotice`.
- **Siempre:** respetar `prefers-reduced-motion`; animar solo `transform` y `opacity`; nada bloquea
  contenido ni interacción.

## 6. Dirección por superficie

**Inicio (prioridad máxima).** Debe sentirse como una "plaza" viva, no un panel.
- Saludo personal con el nombre y el día/racha; cabecera con blob azul cielo y garabatos.
- El carrusel de avisos como tarjeta grande de esquinas `--radius-l`, borde de color y botón amarillo
  "gordito".
- Las métricas personales pertenecen a **Mi espacio**, no a Inicio. Inicio no incluye A tu ritmo ni Mis publicaciones; abre por recientes y agrupa sus filtros.
- Publicaciones con etiqueta de color por tipo (Logro = naranja, Experiencia = turquesa, Aviso = sol) y
  jerarquía de tamaño. Tarjeta de "Tus tres preguntas de hoy" en lila con CTA llamativo.
- Lo social (avisos, historias, momentos) pesa más que lo numérico.

**Logros (naranja + sol).** "Camino de logros" como constelación: cada logro/insignia es una estrella
conectada por una línea que se ilumina al conseguirse. Insignias como pegatinas: bloqueadas en gris con
candado, conseguidas a todo color con brillo. Rutas guiadas (Lectura, Cine, Música) con color propio cada
una. Estados vacíos con ilustración amable.

**Galería (turquesa + coral).** Dejar la cuadrícula uniforme: composición tipo *bento/masonry* con tamaños
variados; fotos como **polaroids** con marco blanco, ligera rotación y "cinta" de color; hover con
elevación y resorte; filtros como chips de colores; visor con transición suave y gestos en móvil.
No cambiar privacidad ni permisos.

**Retos (lila + verde).** Subir la pregunta del día arriba y compactar los textos explicativos (hoy queda
bajo la cuenta atrás; en móvil casi fuera de la primera pantalla). Paso 1-2-3 como camino con estrellas.
Acierto = verde con icono; error = coral con cruz y texto (nunca solo color). Opciones de respuesta como
botones "gorditos".

**Alumnos / Comunidad (coral + menta).** Avatares de color, tarjetas con personalidad, estados vacíos
amables.

**Sitio institucional.** Misma paleta. Hero claro (cielo + sol) con titular grande y constelación; **foto
del hero: sustituir la de útiles de oficina (se leen "Office Depot/SKU") por una del aula/práctica o un
recorte cerrado del logo**. Reemplazar las ~9,600 px de azul noche por **bandas alternadas** (cielo,
crema, menta, lila) separadas con ondas; cada sección con composición distinta. Unificar las notas
"muestra/ilustrativo/pendiente" en un único aviso de prototipo desactivable. El oscuro solo en el pie.
Verificar en la app real las zonas que se ven vacías en la captura completa (Así se aprende en CAI, Trayectoria).

**Administración.** Sobria pero clara: barra lateral en claro (o crepúsculo en oscuro), acentos de color por
apartado en pequeño (iconos, chips de estado), sin animación decorativa. Prioridad: densidad y legibilidad.
No tocar "Entorno local" (es del entorno de captura).

**Registro, acceso y errores.** Heredan tokens; ya renovados, solo ajustar color y tipografía.

## 7. Proceso y criterios de cierre

1. Rama propia. **Una superficie por tarea**: primero tokens y temas (sin cambiar layouts), luego Inicio,
   Logros, Galería, Retos, sitio público, resto.
2. Antes de programar: explicar el concepto de esa pantalla en 5 líneas.
3. Al terminar: capturar a **1440, 768, 375 y 320 px en claro y oscuro**, revisarlas y **autocriticarse como
   director de arte** ("¿qué sigue pareciendo plantilla o aburrido?") y corregirlo antes de entregar.
4. Contraste AA en ambos temas y foco visible por teclado; probar con movimiento reducido.
5. `npm run lint`, `npm run typecheck`, `npm run build`; no romper pruebas existentes.
6. Reportar: archivos cambiados, pruebas hechas/no hechas, pendientes.


## 8. Integración visual y de organización autorizada

El titular autoriza realizar juntas la renovación visual y la reorganización acordada de cada superficie. Inicio social, filtros agrupados y recientes por defecto; Mi perfil compacto separado de Mi espacio; Logros sin pestaña Comunidad; Galería unificada por momentos; Retos con tres respuestas diarias, sin práctica adicional. El Top no se implementa hasta definir reglas. No inventar condiciones de insignias, permisos ni datos públicos. La nueva fuente se limita a títulos; texto de lectura en Figtree. No convertir radios de controles pequeños en tarjetas grandes mecánicamente.

Respaldo anterior: rama backup/diseno-actual-2026-11-28 y commit1069a03; ZIP de código en Entregables. Rama de integración design/cai-v2-integracion-2026-11-28; avances por bloques comprobados. La copia no contiene bases ni secretos de Railway.
