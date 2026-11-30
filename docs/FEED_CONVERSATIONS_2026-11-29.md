# Publicaciones: menos marcos, más conversación

Refinamiento autorizado29-11-2026, después de Inicio social. Rama `design/cai-feed-conversaciones-2026-11-29`, desde `a3d7217`; respaldo `backup/cai-antes-feed-conversaciones-2026-11-29`. Destino únicamente `ops/cai-railway-pilot-2026-11-25`. **Esquema26, sin migración ni dependencias nuevas.** La cabecera de avisos/fotos diarias y sus reglas se conservan.

## Resultado

- El doble marco procedía del borde/fondo/padding de `.socialFeed`, además del de cada publicación. El listado queda transparente, sin marco ni relleno; cada publicación conserva una sola superficie. Separación28px, sombra suave y borde mucho más discreto.
- Fotos laterales44% en escritorio, mínimo240px de alto; se apilan en tablet/móvil y conservan la imagen completa con `contain`. Visor y acceso a publicaciones sin cambios. Los colores siguen los tokens Canela, claro y oscuro.
- Vista previa de los dos últimos comentarios públicos, ordenados entre sí para leer la conversación. Autor/avatar, texto de hasta dos líneas y acceso al diálogo completo. Se omite cuando no hay comentarios visibles.
- `comments.preview(user,postId)` reutiliza el mismo permiso de publicación, elegibilidad de autores y proyección pública de la conversación. Solo estado publicado, máximo2; no devuelve textos pendientes/rechazados/retirados, revisiones privadas, motivos ni datos de expediente. Se incorpora en `/student/posts`, sin solicitudes adicionales por tarjeta. Conserva retiro, suspensión y audiencias históricas.
- Reacciones solo emoji/cantidad. Fondo suave sin bordes fuertes en reposo; selección con acento y pequeño check. Resorte breve del emoji y respuesta flotante únicamente tras confirmación del servidor. Guardado, retirada, errores, idempotencia y pausas existentes conservados. Movimiento reducido elimina celebraciones/transiciones; los estados y controles siguen disponibles.

## Archivos

`server/comments.ts`, `app.ts`, `contracts.ts`, prueba `post-preview.test.ts`; modelo/conversión de comunidad; `ConnectedPostCard`, CSS de tarjetas/listado y `ReactionsBar`/CSS. Sin cambios a fotos originales, personas, puntos, accesos, infraestructura, avisos ni sus contenidos.

## Comprobación nueva

- **35 resultados correctos**: nueva vista previa, regresión de comentarios y reacciones. Incluyen límite/orden, borrado de comentario, autores inactivos, audiencias de grupo, publicaciones retiradas, ausencia de datos privados y proyección real en el feed.
- Lint, typecheck y build correctos. No se repitieron las420 pruebas históricas: esta entrega no migra bases ni cambia los demás servicios.
- Brave1440/768/375/320 en ambos temas, sin desbordamiento. Se confirmó listado sin marco/padding/fondo y separación28px. Reacción guardada con celebración y persistencia al recargar; retirada; fallo real de conexión sin selección ni celebración falsas; selección con check y cero celebración al reducir movimiento. Vista previa de2 comentarios, apertura de conversación y Escape.
- Opera1440/375 sin desbordamiento, vista previa y apertura/cierre del diálogo correctos. Pruebas con cuentas y bases ficticias bajo `.local/tests`, sin comentar ni reaccionar en cuentas reales del piloto.
- Capturas inspeccionadas en `../Entregables/Publicaciones-sociales-2026-11-29/`. La primera captura nocturna cayó durante la transición de tema; se repitió con colores estabilizados y se comprobó el fondo/tinta reales. No confundir esa captura intermedia con un cambio a botones blancos en oscuro.

## Publicación

La evidencia de publicación se registrará en la PR dirigida al piloto y en el cierre documental. No considerar la prueba aislada como una interacción con alumnos reales. Conservar el respaldo de código; no volver a cargar personas, fotos o comentarios de ejemplo por este ajuste.
