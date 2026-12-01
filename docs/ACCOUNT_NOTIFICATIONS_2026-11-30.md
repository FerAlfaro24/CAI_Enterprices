# Mi cuenta y notificaciones — 30 de noviembre de 2026

Cambio autorizado a partir de la propuesta visual compartida. Rama `design/cai-cuenta-notificaciones-2026-11-30`, desde `2155ca5`, destino `ops/cai-railway-pilot-2026-11-25`.

## Comportamiento

- El avatar abre un menú compacto anclado: identidad, rango con cinco estrellas, Ir a Mi espacio, inscripción, datos privados de cuenta, actualizar y cerrar sesión. Mi espacio conserva su nombre y su página independiente.
- Datos de mi cuenta conserva nombre de inscripción, alias y el componente existente de vinculación con Google. Editar foto, portada y alias se abre directamente desde Mi espacio, con el formulario existente; no se crean nuevos permisos de Google ni cambios de autenticación.
- La campana abre una bandeja bajo el botón en escritorio y un panel inferior en móvil. Colores e iconos por categoría, avisos importantes separados, Sin leer/Historial, fechas y estados vacíos.
- Solo novedades normales visibles al menos un 60% durante 600 ms se registran como vistas; se excluye el área tapada por los filtros fijos y se suspende al ocultar la pestaña. Se archivan al cerrar, no al abrir. Los avisos importantes mantienen confirmación manual y la prioridad la decide el servidor.
- Si falla el archivado, la bandeja permanece abierta y permite reintentar. El historial admite borrado individual y vaciado con advertencia y selección de IDs; los mensajes sin leer permanecen intactos.
- Enlaces a destinos existentes: avisos en Inicio, insignias, colección, envíos y revisión, inscripción, cuenta o espacio del compañero que saludó cuando está en el directorio autorizado. No se fabrican IDs de publicaciones ni nuevos eventos de comentarios/reacciones. Sin identificador de objeto se abre la sección correspondiente.
- Al abrir otro perfil se eliminan las instrucciones de navegación del espacio propio. No se muestran editor, borradores ni revisión privada de otros alumnos.

## Presentación y acceso

Popover nativo manual en la capa superior, conserva el tema de comunidad, posición ajustada a pantalla, foco, Escape/clic exterior y recorrido por teclado. Un solo panel de cabecera abierto; se respeta el diálogo de confirmación anidado y se devuelve el foco al botón. Diseño Canela con acentos lavanda/dorado y categorías suaves, sin cambiar paleta global, dependencias o imágenes. Movimiento reducido contemplado.

## Archivos

Nuevos en `src/features/community/components`: `AccountMenu.tsx`, `AnchoredPanel.tsx`, `ProfileEditorDialog.tsx`, `account-popovers.module.css`, `noticePresentation.ts`, `useViewedNotices.ts`.

Ajustados allí: `CommunityShell.tsx`, `MemberProfileDialog.tsx`, `NotificationsDialog.tsx`, `OwnAccountPanel.tsx`, `OwnProfileForm.tsx`, `PersonalSpace.tsx`, `StudentNotices.tsx`. Navegación: `ConnectedCommunity.tsx`, `model.ts`, `types.ts`. Notas superiores de AGENTS/estado/ramas/próximos pasos y esta guía.

Sin cambios de servidor, datos reales, permisos o esquema 27; sin migración, siembra del piloto o cambios a Google/correos.

## Comprobaciones realizadas

- ESLint, typecheck, build y git diff --check correctos. 11 pruebas existentes del historial API correctas: prioridad, autenticación/origen/propiedad, lectura sin mutación, archivado normal, borrado confirmado, selección y persistencia. No se repite batería histórica completa.
- Brave aislado con fixture ficticia: menú, teclado/foco/Escape, exclusión de paneles, edición directa centrada, cuenta privada, enlaces a colección/envíos/compañero y ausencia de controles privados en su espacio. Visualización del estado Google vinculado simulada solo en la fixture; no se repitió OAuth real.
- Lectura comprobada con peticiones reales contra fixture: abrir/cerrar sin ver novedades no archivó ninguna; tras desplazarse solo se archivaron las visibles al cerrar. Tras descontar filtros fijos, IDs esperados y archivados coincidieron exactamente. Importantes conservaron su estado hasta pulsar Marcar leído.
- Borrado individual, advertencia de vaciado, cancelación por Escape conservando la bandeja y vaciado sin tocar Sin leer. Fallo HTTP 500 inyectado: panel abierto y reintento correcto. El error de consola esperado corresponde solo a esta inyección; no hubo excepciones de página.
- Claro/oscuro a 1440/768/375/320: 16 combinaciones de panel/tema/ancho sin desbordamiento horizontal. Capturas de escritorio/móvil revisadas, guardadas fuera de Git en `Entregables/Cuenta-notificaciones-2026-11-30`.
- Opera GX aislado a 390: paneles contenidos, Tab/Shift+Tab, Escape y devolución del foco correctos, sin excepciones de página. No son dispositivos físicos ni auditoría completa de accesibilidad.

Publicación final y verificación pública se registran en el PR y evidencia privada ignorada después del último despliegue, sin otro despliegue solo documental. No repetir cargas, migraciones, siembras o configuración institucional por este cambio.
