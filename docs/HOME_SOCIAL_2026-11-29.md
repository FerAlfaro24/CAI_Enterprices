**Bienvenida y podio vigentes29-11:** ilustración permanente autorizada (sin sistema de temporadas), selección individual y botón «Saludar a [nombre]»; podio semanal lila/dorado, posición propia y distancia calculada con puntos/puestos reales. [Diseño, pruebas y publicación](WELCOME_PODIUM_2026-11-29.md). Rama design/cai-bienvenida-podio-2026-11-29 desde0770c04; respaldo backup/cai-antes-tarjetas-bienvenida-top-2026-11-29. Destino ops, esquema26 sin migración. Cabecera/publicaciones/Retos completos conservados; no repetir Google/correos/siembras.

**Publicaciones vigentes29-11:** listado sin doble marco, tarjetas suaves/fotos mayores, dos comentarios públicos recientes y reacciones confirmadas con selección/check y animación accesible. [Cambios, permisos, pruebas y publicación](FEED_CONVERSATIONS_2026-11-29.md). Rama design/cai-feed-conversaciones-2026-11-29 desdea3d7217; respaldo backup/cai-antes-feed-conversaciones-2026-11-29. Publicado20c0b39/PR59 en ops/cai-railway-pilot-2026-11-25; Railway correcto, esquema26 sin migración. Cierre visual/documental en fix/cai-reacciones-claves-2026-11-29. Cabecera y funciones de Inicio conservadas. No repetir Google/correos/siembras.

# Inicio: avisos de CAI y convivencia

Decisión del titular29-11-2026, posterior a Galería editorial. Rama `design/cai-inicio-avisos-social-2026-11-29`, desde `444e5e5`; respaldo de código `backup/cai-antes-inicio-social-2026-11-29`. Destino: solo piloto `ops/cai-railway-pilot-2026-11-25`. No cambiar main/release ni Google/Gmail. **Esquema26, sin migración ni dependencias nuevas.**

## Diseño y comportamiento vigentes

- Una sola cabecera roja: avisos institucionales vigentes, del más reciente al antiguo, cada6 segundos. Flechas, contador y pausa; tocar una flecha deja el avance en pausa. También se pausa con ratón/foco, pestaña oculta o movimiento reducido. «Leer aviso completo» abre el detalle existente; «Ir a la Galería» cambia de sección. Sin Compartir/Retos en la cabecera, sin decoración de temporada ni estadísticas.
- Tres fotos de la galería autorizada del alumno a la derecha. Selección diaria determinista en calendario CDMX, estable al recargar y compartida cuando coinciden las fotos autorizadas. Baraja circular de IDs, con orden diario; evita repetir las del día anterior si hay al menos seis. No supone que un algoritmo reconozca personas ni garantiza a nadie aparecer. Se actualiza el día incluso al dejar la página abierta. Nunca se toman imágenes de publicaciones de alumnos ni se almacenan URLs privadas fuera de la sesión.
- Sin avisos: bienvenida general; sin fotos: composición vacía prevista. Las fotos complementan los avisos, no se convierten en anuncios. Se conserva el acceso completo a imágenes en Galería.
- Feed cronológico con Todo/Logros/Fotos. Compartir queda junto a las publicaciones. Tarjetas con texto/foto lateral en escritorio y apiladas en móvil. Se conservan reacciones, conversaciones, moderación y visor. Se retira la banda redundante de álbumes al pie; siguen disponibles en Galería.
- Reto diario: ilustración SVG propia del camino a una cumbre, pregunta/progreso/puntos reales y acceso a la práctica existente. Errores y aciertos se distinguen también con cruz/check. No se inventan preguntas, puntos ni participación.
- Nuevas personas de los últimos siete días: hasta cuatro avatares con acceso a Mi espacio y botón individual Saludar. Solo alumnos aprobados/activos pueden recibirlo; el servidor rechaza suspendidos y destinatarios antiguos/no disponibles. Sin correos ni texto libre.
- Top semanal: podio, posición propia y Top10 desplegable; se conservan reglas, empates y todos los participantes. Retos conserva sus periodos y puntuación.

## Bienvenidas persistentes

