# CAI — correo de solicitud recibida y entregabilidad, 28-11-2026

**Requisito obligatorio preparado — 28-11:** [Contraseña para todo alumno](GOOGLE_REQUIRED_PASSWORD.md), rama `feat/cai-google-required-password-2026-11-28`, sobre acuse1218d5d/PR#45. Google no permite entrar sin contraseña de CAI: crearla desde correo de aprobación o primer acceso es obligatorio, mínimo8; luego ambos métodos conservan el mismo perfil. Cubre Google ya aprobado sin contraseña, sin alterar claves existentes. 381 servidor y54 UI correctas, tipos/build/lint. Preparado, **no desplegado**; requiere autorización conjunta de integración y actualización23→24 con respaldo del piloto, sin cambios en Vercel/main/release. Esta decisión sustituye cualquier descripción anterior de acceso Google sin contraseña u opción voluntaria.

## Estado

Rama `feat/cai-request-receipt-email-2026-11-28`, desde el piloto `ops/cai-railway-pilot-2026-11-25`/68db653. El commit95f6292 conserva primero la evidencia de activación hospedada de CAI-0003. Mejora preparada y probada, **no instalada en Railway**. El piloto publicado mantiene esquema23 y el comportamiento anterior hasta autorización específica para actualizarlo. No fusionar a la rama de autodeploy ni cambiar su base implícitamente.

## Recorrido

1. El alumno termina el formulario y envía una solicitud válida, normal o con Google. Autorizar Google sin terminar el formulario no envía este correo.
2. La misma transacción guarda la solicitud y un acuse pendiente. Se envía «Recibimos tu solicitud en CAI», con folio, revisión pendiente y explicación de que todavía no concede acceso. No incluye edad, nombre completo, expediente ni tokens.
3. Coordinación revisa y aprueba. El correo separado de aprobación continúa igual: entrar con Google o activar contraseña.

La pantalla confirma la solicitud guardada, indica revisar bandeja/Spam y evita pedir una segunda solicitud. Google puede consultar el estado de su acuse con su propia sesión. Sin proveedor no se promete un correo; si falla, la solicitud sigue pendiente y guardada.

## Persistencia y privacidad

Nueva tabla `request_receipts`, esquema24. Un trabajo por solicitud, transacción con el alta, idempotencia y reclamación atómica; estados pending/sending/accepted/failed/cancelled. Los pendientes vencidos o de solicitudes ya decididas se cancelan. Tras una interrupción de envío no se repite automáticamente un POST incierto. Ningún trabajo se crea para solicitudes históricas, incluyendo las existentes del usuario. No se guardan errores privados ni tokens de activación; el acuse no crea alumnos, cuentas, sesiones o invitaciones.

Se reutiliza el transporte SMTP/Gmail API existente, sin dependencia o permiso nuevos. Remitente visible CAI Comunidad y misma dirección real autorizada. Correo con texto y HTML, sin imágenes remotas, acortadores o remitentes falsificados. La aceptación del proveedor no garantiza la carpeta de destino.

## Spam: alcance real

No se han leído las cabeceras del mensaje que el titular encontró en Spam; su causa sigue sin confirmar. Gmail decide la carpeta por autenticación y otras señales; cambiar el código no garantiza Recibidos. El usuario puede marcar el mensaje legítimo como No es spam. El nombre reconocible y el contenido claro ayudan a identificar el mensaje, no demuestran una mejora medida de entregabilidad. No se añadió lectura de Gmail, filtros en buzones ajenos, pagos ni DNS inventados para gmail.com.

Fuentes primarias: [directrices de Gmail](https://support.google.com/mail/answer/81126), [comprobar autenticación del mensaje](https://support.google.com/mail/answer/180707), [envío mediante Gmail API](https://developers.google.com/workspace/gmail/api/guides/sending). Un dominio propio y autenticación institucional pueden evaluarse para la entrega definitiva, sin contratarlos para esta mejora.

## Activación pendiente, con respaldo

No se ejecutó ninguno de estos pasos contra Railway. El titular debe autorizar la actualización del piloto: cambia su base23→24 y habrá una breve interrupción. Mantener CAI_INITIALIZE_EMPTY=false y el mismo volumen, origen, permisos Google y credencial Gmail. No mezclar estos cambios con Vercel, main o release.

Para Railway, comprobar primero el servicio cai-piloto y su único volumen /data. Preparar `CAI_UPGRADE_REQUEST_RECEIPTS=23-to-24` y publicar la revisión24 mediante una integración explícitamente autorizada. `railway-start.ts` ejecuta el paso antes de abrir API/proxy y después de bajar a UID1000: valida origen23, crea respaldo SQLite con permiso600, verifica integridad/esquema/datos del respaldo, aplica únicamente la nueva tabla/migración y comprueba24. Sin valor exacto no actualiza; una base24 ya válida no se vuelve a migrar ni se crea otro respaldo. Retirar la autorización después de comprobar el despliegue. [Railway impide dos despliegues activos sobre el mismo volumen y advierte de una breve interrupción](https://docs.railway.com/volumes/reference).

Alternativa solo con servicio detenido y configuración productiva explícita:

```powershell
node server/upgrade-request-receipts.ts --confirm-23-to-24 --service-stopped
```

El arranque normal exige24 y no migra una base23 sin autorización. No ejecutar local:setup ni recrear la base. Si falla, conservar respaldo y estado para revisión; no restaurar automáticamente ni reiniciar credenciales. Un rollback de código a23 exige planear también la base: no afirmar que basta revertir el despliegue. La restauración de la copia23 en otra carpeta se probó solo con fixtures.

Después de autorizar: comprobar ready, registro nuevo exclusivamente hacia el buzón institucional permitido, llegada del acuse, aprobación separada, ausencia de duplicados y persistencia. No reenviar retrospectivamente a todos los alumnos ni usar direcciones example.test como destinatarios reales.

## Pruebas nuevas

- 374 pruebas de servidor correctas; cero fallos, omitidas o canceladas. Incluye acuse normal/Google, idempotencia, fallo sin pérdida de solicitud, reanudación, cancelación, rollback, privacidad y MIME Gmail con proveedor sustituido.
- Actualización23→24 probada en carpetas nuevas bajo .local/tests: respaldo23 verificado/restaurado en carpeta distinta, datos y hash de administrador intactos, cero acuses históricos, rechazo de otra versión, confirmación requerida, valor exacto de autorización y arranque repetido sin nueva copia.
- 62 comprobaciones UI completas: Brave26 de regresión de acceso +18 del acuse; Opera GX18 del acuse. Registro normal, Google y fallo de proveedor, un único correo con folio, sin acceso antes de aprobación y adaptación1440/375/320; capturas móviles inspeccionadas, sin errores de consola/ejecución. Google y buzón sustituidos solo en estas fixtures.
- Tipos/build y ESLint de archivos cambiados correctos. Logs y capturas privados en .local/tests, ignorados. Sin envío real de este nuevo acuse, medición de Spam o migración hospedada todavía.

## Continuidad

La recuperación hospedada de CAI-0003 quedó preparada el27-11, con enlace vencido ese mismo día; no darla por completada ni reenviarla por leer esta guía. Activación/entrada y sesión tras recarga sí comprobadas. Mínimo administrativo8 sigue autorizado pero pospuesto. No se implementaron Top o vídeos.
