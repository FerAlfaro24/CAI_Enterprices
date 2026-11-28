# CAI — correo de solicitud recibida y entregabilidad, 28-11-2026

**Publicado y comprobado — 28-11:** continuar en `ops/cai-railway-pilot-2026-11-25`, con acuse por correo y contraseña de CAI obligatoria también para Google. Integración autorizada hasta `03aba45`; base24 tras respaldo23 verificado, autorización temporal retirada y bootstrap=false. CAI-0005 registrada/aprobada; acuse y aprobación recibidos en Recibidos del buzón institucional, formulario de contraseña abierto. [Despliegue, evidencia y pendientes](PILOT_DEPLOYMENT_2026-11-28.md). Google real pendiente de comprobación manual por bloqueo de permisos del navegador; no crear contraseñas por el titular. Vercel/main/release y claves existentes conservados.

Los estados fechados siguientes conservan evidencia histórica; ante contradicciones prevalece el informe del28-11. No repetir permisos, migración o envíos históricos.

## Estado

Rama `feat/cai-request-receipt-email-2026-11-28`, desde el piloto `ops/cai-railway-pilot-2026-11-25`/68db653. El commit95f6292 conserva primero la evidencia de activación hospedada de CAI-0003. Mejora integrada con autorización en la rama ops y publicada en Railway con esquema24, respaldo23 verificado y bandera temporal retirada. El [informe del28-11](PILOT_DEPLOYMENT_2026-11-28.md) registra el acuse real y la aprobación recibidos en Gmail institucional.

## Recorrido

1. El alumno termina el formulario y envía una solicitud válida, normal o con Google. Autorizar Google sin terminar el formulario no envía este correo.
2. La misma transacción guarda la solicitud y un acuse pendiente. Se envía «Recibimos tu solicitud en CAI», con folio, revisión pendiente y explicación de que todavía no concede acceso. No incluye edad, nombre completo, expediente ni tokens.
3. Coordinación revisa y aprueba. El correo separado de aprobación exige crear contraseña de CAI, también para Google. Después se puede entrar por ambos métodos al mismo perfil.

La pantalla confirma la solicitud guardada, indica revisar bandeja/Spam y evita pedir una segunda solicitud. Google puede consultar el estado de su acuse con su propia sesión. Sin proveedor no se promete un correo; si falla, la solicitud sigue pendiente y guardada.

## Persistencia y privacidad

Nueva tabla `request_receipts`, esquema24. Un trabajo por solicitud, transacción con el alta, idempotencia y reclamación atómica; estados pending/sending/accepted/failed/cancelled. Los pendientes vencidos o de solicitudes ya decididas se cancelan. Tras una interrupción de envío no se repite automáticamente un POST incierto. Ningún trabajo se crea para solicitudes históricas, incluyendo las existentes del usuario. No se guardan errores privados ni tokens de activación; el acuse no crea alumnos, cuentas, sesiones o invitaciones.

Se reutiliza el transporte SMTP/Gmail API existente, sin dependencia o permiso nuevos. Remitente visible CAI Comunidad y misma dirección real autorizada. Correo con texto y HTML, sin imágenes remotas, acortadores o remitentes falsificados. La aceptación del proveedor no garantiza la carpeta de destino.

## Spam: alcance real

No se han leído las cabeceras del mensaje que el titular encontró en Spam; su causa sigue sin confirmar. Gmail decide la carpeta por autenticación y otras señales; cambiar el código no garantiza Recibidos. El usuario puede marcar el mensaje legítimo como No es spam. El nombre reconocible y el contenido claro ayudan a identificar el mensaje, no demuestran una mejora medida de entregabilidad. No se añadió lectura de Gmail, filtros en buzones ajenos, pagos ni DNS inventados para gmail.com.

