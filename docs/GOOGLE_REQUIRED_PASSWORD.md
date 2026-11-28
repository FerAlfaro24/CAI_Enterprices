# CAI — contraseña obligatoria para todos los alumnos, 28-11-2026

## Estado

Requisito expreso del titular: toda cuenta de alumno debe tener una contraseña de CAI, use o no Google para entrar. No es una opción voluntaria. Rama `feat/cai-google-required-password-2026-11-28`, sobre `feat/cai-request-receipt-email-2026-11-28`/1218d5d. Incluye el acuse de solicitud de PR#45; añade este requisito sin otra migración respecto al esquema24. **Publicado con autorización del titular**, integrado en `ops/cai-railway-pilot-2026-11-25` hasta03aba45. Railway usa esquema24 después de respaldo23 verificado. [Despliegue, pruebas reales y límites](PILOT_DEPLOYMENT_2026-11-28.md).

## Recorrido vigente

1. Registro normal o con Google → solicitud recibida → revisión de coordinación.
2. Aprobación por correo. Google recibe un botón Crear contraseña de CAI, enlace privado de un uso, además de Continuar con Google. La contraseña es de CAI, no cambia la de Google.
3. Si un alumno Google aprobado intenta entrar sin contraseña, estado `password-required` y formulario obligatorio en /solicitud-google. Puede crearla allí con su identidad Google vigente, sin depender de recibir el correo.
4. Crear y confirmar una contraseña válida de8–128 caracteres habilita el acceso. No se exigen números/símbolos. Después Google y correo/contraseña abren el mismo ID y perfil.

Se aplica también a Google ya aprobado sin contraseña al siguiente acceso; no se inventan claves ni se cambia una existente. No se borran alumnos, logros o publicaciones. Coordinación ve activación pendiente mientras falta contraseña. Una sesión anterior emitida para Google sin contraseña tampoco permite consultar la API privada tras activar esta regla.

## Controles

- Consulta de sesión, acceso por Google y emisión de sesión de alumno exigen `student_accounts`. No basta ocultar un botón.
- POST /google/password requiere identidad Google verificada y vigente, solicitud aprobada/activa, correo ligado a la misma identidad y ausencia de contraseña previa. El cliente no elige ID, email o subject.
- Durante scrypt se revalidan identidad, revisión de solicitud/alumno y versión de restricciones. Suspender y reactivar durante el hash cancela la creación iniciada. No permite sobrescribir claves existentes; para cambiarlas se conserva la recuperación ordinaria.
- Tras crear contraseña se revocan invitaciones y sesiones anteriores de ese alumno. No se tocan sesiones de otros alumnos o administración.
- Alternativa por correo: el enlace solo nace utilizable tras aceptar el proveedor el mensaje y revalidar permisos. Se revoca al reenviar/suspender y no se puede consumir dos veces. El acceso Google sigue bloqueado hasta guardar la contraseña.
- Formulario reutilizado con mostrar/ocultar y confirmación visible. Ante respuesta incierta, retira campos y permite consultar estado, sin repetir automáticamente el cambio.

## Pruebas de preparación anteriores al despliegue

381 pruebas de servidor correctas, cero fallos/omitidas/canceladas. Incluyen ausencia de acceso antes de contraseña, creación directa y desde correo, aprobación/identidad, conservación de cuenta, enlace de un uso, reenvío y suspensión, falta de permiso, revocación de sesiones antiguas, carrera de suspensión/reactivación y rechazo de sobrescritura. Las fixtures de permisos de publicaciones/perfil/expediente Google ahora incluyen la contraseña exigida; sus pruebas no omiten la nueva condición.

54 comprobaciones UI completas:27 Brave y27 Opera GX. Ambos recorridos (primer acceso y enlace del correo), API401/continue403 antes de contraseña, confirmación distinta sin acceso, formulario a1440/375/320, mínimo8, mismo perfil por ambos métodos, enlace no reutilizable y sin errores de consola/ejecución. Tipos/build y ESLint correctos. Google y buzón sustituidos en bases nuevas; no son pruebas de entrega Gmail real. No contar las pruebas de una variante opcional anterior como evidencia de este requisito.

## Publicación completada y comprobación manual pendiente

Integrada junto con PR#45 y desplegada con respaldo verificado23 y base24. La autorización temporal ya fue retirada; conservar bootstrap=false y el mismo volumen. No volver a migrar ni reenviar la base. Ver el [informe del28-11](PILOT_DEPLOYMENT_2026-11-28.md): acuse/aprobación y formulario real comprobados, pero selector Google bloqueado por revisión automática de permisos. El titular debe comprobar ese primer acceso y elegir personalmente su contraseña; la matriz local de ambas vías permanece como evidencia anterior.

El correo de aprobación antiguo de un usuario no contendrá este botón nuevo; el primer acceso con Google permitirá completar el requisito sin reenviar toda la base. Cualquier reenvío real debe ser individual y autorizado. La recuperación hospedada previa de CAI-0003 sigue sin cierre comprobado; no repetirla implícitamente. Mínimo administrativo8 continúa pospuesto, sin modificar su política15 en este cambio.
