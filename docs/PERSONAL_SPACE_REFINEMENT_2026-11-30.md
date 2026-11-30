# Mi espacio: refinamiento personal — 30-11-2026

Rama `design/cai-mi-espacio-personal-2026-11-30`, desde `625de05`. Destino autorizado: `ops/cai-railway-pilot-2026-11-25`. El diseño anterior permanece en ese commit y su rama. Complementa y sustituye los detalles de presentación/paginación de [la primera entrega](PERSONAL_SPACE_DIARY_2026-11-30.md). Esquema27, sin migración, nuevas dependencias ni cambios de datos del piloto.

## Resultado

- Portada con más presencia, avatar superpuesto, nombre y estrellas legibles. Las bandas neutras de algunas portadas históricas de muestra se reconocen y disimulan solo al presentar la imagen, mediante centro nítido y fondo desenfocado. El archivo guardado no cambia; si no se reconoce ese patrón, se conserva la imagen normal.
- Biblioteca oliva, discos ciruela y filmoteca ámbar con repisas, relieve y portadas existentes. El rango real usa una tarjeta celeste compacta, medalla y estrellas; no cambia requisitos ni concede insignias.
- Colección propia: búsqueda por título, categorías con recuentos completos, estado y orden por fecha real reciente/antigua. Consulta todas las obras del propietario y pagina de20 en20. Búsqueda literal sin comodines; no se promete normalización de acentos. Privado significa sin publicación actualmente aprobada e incluye borradores; estos también tienen filtro propio.
- Publicaciones: resumen en mosaico de hasta tres; vista completa permite Mosaico/Feed y Todas/Logros/Insignias/Fotos. Feed reutiliza las tarjetas, reacciones y comentarios de Inicio. Los filtros de publicaciones actúan sobre las páginas sociales cargadas; la interfaz lo indica cuando quedan páginas, con acceso a anteriores.
- Mi próxima aventura: últimas tres guardadas en el resumen, diálogo privado con todas y filtros Leer/Escuchar/Ver, orden real de guardado. Registrar logro sigue usando el editor existente y solo precarga obra/artista/portada autorizada, nunca reflexión ajena. Quitar queda en un menú secundario. Recomendaciones retiradas conservan su estado no disponible y la opción de quitar.
- Mi perfil sigue independiente. Espacios de compañeros solo montan datos sociales autorizados; sin métricas privadas, guardados ni edición. No se añaden biografía, intereses ni nuevos permisos.

## Archivos

Presentación: `PersonalSpace.tsx`, `ProfileCover.tsx`, `CollectionShelves.tsx`, `SocialProfileContent.tsx`, `SpacePublications.tsx`, `personalSpace.module.css`, `LearningStudio.tsx`, `LearningDiscovery.tsx`, `useCollectionBrowser.ts`.

Consultas: `server/learning-collection-query.ts`, `server/learning.ts`, `server/learning-recommendations.ts`, `server/contracts.ts`, `server/app.ts`, `src/features/local-access/api.ts`. La búsqueda añade `collection=1` al GET autenticado de logros; la consulta anterior sigue disponible. Filtros parametrizados, propietario y acceso activo comprobados, cursores por fecha e identificador con ancla del propietario. Sin nuevas tablas ni migración.

Prueba nueva: `server/tests/learning-collection-query.test.ts`. Documentación: esta guía y las notas superiores de AGENTS/PROJECT_STATE/NEXT_STEPS/BRANCHES.

## Comprobaciones

-17 pruebas dirigidas correctas: `node --test server/tests/learning-collection-query.test.ts server/tests/learning-collection.test.ts`. Búsqueda fuera de primera página, aislamiento de propietarios, orden por fecha incluso con IDs no cronológicos, paginación, filtros, suspensión, guardados y conversión privada. Bases ficticias nuevas bajo `.local/tests`, sin abrir bases habituales.
- Lint, tipos/compilación y `git diff --check` correctos antes de publicar. La evidencia final de publicación se registrará en la PR y en un archivo privado ignorado, evitando provocar otro despliegue únicamente documental.
- Brave aislado con servidor/base ficticios: portada, búsqueda de obra/detalle, vacío/reset, filtros, Mosaico/Feed, comentarios y reacción persistida, guardados con filtros/retirada/conversión, y espacio ajeno sin métricas privadas ni edición.
- Resumen/Colección/Publicaciones comprobados en claro y oscuro a1440/768/375/320px sin desbordamiento horizontal. Capturas de escritorio/móvil revisadas; se corrigieron la regla histórica que dividía el mosaico y el tamaño intrínseco de imágenes. Movimiento reducido respetado.
- Opera GX aislado390px: ambos temas, búsqueda/detalle y diálogo de guardados sin desbordamiento ni excepciones de página. Sin auditoría completa de accesibilidad ni pruebas con dispositivos físicos.

## Continuidad

Publicar el conjunto de código y documentación en un solo cierre; comprobar el estado de Railway y las rutas/recursos públicos después del último despliegue. No usar solo el indicador de despliegue correcto como prueba de disponibilidad. No volver a sembrar cuentas, cargar fotos, migrar, cambiar Google/correos ni tocar main/release por este ajuste.