Fuentes primarias: [directrices de Gmail](https://support.google.com/mail/answer/81126), [comprobar autenticación del mensaje](https://support.google.com/mail/answer/180707), [envío mediante Gmail API](https://developers.google.com/workspace/gmail/api/guides/sending). Un dominio propio y autenticación institucional pueden evaluarse para la entrega definitiva, sin contratarlos para esta mejora.

## Procedimiento de actualización ejecutado — referencia histórica

Estos pasos se ejecutaron con autorización del titular el28-11 y quedaron comprobados. No repetirlos: Railway ya está en24 y la bandera fue retirada. La descripción siguiente explica el procedimiento aplicado; no es una tarea pendiente. Mantener CAI_INITIALIZE_EMPTY=false y el mismo volumen, origen, permisos Google y credencial Gmail. No mezclar estos cambios con Vercel, main o release.

Para Railway, comprobar primero el servicio cai-piloto y su único volumen /data. Preparar `CAI_UPGRADE_REQUEST_RECEIPTS=23-to-24` y publicar la revisión24 mediante una integración explícitamente autorizada. `railway-start.ts` ejecuta el paso antes de abrir API/proxy y después de bajar a UID1000: valida origen23, crea respaldo SQLite con permiso600, verifica integridad/esquema/datos del respaldo, aplica únicamente la nueva tabla/migración y comprueba24. Sin valor exacto no actualiza; una base24 ya válida no se vuelve a migrar ni se crea otro respaldo. Retirar la autorización después de comprobar el despliegue. [Railway impide dos despliegues activos sobre el mismo volumen y advierte de una breve interrupción](https://docs.railway.com/volumes/reference).

Alternativa solo con servicio detenido y configuración productiva explícita:

```powershell
node server/upgrade-request-receipts.ts --confirm-23-to-24 --service-stopped
```

El arranque normal exige24 y no migra una base23 sin autorización. No ejecutar local:setup ni recrear la base. Si falla, conservar respaldo y estado para revisión; no restaurar automáticamente ni reiniciar credenciales. Un rollback de código a23 exige planear también la base: no afirmar que basta revertir el despliegue. La restauración de la copia23 en otra carpeta se probó solo con fixtures.

Comprobación posterior, ya realizada para el registro normal CAI-0005: comprobar ready, registro nuevo exclusivamente hacia el buzón institucional permitido, llegada del acuse, aprobación separada, ausencia de duplicados y persistencia. No reenviar retrospectivamente a todos los alumnos ni usar direcciones example.test como destinatarios reales.

## Pruebas de preparación anteriores al despliegue

- 374 pruebas de servidor correctas; cero fallos, omitidas o canceladas. Incluye acuse normal/Google, idempotencia, fallo sin pérdida de solicitud, reanudación, cancelación, rollback, privacidad y MIME Gmail con proveedor sustituido.
- Actualización23→24 probada en carpetas nuevas bajo .local/tests: respaldo23 verificado/restaurado en carpeta distinta, datos y hash de administrador intactos, cero acuses históricos, rechazo de otra versión, confirmación requerida, valor exacto de autorización y arranque repetido sin nueva copia.
- 62 comprobaciones UI completas: Brave26 de regresión de acceso +18 del acuse; Opera GX18 del acuse. Registro normal, Google y fallo de proveedor, un único correo con folio, sin acceso antes de aprobación y adaptación1440/375/320; capturas móviles inspeccionadas, sin errores de consola/ejecución. Google y buzón sustituidos solo en estas fixtures.
- Tipos/build y ESLint de archivos cambiados correctos. Logs y capturas privados en .local/tests, ignorados. En esa preparación todavía no hubo envío real ni migración hospedada. El informe del28-11 registra ambos después; no hay medición general de entregabilidad.

## Continuidad

La recuperación hospedada de CAI-0003 quedó preparada el27-11, con enlace vencido ese mismo día; no darla por completada ni reenviarla por leer esta guía. Activación/entrada y sesión tras recarga sí comprobadas. Mínimo administrativo8 sigue autorizado pero pospuesto. No se implementaron Top o vídeos.
