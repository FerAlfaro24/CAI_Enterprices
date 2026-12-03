# Insignias: segunda pasada artística

**Ajuste posterior de cabecera30-11:** el titular rechazó el fondo casi blanco bajo el título. Se aplica lila/rosa continuo, título ciruela en claro y malva cálido con tinta crema en oscuro, conservando la ilustración y la composición. Rama `style/cai-cabecera-insignias-color-2026-11-30` desde `99728aa`, destino piloto, esquema27 sin migración. Solo CSS de cabecera y esta nota. La ampliación a cinco constelaciones es un trabajo separado; este ajuste no cambia rangos o progresión.

Comprobación específica: lint/tipos/build correctos; Brave1440/375, ambos temas, sin desbordamiento. Capturas de cabecera revisadas en `Entregables/Insignias-cabecera-color-2026-11-30`, fuera de Git. Contraste entre tintas y tonos base: título claro6,70:1, cuerpo claro7,14:1 y tinta oscura sobre el tono más claro del degradado oscuro4,58:1. No se repite la batería funcional para un cambio de color. Servidor QA y navegador cerrados.

Código de color `62fac59`, [PR#69 y cierre de publicación](https://github.com/FerAlfaro24/CAI_Enterprices/pull/69). La evidencia de publicación de la primera intervención artística sigue en PR#68 al final de esta guía.

## Decisión y continuidad

El titular pidió corregir la ejecución artística tras revisar la primera entrega. Esta versión conserva su estructura/rangos y aumenta el protagonismo de la constelación: nodos mayores, halos y anillos de progreso reales, conexiones que se iluminan y paisaje ilustrado con profundidad. **Tu colección** sustituye a Mis insignias y mezcla conseguidas, pendientes y adelantos reales del catálogo; reemplaza la decisión anterior de mostrar únicamente las activas y el relleno decorativo vacío.

Rama `design/cai-insignias-universo-v2-2026-11-30`, desde `66a9c25`. La edición anterior sigue recuperable en ese commit y la rama remota `design/cai-insignias-celestes-2026-11-30`. Destino `ops/cai-railway-pilot-2026-11-25`, **esquema27 sin migración**. No modificar bases habituales, recrear ejemplos, repetir Google/Gmail ni abrir el panel privado bloqueado de Railway.

## Presentación vigente

- Medallones de132px en mapa de tres y106px en el de cinco a1440, frente a88/70px anteriores; se adaptan a tablet/móvil. Arte original de las insignias conservado.
- Conseguida: color, halo dorado y anillo completo. En progreso: anillo violeta calculado con progreso/objetivo del catálogo. Sin comenzar: iluminación tenue; retirada con estado propio. No se generan concesiones ni se redondea una parcial a completa.
- Conexión sólida/dorada solo cuando ambas insignias de ese segmento están activas. El resto permanece discontinuo. La geometría se adapta a cada disposición de tres/cinco nodos.
- Cabecera y cielo con nuevas ilustraciones decorativas optimizadas. Nubes, horizonte y capas de montañas; no contienen textos ni controles. Texto del hero explica colección/constelaciones/rangos. Ninguna imagen de personas se genera o sustituye.
- Próximas constelaciones con figuras existentes, tarjetas mayores, textos más legibles e identidad lila/rosada/ámbar coherente con Canela.
- Tu colección: seis tarjetas de entrada equilibrando activas, pendientes actuales y un adelanto; catálogo completo de21 entradas reales,18 automáticas y3 de coordinación. Muestra cantidades propias, progreso y requisitos existentes; no añade insignias de comentarios o reacciones. «Por descubrir» identifica adelantos; «Por CAI» distingue reconocimientos manuales. Retiradas visibles como tales en el catálogo completo, fuera del contador de conseguidas.
- Detalle/compartición voluntaria de activas conservados. Pendientes enlazan a Retos, Inicio o Descubrir y registrar; las distinciones de coordinación no ofrecen solicitar/ganar automáticamente. Composición compacta, sin hueco de relleno al tener una sola insignia.
- Rangos Destello → Estrella → Constelación → Galaxia → Universo y grupos3/5/5/5 intactos. Sin cambios de servidor, permisos, API, puntos, premios, privacidad, perfiles o administración.

## Archivos y arte

- `src/features/community/achievements/BadgeConstellation.tsx`: conexiones por segmento, texto y presentación lateral.
- `BadgeMedallion.tsx`: componente compartido de arte/anillo/estado.
- `CelestialBadgeCollection.tsx`: catálogo con estados y acciones actuales, sin duplicados.
- `CelestialArt.tsx`, `constellation.module.css`: integración artística y adaptación.
- `src/assets/community/celestial-sky-v2.webp`: paisaje1536×1024,65.148 bytes.
- `src/assets/community/celestial-telescope-v2.webp`: cabecera1536×1024,224.810 bytes.

Las dos ilustraciones se generaron con la herramienta integrada de imágenes, sin configurar una API externa ni dependencias nuevas. Los PNG originales quedan fuera del repositorio; los WebP que consume el proyecto están dentro. Se codificaron con Sharp existente para reducir peso sin incorporar texto o interfaz a las imágenes. Los iconos, medallas y glifos existentes siguen siendo SVG.

## Prompts de las ilustraciones

Paisaje:

> Production website decorative BACKGROUND ASSET, wide landscape 3:2, no user interface, no text or typography, no badges, no medallions, no icons, no telescope. A beautifully crafted hand-painted celestial fantasy landscape for a warm friendly educational community. Premium detailed illustration rather than simple geometric vector shapes. Several soft flowing mountain ridges and rolling hills at differing depths in the LOWEST 25 percent, atmospheric lavender haze, delicate layered pink-cream clouds along the lower corners, softly luminous peach and golden horizon near the bottom center, fine small scattered starlight, a few elegant warm gold four-point glints. Upper 75 percent an unobtrusive spacious dusk lavender and muted plum sky for laying readable UI on top. Gentle painted texture, delicate natural soft lighting, subtly luminous clouds with volume. Refined cozy book illustration, richly detailed but not busy, not a flat gradient. Lavender, dusty lilac, warm peach, cream and warm gold only, NOT deep navy, NOT black, NOT highly saturated purple. Do not add a constellation diagram because interactive lines will be added separately. No large moon or planet, no people, no buildings, no frames, no lettering. Landscape mountains organic sculpted curves, not polygons. All important atmospheric decoration near margins and bottom so the central UI medallions remain clear.

Cabecera:

> Production website HEADER ILLUSTRATION ASSET, wide landscape 3:2. No user interface, no typography, no labels or lettering, no logos, no frames. Beautiful detailed handcrafted premium storybook illustration: warm brass astronomical telescope with cream barrel, subtle engraved details and wooden tripod, stacked plum and cinnamon clothbound books with blank spines and gold ornament, small botanical sprigs. Objects gathered across the RIGHT HALF, telescope occupies upper right, books bottom right. Behind them a soft magical lavender dusk sky, delicate glowing gold constellation shapes and small starlight, layers of luminous cream/blush clouds, distant lavender hills. LEFT HALF predominantly soft pale lavender/cream airy empty space for website heading overlay. Matching warm cinnamon, cream, dusty lilac and golden palette, friendly and inviting sophisticated educational product art. Painted volume, beautiful atmospheric texture and soft light, not basic geometric vector illustration, not photorealistic, not overly ornate. No deep dark navy, no black backdrop, no people. Keep entire telescope inside image with generous safe padding; make books and celestial details substantial and clearly readable at header size. No text of any kind.

## Comprobaciones nuevas

- Lint, tipos y compilación finales correctos. Cinco pruebas de constelaciones existentes correctas. Las19 pruebas de la primera entrega son evidencia previa y no se contabilizan como repetidas aquí; el servidor no cambia.
- Brave, proveedor conectado y base ficticia independiente: estado inicial sin concesiones, seis tarjetas reales, primera insignia ganada al responder y aparición en mapa/colección; compartir abierto y cancelado sin publicar.
- Preparación histórica solo en fixture: dos días completos para anillos2/3 y2/5. Preparación de concesiones para dos nodos activos: una conexión dorada/sólida y dos pendientes discontinuas. No se afirma que se completaran varios días reales en esta prueba.
- Mapa de cinco, rango Estrella y recorrido Universo comprobados; catálogo21 con21 identificadores únicos, incluso con reconocimiento institucional retirado. Estado «Por CAI» sin solicitud. Enlaces a Retos y Descubrir y registrar comprobados.
- Capturas1440/768/375 en ambos temas, sin desbordamiento horizontal ni imágenes fallidas. Revisión visual escritorio/móvil; paisaje, halo, anillos y colección visibles. Movimiento reducido activado; sin errores de ejecución observados, solo aviso esperado de Motion.
- Opera GX390 en ambos temas: imágenes correctas, catálogo21 y sin desbordamiento ni errores de ejecución. No equivale a dispositivos físicos diferentes.
- Capturas locales en `Entregables/Insignias-universo-v2-2026-11-30`, fuera de Git. Fixture/auxiliares fuera del repositorio; ninguna carga o cambio de datos del piloto. Navegadores QA y servidores detenidos, puertos3308/4708 sin escucha.

## Publicación

Código `f6ce9cd`, [PR#68 y evidencia de cierre](https://github.com/FerAlfaro24/CAI_Enterprices/pull/68), con destino al piloto habitual. Consultar esa PR para el estado final de integración, despliegue y comprobación de recursos/ilustraciones públicos. La copia anterior66a9c25 permanece recuperable.

No repetir OAuth, correos, migraciones o concesiones reales para verificar este ajuste visual. La comprobación hospedada pública no equivale a iniciar una nueva sesión real; los recorridos autenticados se validaron en la fixture aislada.
