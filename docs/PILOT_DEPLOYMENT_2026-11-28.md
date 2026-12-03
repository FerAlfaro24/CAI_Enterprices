# Piloto CAI — actualización autorizada del 28-11-2026

## Estado vigente

Publicado en [CAI Railway](https://cai-piloto-production.up.railway.app/), rama `ops/cai-railway-pilot-2026-11-25`. El titular autorizó integrar las mejoras de acuse y contraseña obligatoria, respaldar y actualizar la base, con reinicio breve y pruebas de correo únicamente hacia el buzón institucional. Código integrado por avance directo hasta `03aba45`: PR#45/1218d5d y PR#46/03aba45. GitHub reconoce PR#45 como fusionada; PR#46 se conserva como registro de la integración directa. PR#44 sigue en borrador, sin fusionar a release.

Todo alumno necesita crear una contraseña propia de CAI, incluso si entra con Google. Se permite crearla desde el correo de aprobación o desde el primer acceso Google aprobado. Mínimo8, máximo128, sin exigir números o símbolos. Las contraseñas existentes se conservan. El correo de solicitud recibida confirma folio y espera; no aprueba ni activa la cuenta. [Detalle funcional](GOOGLE_REQUIRED_PASSWORD.md) y [acuse/entregabilidad](REQUEST_RECEIPTS.md).

## Actualización y respaldo comprobados en Railway

- Mismo servicio cai-piloto, volumen exclusivo `/data`, una réplica; no se recreó la base. `CAI_INITIALIZE_EMPTY=false` comprobado en ejecución.
- Actualización explícita23→24 en despliegue `51409f79-fe4e-4d5a-9027-a8056014d275`, log a las15:16:50 de Ciudad de México. Respaldo previo verificado: `/data/backups/cai-2026-11-28T21-16-49-447Z-5f7c8937.sqlite`.
- Respaldo23 y base24 comparados:4 solicitudes,4 alumnos,1 cuenta de contraseña,0 publicaciones y0 imágenes; los mismos conteos tras actualizar. Cero errores de claves foráneas;0 acuses históricos. Son conteos anteriores a la nueva fixture CAI-0005.
- Se retiró la autorización temporal `CAI_UPGRADE_REQUEST_RECEIPTS`; despliegue `4fd34f37-a4a5-4020-8bed-f95dc8e6bc42` Online. Consola verificó base24 válida, ausencia de esa variable y bootstrap deshabilitado. No repetir la migración por leer instrucciones históricas.
- No hubo cambios en Vercel, main/release, configuración privada Gmail o permisos Google, ni pagos. El respaldo sigue en el volumen; copia externa y ensayo de restauración hospedada continúan pendientes.

## Pruebas nuevas en el sitio publicado

1. Disponibilidad de API, configuración Google y correo activas; alumnos y buzón QA protegidos401 sin sesión. Base, credenciales Gmail y `.env` no accesibles404. Formulario real visible.
2. Brave aislado: registro ficticio CAI-0005, Prueba Actualización, con alias del mismo buzón institucional. Reintento idéntico devuelve el mismo folio, sin crear otra solicitud. Recorrido a1440/375/320 sin errores de ejecución.
3. Gmail institucional: «Recibimos tu solicitud en CAI», folio CAI-0005 y revisión pendiente recibidos en **Recibidos** a las15:20. Solo se consultó el mensaje de prueba autorizado.
4. Panel administrativo: entrada válida y aprobación únicamente de CAI-0005. Pasó de1 pendiente/4 aprobadas a0 pendientes/5 aprobadas. No se modificaron otras solicitudes. El estado histórico de CAI-0001 en informes previos no describe necesariamente el actual: no enviar a example.test.
5. Correo separado «Tu solicitud de CAI fue aprobada» recibido en **Recibidos** a las15:24. Su botón abre el origen canónico y el formulario de creación con mínimo8, mostrar/ocultar y confirmación. No se introdujo ni creó una contraseña real por el titular.

Los dos mensajes recibidos no prueban que todos los destinatarios recibirán en Recibidos. No se diagnosticaron las cabeceras del Spam anterior. El acuse ya recibido todavía contenía la frase anterior «entrar con Google o elegir tu contraseña»; se corrigió el texto para nuevos envíos, sin modificar retrospectivamente el mensaje.

## Evidencia previa y límites

Antes de desplegar `03aba45`:381 pruebas de servidor y54 comprobaciones UI completas (27 Brave/27 Opera) correctas, tipos/build/ESLint. Google y correo sustituidos en esas fixtures: ambas vías de creación, bloqueo401/403 antes de contraseña, identidad común, enlace de un uso y1440/375/320. Se conserva esa evidencia; no se volvió a ejecutar toda la matriz para publicar.

Tras aclarar el texto del acuse:28 pruebas específicas de correo, acuse y contraseña Google correctas, tipos/build y ESLint de los dos archivos modificados correctos. El primer intento restringido dio EACCES al conectar con su propia fixture HTTP local; repetido con conexión local autorizada terminó28/28, sin correos externos. La comprobación del texto cubre versión HTML y texto. PR#46 cerrada como integrada por avance directo, sin commit de fusión ni eliminación de ramas; PR#45 figura fusionada en GitHub.

La comprobación nueva del selector Google real fue bloqueada por la revisión automática de permisos: observar accounts.google.com podía exponer otras cuentas personales de la sesión. No se eludió el bloqueo ni se cambió la configuración Google. Pendiente comprobación manual del primer acceso Google sin contraseña y creación real por el titular. No afirmar que se completaron en Railway en esta sesión.

También pendientes: recuperación hospedada previa de CAI-0003 (el enlace del27-11 venció), prueba con dos dispositivos físicos/2–3 participantes, material oficial privado, privacidad final y continuidad de crédito/autorización Gmail antes del lunes30. Mínimo administrativo8 sigue pospuesto; Top requiere decisión del cliente y vídeos siguen opcionales.

No guardar contraseñas, enlaces privados de activación, bases ni credenciales en Git. No crear alumnos o reenviar correos históricos para repetir esta comprobación.
