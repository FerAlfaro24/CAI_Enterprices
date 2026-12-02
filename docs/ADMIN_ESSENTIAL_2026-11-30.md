# Coordinación esencial — 30-11-2026

Rediseño autorizado tras el diagnóstico del panel. Rama `design/cai-admin-esencial-2026-11-30`, desde `7a5cc15`; destino `ops/cai-railway-pilot-2026-11-25`. La versión anterior queda recuperable en ese commit. Sin cambios de esquema27, migraciones, cuentas reales o dependencias.

## Organización vigente

- Ocho entradas: Inicio, Revisiones, Alumnos, Contenido de CAI, Retos e insignias, Moderación, Consultas y Ajustes. Crear permanece en cabecera con publicación, aviso o álbum. Rutas históricas de solicitudes/publicaciones/galería/retos/insignias redirigen a su área nueva.
- Inicio: tres pendientes actuales (ingresos, publicaciones de alumnos y logros), accesos de trabajo y un resumen discreto del directorio. Se retiran gráficas y contadores duplicados de esta vista.
- Revisiones: ingresos, publicaciones y logros en una misma área, conservando revisión de imágenes, decisiones, motivos y confirmaciones. El contenido oficial queda separado. Los logros distinguen validar en privado y validar/publicar según lo solicitado; los comentarios siguen siendo inmediatos.
- Contenido de CAI: avisos, publicaciones oficiales y fotos/álbumes. Vista previa del publicador con texto, imágenes y ubicación real. El enlace posterior lleva al contenido correspondiente. Álbumes con portada y acceso a sus fotos, sin repetirlas en la lista de sueltas; se conserva compartir/quitar de Inicio y retirada confirmada.
- Retos e insignias: calendario/banco común y reconocimientos. Sin cambios de preguntas, puntos, clasificaciones, requisitos o premios. Las solicitudes antiguas de insignias pasan al archivo histórico.
- Alumnos: clase y acceso como filtros principales; grupos anteriores solo si hay datos históricos. Ficha con estado efectivo, activación/correo, cambio de clase y expediente privado.
- Moderación: publicaciones/comentarios y suspensiones. La ficha enlaza directamente a la bandeja de suspensiones. Las consultas de contacto se separan de las notificaciones internas.
- Ajustes: participación, equipo, seguridad, herramientas avanzadas y archivo histórico. Catálogo de grupos, importador de material y registro interno conservados fuera del trabajo diario. No se borra su historial.

## Contadores y suspensión

Corrección del diagnóstico inicial: `/badge-counts` **ya sumaba** aprendizajes pendientes y solicitudes antiguas. Se conservó `counts.pending` compatible y se añadieron `learningPending`/`legacyPending` para mostrar y dirigir cada tipo correctamente. No se estaba reparando una suma ausente.

`/students` añade, solo para administración, el motivo y finalización de la medida activa de moderación. Se conserva `status` como estado manual de inscripción; la interfaz deriva el estado efectivo sin sobreescribirlo. Levantar una medida de moderación no reactiva una inscripción suspendida y viceversa. Expiradas/revocadas dejan de señalarse como bloqueo. La ficha evita ofrecer una reactivación engañosa cuando continúa la otra medida. No se modifica la lógica de sanción ni se conceden accesos nuevos.

## Presentación

Identidad Canela, tipografía existente, claro/oscuro, navegación compacta, bandejas diferenciadas y fotografías en revisión. Sin secciones decorativas grandes en el trabajo diario. Menú móvil con foco al terminar su transición, Tab/Shift+Tab contenidos, Escape y devolución de foco; también movimiento reducido. El menú Crear cierra al elegir, hacer clic fuera o pulsar Escape.

## Archivos

Nuevos: `src/pages/AdminReviewsPage.tsx`, `AdminContentPage.tsx`, `AdminLearningPage.tsx`, `server/tests/admin-workspace.test.ts`.

