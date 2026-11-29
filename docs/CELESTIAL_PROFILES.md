# Perfiles personales y rangos celestes

## Estado de esta entrega

Rama `feat/cai-perfiles-rangos-celestes-2026-11-28`, desde `3464955`. Implementada y comprobada con bases nuevas de prueba. **Publicación autorizada por el titular; despliegue en curso.** El piloto conserva esquema 24 hasta comprobar el arranque nuevo. Esta función necesita esquema 25 para almacenar las fotos. Antes de adoptar la nueva rama en el servicio se requiere la autorización explícita de actualización 24→25, respaldo verificado y reinicio con volumen exclusivo. No publicar primero el código sobre una base 24: el arranque estricto lo rechazará.

La decisión del titular es definitiva: **premios y descuentos son asuntos externos del cliente; no forman parte de la aplicación ni del backlog.** No crear cupones, canjes, beneficios ni pantallas al respecto.

## Funciones terminadas

- Mi perfil permite guardar un apodo, subir/sustituir/quitar foto de perfil y portada, y elegir color de avatar sin foto. Vista previa, cancelar y guardado conjunto; el archivo elegido no se publica hasta guardar. Se mantiene el panel compacto separado del blog Mi espacio.
- El apodo aparece en publicaciones/comentarios previos, directorio y perfil. También lo pueden elegir menores; se conserva su expediente y no se amplía su información personal. Nombre de inscripción visible únicamente en la cuenta propia y administración; no se añade a la API de compañeros. No se modifican nacimiento, visibilidad, roles o datos de Google.
- Imágenes JPEG/PNG de hasta 3 MB, hasta 12 millones de píxeles. Se decodifican y convierten a WebP estático sin EXIF: avatar 512×512 y portada 1600×600 con recorte central. Máximo dos decodificaciones concurrentes y cuota conjunta de 100 MB. No se guardan imágenes en localStorage, Git o disco efímero.
- Fotos almacenadas en SQLite, incluidas en el respaldo; URL aleatoria protegida por sesión, sin caché pública. El propietario debe seguir aprobado, activo y sin sanción. Las imágenes retiradas dejan de estar disponibles. Administradores autenticados pueden consultar la imagen; los anónimos no.
- Apodo/fotos se guardan atómicamente con revisión y auditoría; reintento idéntico no duplica cambios. Se comprueba de nuevo la sesión después del procesamiento. Un conflicto conserva el borrador para recuperar el estado vigente.
- Mi espacio muestra portada/avatar y rango de su propietario. Los compañeros ven solo publicaciones, imágenes y logros compartidos e insignias activas, mediante la API social existente. Se corrigió `openSpace` en ConnectedCommunity y el retorno al espacio propio, que antes no estaba manejado en el proveedor conectado.

## Rangos y celebración

**Destello → Estrella → Constelación → Galaxia → Universo.** Las cuatro constelaciones conservan los mismos grupos 3/5/5/5 y todos los requisitos de las 18 insignias automáticas. Las tres distinciones de coordinación siguen aparte. No cambian identificadores, concesiones previas o puntos de Retos.

El rango deriva de las insignias activas ya autorizadas por el servidor, incluidas las anteriores. El público deriva del mismo conjunto de insignias que ya exponía la API social, sin publicar métricas privadas adicionales. Retirar una insignia puede reducir el rango calculado.

Al aumentar el número de constelaciones completas durante la sesión se presenta una celebración con estrella y confeti accesible. Respeta movimiento reducido, espera a cerrar perfil/publicación/notificaciones y se coordina con las celebraciones de insignias para abrir un solo diálogo. Al recargar o entrar con un rango que ya existía no se repite. No es un historial persistente de rangos ni una pantalla de premios.

## Pruebas nuevas

