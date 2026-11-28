# Ajustes de interfaz acordados — 28-11-2026

## Primera entrega: puntos1–3

Rama `fix/cai-registration-review-ui-2026-11-28`, desde ops/03847e1. Casilla de privacidad provisional retirada del registro normal y Google. Se elimina su validación obligatoria en el registro por clase y se guarda acceptPrivacy=false: no se fabrica consentimiento. Contratos/bases históricas conservados, sin migración; normas de comunidad siguen obligatorias.

Solicitud Google pendiente: tarjeta adaptable, folio y estado separados, tres pasos claros, aviso de correo breve y cierre de sesión secundario. «Consultar estado» eliminado. Se conserva consulta inicial al abrir y acceso/contraseña/aprobación existentes. Mensajes de confirmación normales también abreviados, distinguiendo envío pendiente, aceptado y fallido.

Validación local nueva:26 pruebas específicas de registro/API/acuse correctas; tipos/build y ESLint de archivos TypeScript modificados correctos. Brave aislado: registro enviado sin casilla, payload false, pantalla Google pendiente sin botón, cierre de sesión visible y tres pasos;1440/375/320 sin desbordamiento ni errores de ejecución. Capturas de escritorio/móvil y claro/oscuro inspeccionadas. Google y correo simulados, solo fixtures en .local/tests. No repetir suites generales ni enviar nuevas solicitudes/correos al piloto para probar este cambio visual.

Dos verificadores vigentes de onboarding/acuse ajustados a los controles retirados; sintaxis comprobada, no ejecutados completos. Rama de retorno conservada. Integración prevista en ops para su publicación automática; comprobar nuevo recurso y registro público después del despliegue. Vercel/main/release y datos habituales conservados.

## Pendientes acordados, fuera de esta entrega

4. Mi perfil: panel compacto con edición de foto, portada/apodo, cuenta y cierre de sesión. Separado de Mi espacio.
5. Error de acceso: aviso rojo claro, bien colocado y adaptable.
6. Retos: simplificar a tres respuestas diarias, quitar práctica adicional e integrar Top. El titular lo autoriza ahora; reglas del Top por concretar antes de implementarlo.
7. Galería: unificar fotos/álbumes por momentos, reducir filtros, mejorar estados vacíos y conservar permisos/visor.
8. Logros: pulir diseño y retirar apartado Comunidad; plataforma general, divisiones futuras.
9. Inicio: quitar A tu ritmo/Mis publicaciones; filtrar opcional y recientes por defecto.
10. Mi espacio: sección nueva tipo blog público entre compañeros con publicaciones/fotos/logros compartidos/insignias y nombre completo. Borradores, expedientes y demás datos privados siguen privados. No confundir con el panel Mi perfil.