Ajustados: `src/app/router.tsx`, `src/layouts/AdminLayout.tsx`, `src/features/admin/admin.module.css`, `useAdminConnection.ts`; componentes administrativos `OfficialPublisher`, `GalleryAlbumList`, `LearningReviews`, `RequestReview`, `StudentDialog`, `posts`; páginas administrativas Inicio, Alumnos, Publicaciones, Publicador, Galería, Retos, Insignias, Moderación, Consultas y Ajustes. API/contratos/serialización: `server/app.ts`, `contracts.ts`, `access-repository.ts`, `src/features/local-access/api.ts`. Esta guía y notas de continuidad.

## Comprobaciones

- ESLint, typecheck, build y diff correctos.
- Pruebas de servidor dirigidas: nuevos contadores separados, validar sin publicación, acceso administrativo, medida vigente/revocada/vencida; suites existentes de moderación y gestión de publicaciones. Sin repetir toda la batería histórica. Migraciones históricas que ejercitan esas suites son solo de sus fixtures, no del piloto.
- Brave aislado: ingreso ficticio/aprobación/ficha por activar; clase con las tres opciones; logro privado validado sin aparecer en feed; logro compartido validado/publicado; publicación normal aprobada; aviso creado desde su acceso directo, vista previa/listado/detalle; álbum con imagen subido solo a Galería y después compartido en Inicio; fotos del álbum accesibles separadamente; suspensión temporal mostrada en directorio/ficha y levantada desde Moderación.
- Navegación de las áreas principales a1440/375 en claro/oscuro, sin desbordamientos observados. Revisión completa adicional móvil oscuro y menú a320. Capturas finales Inicio/Galería a1440/375 ambos temas fuera de Git: `Entregables/Admin-esencial-2026-11-30`.
- Opera GX390: navegación móvil, Revisiones ambos temas y publicador de aviso con vista previa. Sin publicar desde Opera. Teclado del menú móvil, Escape, foco y movimiento reducido verificados en Brave. No son dispositivos físicos ni auditoría integral de accesibilidad.
- Se detectó y corrigió el formato de fecha del nuevo listado al poblar avisos y el foco inicial durante la transición del menú móvil. Repetición posterior sin errores de consola/página. Una pasada acelerada de muchas pantallas alcanzó el límite global600/min de la fixture; se reinició solo el servidor ficticio y se completó la revisión, sin relajar límites del producto.
- No se probó de nuevo Gmail/OAuth real, pagos, dispositivos físicos ni administración de cuentas reales. Todo contenido y medidas de QA permanecen exclusivamente en la fixture local. Comunidad de alumnos, datos reales y permisos existentes conservados.

Publicación posterior al último commit y comprobación pública se registran en el PR y evidencia privada ignorada, sin segundo despliegue documental. No repetir cargas de material, siembras, migraciones o configuración institucional por esta entrega.

## Corrección de bandejas y álbum · 2 de diciembre de 2026

Rama `fix/cai-bandejas-logros-album-2026-12-02`, desde53a1710, destino piloto ops. Sin migración ni cambios de datos reales/esquema27.

Publicaciones muestra historias normales. Logros reúne aprendizajes personales (privados o enviados para compartir), incluidos los ya validados cuya publicación sigue pendiente, y los otros logros/insignias compartidos anteriores. Estos últimos mantienen sus acciones de revisión de publicaciones. Una clasificación común alimenta Inicio, pestañas y contador lateral; los aprendizajes vinculados no se suman dos veces.

La consulta y decisión de Logros consideran el estado pendiente de la publicación además de la validación privada: publicar después de validar ya no desaparece de la bandeja ni exige perder la validación. Se conserva el control de revisión, autorización activa y privacidad. En Fotos y álbumes se retira el enlace superior duplicado; permanece Crear álbum junto a Subir una foto, que abre el publicador existente.