GET `/api/local/student/welcomes` devuelve únicamente los identificadores públicos a quienes el alumno actual ya saludó. POST `/api/local/student/members/:publicId/welcome` envía un mensaje fijo a sus notificaciones. Sesión y origen se validan por el flujo existente; límite30 intentos/hora. No admite identidad del emisor, prioridad ni texto del cliente.

Se reutiliza `local_notices`: `kind=community-welcome:<publicId del emisor>`, destinatario privado y transacción `BEGIN IMMEDIATE`. Antes de insertar se comprueba el recibo, incluso si la notificación ya se archivó/descartó. Así reintentar o pulsar desde dos ventanas no duplica saludos. El historial conserva el recibo; **no borrar físicamente esos registros** en futuras limpiezas. Son avisos ordinarios que respetan el cierre automático de Sin leer. No son mensajes de correo ni solicitudes administrativas importantes.

## Archivos y validación nueva

- Cabecera: `NoticeHomeHero.tsx`, CSS y `shared/daily-gallery.ts`. Sustituye el antiguo `ConnectedHomeHero`; la demostración ilustrativa separada se conserva.
- Inicio: `HomeView`, filtros por chips, `SocialHomePanels`, tarjetas y CSS del Top compacto. La galería, retos completos, perfiles y sus permisos no se rediseñan en esta entrega.
- Servidor: `welcomes.ts`, dos rutas en `app.ts` y API cliente. Sin tocar bases habituales, secretos, imágenes privadas en Git o infraestructura.
- **13 resultados correctos de servidor** (selección diaria y bienvenidas, más regresión de notificaciones). Incluyen CDMX/medianoche, orden de entrada independiente, no duplicados, reintentos concurrentes, historial descartado, destinatario ajeno, clases distintas, suspensión, antigüedad, cuerpo y origen inválidos.
- Lint, typecheck y build correctos. No se repitieron los420 resultados históricos porque no cambió el esquema ni el resto de servicios.
- Brave: claro/oscuro a1440/768/375/320 sin desbordamiento; controles de avisos y pausa con interacción/movimiento reducido, cambio tras6s, fotos estables al recargar, filtros, saludo persistente, detalle/Escape, Galería, Retos y Top10. Opera1440/375: sin desbordamiento, flecha de aviso y enlace a Galería correctos. Datos y contraseñas ficticios en `.local/tests`; no se enviaron saludos reales.
- Se inspeccionaron capturas de escritorio/móvil y bienvenida. Se compactó la cabecera móvil tras observarla. Capturas fuera de Git en `../Entregables/Inicio-social-2026-11-29/`.
- Límite del guion: la simulación por interceptación de respuestas para el estado sin avisos/fotos falló con `Route is already handled`; se retiraron sus interceptores y se repitió la navegación normal. Después se caducaron avisos y se desactivó solo la visibilidad de galería en la fixture desechable `editorial-browser-gu9peq`: se comprobó bienvenida general, cero controles/fotos, enlace a Galería y ausencia de desbordamiento. **Ningún aviso/foto real se modificó.** El reloj simulado tampoco dio una medición exacta útil; la comprobación de avance/pausa se hizo después con tiempo real. La única advertencia observada era la de Motion al activar movimiento reducido; sin errores de consola en el recorrido final.

## Publicación

Publicado `bb9f148` / PR57 en `ops/cai-railway-pilot-2026-11-25`. Railway `7fb7e252-137c-434a-95fc-21a542d38adf` terminó correctamente; `/api/local/ready` devolvió200 con esquema26. Respaldo remoto `backup/cai-antes-inicio-social-2026-11-29` en444e5e5. No migración ni carga de datos de ejemplo nueva.

La revisión visual y las bienvenidas se comprobaron con la fixture aislada, no con cuentas reales del piloto. No se crearon avisos ficticios, se enviaron saludos reales ni se repitió el acceso de Google. Las fotos provienen de la galería privada existente. Se cerraron las pestañas y los puertos3308/4708 de la muestra. El cierre documental queda en `docs/cai-cierre-inicio-social-2026-11-29`; conservar los puntos anteriores como evidencia, no como tareas pendientes.