- Suite completa de servidor: **387 resultados correctos**, cero fallos. Incluye imágenes, permisos, revisiones, persistencia, respaldos y migraciones históricas. Se actualizaron expectativas del esquema de fixtures a 25 y sus reconstrucciones históricas, sin debilitar los controles de identidad/origen. El caso 24→25 se reforzó y repitió con solicitudes, cuentas, sesiones y UUID previos conservados.
- **5 pruebas de constelaciones** correctas con los nombres nuevos y cobertura completa de las 18 automáticas. Lint, tipos y compilación correctos. Se corrigió además el contraste del botón amarillo de celebración en modo oscuro.
- Brave, proveedor conectado real con `demonstration:false`: subida de ambas fotos/apodo por formulario, guardado 200, conservación tras recarga, 16 revisiones de Mi espacio/editor a 1440/768/375/320 en ambos temas, sin desbordamiento ni errores de ejecución. Paneles centrados e imágenes cargadas.
- Dos contextos Brave con sesiones distintas simulan dos dispositivos: clic real del autor, portada/rango visibles para el compañero, bloques privados ausentes y vuelta al espacio propio. Verificador reproducible `scripts/check-profile-space.browser.mjs`: seis comprobaciones correctas, restringido a fixture local ficticia.
- Ascenso preparado mediante concesiones ficticias en esa misma base QA: celebración diferida mientras estaba abierto el perfil, Estrella, siguiente constelación Descubrimiento y ausencia de repetición al recargar. También se comprobó Constelación → Nuevos horizontes con movimiento reducido y tinta oscura sobre el botón amarillo. No se afirma que esas concesiones se ganaran mediante varios días reales durante la prueba.
- Opera GX: perfil ajeno con foto/portada/rango en ambos temas a 375 px sin desbordamiento, selección de archivo y vista previa/cancelación correctas. No son dispositivos físicos distintos.
- No se probaron de nuevo Google/Gmail reales ni se cambiaron bases, sesiones, fotos o cuentas del piloto. Todas las cuentas, imágenes y concesiones usadas son ficticias; capturas fuera de Git en `Entregables/Perfiles-celestes-2026-11-28`.

## Actualización autorizada, en curso

`server/upgrade-profile-media.ts` admite solo 24→25, con confirmación y servicio detenido. Comprueba origen/administrador/integridad, genera respaldo consistente, verifica su esquema 24 y contenido, añade una tabla vacía y verifica esquema 25. Repetir el arranque autorizado sobre 25 no vuelve a migrar ni generar copia. No renueva claves ni restaura datos automáticamente.

Para el servicio Railway de una réplica, después de la autorización del titular: variable temporal `CAI_UPGRADE_PROFILE_MEDIA=24-to-25` y despliegue de esta rama integrada en ops; retirar la variable después de comprobar el servicio y el respaldo. `CAI_INITIALIZE_EMPTY` permanece false. La actualización 23→24 anterior conserva su objetivo explícito y no salta implícitamente a 25.

Antes de producción: confirmar respaldo 24, arranque 25, recorrido de perfil con una cuenta autorizada y verificar fotos privadas. Para volver al código 24 después de migrar se requiere un plan explícito de compatibilidad/restauración: cambiar la rama por sí solo no revierte la base. La versión anterior está conservada en `design/cai-paleta-equilibrada-2026-11-28`/3464955. No tocar main, release, Vercel, pagos o configuración de Google para esta entrega.

## Autorización de publicación y vía de despliegue

El titular respondió «autorizo» a publicar con respaldo verificado y reinicio. La revisión automática rechazó abrir railway.com porque podría exponer la sesión administrativa del panel; no se insistió ni se extrajeron cookies/tokens. Se usa el autodeploy de GitHub ya autorizado: Docker incluye temporalmente CAI_UPGRADE_PROFILE_MEDIA=24-to-25 y CAI_UPGRADE_PROFILE_MEDIA_ORIGIN limitado al origen canónico del piloto. El actualizador y sus verificaciones se conservan; la autorización se retirará de la imagen tras comprobar disponibilidad y esquema 25. No se modifican variables privadas, pagos, permisos o Google.

La disponibilidad ahora devuelve únicamente estado y versión de esquema para comprobar la actualización por la API pública, sin exponer conteos, nombres de respaldo o datos de alumnos. Prueba de origen de autorización ajeno rechazada y 21 resultados dirigidos de perfiles/actualización/producción correctos. No se repiten las 387 pruebas anteriores como resultados nuevos.