Archivos: `server/learning.ts`, `server/tests/admin-workspace.test.ts`, nuevo `src/features/admin/reviewQueues.ts`, `src/features/admin/components/LearningReviews.tsx`, `src/layouts/AdminLayout.tsx` y páginas AdminPage/AdminReviewsPage/AdminPostsPage/AdminContentPage; este informe y notas de continuidad.

Pruebas:25 comprobaciones de admin-workspace/learning correctas, incluidas nuevas regresiones de reparto, conteo único y publicación de logro previamente validado con protección contra revisión repetida. Lint, typecheck/build y diff correctos. Brave aislado con base nueva ficticia: una historia solo en Publicaciones, tres aprendizajes y un logro anterior solo en Logros; contador4 que pasa a3 al publicar el ya validado. Un único Crear álbum abre el formulario existente. Móvil375 claro/oscuro sin desbordamiento y logro privado visible. Sin modificar producción, cuentas reales ni fotos. No se repitieron Gmail/OAuth, la batería histórica completa ni dispositivos físicos. Publicación y comprobación pública posteriores se registran en el PR/evidencia ignorada.

### Preferencia de acceso a álbum · 2 de diciembre de 2026

El titular prefiere conservar el botón rojo superior que navega a `/admin/crear-publicacion?tipo=album`. Se restaura en AdminContentPage y se elimina el acceso local junto a Subir una foto, incluido el modo incrustado redundante de AdminGalleryPage. Sustituye únicamente la elección del botón del ajuste anterior; las bandejas corregidas se conservan. Rama `fix/cai-album-boton-superior-2026-12-02`, desdebee4559, destino piloto ops. Lint, typecheck/build y diff correctos; Brave aislado: un enlace superior Canela, cero botones locales duplicados, Subir una foto conservado, navegación al publicador de álbum y móvil375 sin desbordamiento. Solo interfaz, sin envíos de prueba nuevos, servidor, datos o esquema27.

## Dashboard sencillo - 2 de diciembre de 2026

Por petición expresa se añade un resumen visual compacto a Inicio: alumnos inscritos, inscripciones activas sin suspensión vigente, publicaciones publicadas con feedVisible distinto de false y distribución por Inglés/Francés/Español. Expedientes de programas históricos se identifican aparte, sin adivinar clase ni dividir comunidad. Contadores calculados desde la conexión existente; Actualizar conserva su función. Sin consultas nuevas, dependencias, servidor, base ni permisos.

Archivos: AdminDashboard.tsx, AdminPage.tsx y admin.module.css. Identidad Canela/oliva/mostaza, temas y móvil. Se elimina la nota de directorio inferior repetida. Lint/typecheck/build correctos; Brave aislado1440/375, enlace al directorio, Actualizar y modo oscuro móvil sin desbordamiento. Sin pruebas de cuentas reales ni nueva matriz completa. Publicación y comprobación final en el PR de esta rama.

## Dashboard visual ampliado - 2 de diciembre de 2026

Corrección solicitada: el resumen compacto no era suficientemente visual/grande. Cuatro indicadores con números grandes, gráfico de líneas/áreas para las cuatro últimas semanas (altas de alumnos y publicaciones creadas según las fechas existentes, semanas UTC de connectedMetrics) y anillo de alumnos por clase con leyenda y total. No se inventan crecimiento, porcentajes ni actividad. Semana actual parcial indicada. Se reutilizan charts/connectedMetrics y los datos ya cargados. Contador de pendientes viene de las tres bandejas vigentes, sin duplicar aprendizajes.

Archivos: AdminDashboard.tsx, AdminPage.tsx y admin.module.css; reemplazados estilos compactos sin conservar reglas muertas. Lint/typecheck/build correctos. Brave aislado1440/375: cifras, gráfica accesible con tabla oculta y leyenda, móvil oscuro sin desbordamiento ni errores de ejecución. Sin nuevos envíos, pruebas de cuentas reales o cambios de servidor/base/permisos. Publicación y disponibilidad final en el PR.
