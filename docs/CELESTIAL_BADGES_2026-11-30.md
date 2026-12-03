# Insignias: rango visible y constelaciones por descubrir

**Refinamiento posterior vigente:** [Segunda pasada artística](CELESTIAL_BADGES_ART_V2_2026-11-30.md). Paisaje ilustrado, nodos mayores, anillos/conexiones por progreso y Tu colección con activas, pendientes y adelantos. Sustituye el arte básico y la colección exclusivamente activa de esta primera edición. Rangos y requisitos intactos.

## Decisión vigente

El titular aprobó la propuesta visual revisada: **cinco estrellas para entender el rango** y **próximas constelaciones visibles** en el lateral, sustituyendo «Tu siguiente paso». Esta autorización reemplaza la restricción histórica de ocultar todas las constelaciones futuras. La constelación actual sigue siendo la única con insignias y requisitos interactivos; las siguientes son vistas previas, sin selección ni concesiones nuevas.

Rama `design/cai-insignias-celestes-2026-11-30`, desde `7828e5b` del piloto. El diseño anterior queda recuperable en ese commit y en la rama remota `design/cai-retos-victorias-2026-11-30`. Destino `ops/cai-railway-pilot-2026-11-25`, **esquema27 sin migración**. No modificar bases habituales, recrear ejemplos, repetir Google/Gmail ni abrir el panel privado de Railway.

## Presentación y reglas

- Cabecera ilustrada con telescopio, libros, nubes y estrellas; arte SVG propio adaptable y reutilización del arte original de las insignias. Identidad Canela con acentos lila/dorado, ambos temas y foco visible. El encabezado de Descubrir y registrar conserva su diseño.
- Rango real Destello/Estrella/Constelación/Galaxia/Universo, nivel1–5 y cinco estrellas. El nivel depende exclusivamente de constelaciones completas según `constellationProgress`, sin métricas nuevas ni cambios de requisitos.
- Progreso de la constelación actual en una barra y un contador de insignias, distinto de las estrellas de rango.
- Mapa triangular para tres insignias y recorrido de cinco con composición adaptada a móvil. Conseguida en color/dorado; pendiente más tenue, con contador real. Tocar abre su descripción y progreso del catálogo existente; el botón lleva a Retos, Inicio o Descubrir y registrar según corresponda. Detalle nativo con cierre/Escape/clic fuera.
- Vistas previas de Descubrimiento → Constelación, Nuevos horizontes → Galaxia y Gran órbita → Universo. En la última etapa, el lateral resume el recorrido; al completar todas, muestra las cuatro etapas alcanzadas. Sin paneles vacíos ni recompensas/cupones/descuentos.
- Mis insignias contiene solo concesiones activas, incluidas las especiales de coordinación. Primeras seis, expansión con cantidad real; detalle con condición/fecha y compartir voluntario mediante el compositor existente. Retiradas fuera de la colección, con historial privado conservado.
- La retirada de una insignia puede reducir el rango, como antes. No se cambian banco/puntos de Retos, API, visibilidad de compañeros, concesiones, celebraciones, requisitos ni datos.

## Archivos

- `src/features/community/achievements/ConnectedAchievementsView.tsx`: integración exclusiva en pestaña Insignias; se retira el resumen anterior redundante.
- `BadgeConstellation.tsx`, `constellation.module.css`: cabecera, nivel/estrellas, mapa, detalle, próximas etapas y reglas.
- `CelestialArt.tsx`: cielo, telescopio, libros y glifos decorativos originales.
- `CelestialBadgeCollection.tsx`: colección activa con detalle/compartir y estado vacío.
- `constellations.ts` y las definiciones/reglas del servidor se conservan sin cambios.

## Verificación nueva

- Lint, tipos y compilación finales correctos. Un import sin uso detectado en la primera pasada quedó retirado.
- **19 pruebas existentes correctas:** cinco de constelaciones y las de reglas/privacidad/retirada/compartición de insignias. La primera ejecución local fue bloqueada por conexión EACCES; repetida con acceso al servidor de prueba, sin fallos. No se repite la batería histórica completa.
- Brave, copia ficticia independiente: estado sin insignias; detalle del requisito/cierre con Escape; botón a Retos; primera respuesta real en fixture, concesión/celebración y colección activa. Compositor de compartir abierto y cancelado sin enviar contenido.
- Cantidad de estrellas, barra y constelación actual comprobadas al inicio, primera insignia, Estrella y Universo. Para etapas posteriores se prepararon concesiones directamente **solo en la fixture**: no se afirma que se ganaran completando días reales. Mapa de cinco verificado en escritorio/móvil; recorrido completo, colección18/mostrar seis/expandir y retirada que vuelve a Destello y excluye la insignia comprobados.
- Capturas1440/768/375, claro y oscuro, sin desbordamiento horizontal. Revisadas visualmente escritorio y móvil en ambos estados de mapa; telescopio ajustado en móvil y detalle expandido de colección a ancho completo. Teclado entre pestañas, movimiento reducido y detalle centrado dentro del viewport comprobados.
- Opera GX390, ambos temas: detalle nativo, cierre, rango/estado y ausencia de desbordamiento o errores de ejecución observados. No equivale a dispositivos físicos diferentes.
- Capturas en `Entregables/Insignias-celestes-2026-11-30`, fuera de Git. Fotos, base y preparación ficticia fuera del repositorio. Ninguna carga de alumnos, insignias o puntos en el piloto.
- Consola Brave: cero errores; únicamente el aviso esperado de Motion al activar movimiento reducido. Ambos contextos de navegador y servidores QA cerrados; puertos3308/4708 sin escucha.

## Cierre de publicación

Código `e22d687`, [PR#67 y evidencia final de publicación](https://github.com/FerAlfaro24/CAI_Enterprices/pull/67), destino del piloto habitual. Consultar esa PR para el estado final de integración, despliegue Railway y verificación del recurso público hospedado.

La validación con sesión se hace en la copia aislada; no se inicia otra sesión real ni se repiten envíos para esta renovación visual. No requiere adoptar otra base ni repetir migraciones o las pruebas históricas completas.
