# Ajustes de interfaz acordados — 28-11-2026

**Ajuste posterior de v2:** [Verde agua y constelaciones](AQUA_CONSTELLATIONS.md): azul principal sustituido por verde agua, noche gris verdosa, editor de Logros centrado y recorrido de 18 insignias automáticas en 4 constelaciones con rangos. Solo se ve la actual; 3 distinciones institucionales aparte. Sin canjes automáticos ni cambios de requisitos/datos.

**Integración vigente:** [Diseño v2 y reorganización](DESIGN_V2_INTEGRATION.md). Inicio, Perfil/Mi espacio, Logros, Galería y presentación de Retos ahora se trabajan juntos. Los pendientes históricos siguientes no significan que haya que repetir esos cambios; carga de avatar/portada, apodo libre y reglas del Top conservan su estado pendiente.

## Primera entrega: puntos1–3

Rama `fix/cai-registration-review-ui-2026-11-28`, desde ops/03847e1. Casilla de privacidad provisional retirada del registro normal y Google. Se elimina su validación obligatoria en el registro por clase y se guarda acceptPrivacy=false: no se fabrica consentimiento. Contratos/bases históricas conservados, sin migración; normas de comunidad siguen obligatorias.

Solicitud Google pendiente: tarjeta adaptable, folio y estado separados, tres pasos claros, aviso de correo breve y cierre de sesión secundario. «Consultar estado» eliminado. Se conserva consulta inicial al abrir y acceso/contraseña/aprobación existentes. Mensajes de confirmación normales también abreviados, distinguiendo envío pendiente, aceptado y fallido.

Validación local nueva:26 pruebas específicas de registro/API/acuse correctas; tipos/build y ESLint de archivos TypeScript modificados correctos. Brave aislado: registro enviado sin casilla, payload false, pantalla Google pendiente sin botón, cierre de sesión visible y tres pasos;1440/375/320 sin desbordamiento ni errores de ejecución. Capturas de escritorio/móvil y claro/oscuro inspeccionadas. Google y correo simulados, solo fixtures en .local/tests. No repetir suites generales ni enviar nuevas solicitudes/correos al piloto para probar este cambio visual.

Dos verificadores vigentes de onboarding/acuse ajustados a los controles retirados; sintaxis comprobada, no ejecutados completos. Rama de retorno conservada. Integración prevista en ops para su publicación automática; comprobar nuevo recurso y registro público después del despliegue. Vercel/main/release y datos habituales conservados.

## Ajuste posterior: fecha de nacimiento y SPAM

Rama `fix/cai-birth-date-spam-2026-11-28`, desde3bd6694. Registro normal/Google: tres selectores con día, mes escrito y año directo, navegación por teclado y autorrelleno. El día se vacía si deja de existir al cambiar mes/año (incluidos bisiestos); se conserva el formato ISO y la validación de edad existentes. En móvil el año ocupa su propia fila para que sus cuatro cifras sean legibles. SPAM en mayúsculas y negrita en la confirmación normal y espera Google, sin cambiar el estado real del correo.

Comprobación breve Brave con fixture: febrero29 en2000, cambio a2001 limpia día y ofrece28; registro enviado201 con fecha1998-05-15; SPAM dentro de strong en ambas pantallas.1440/375/320 sin desbordamiento, captura móvil final inspeccionada. Build/tipos y ESLint de archivos TS modificados correctos. Sin repetir pruebas generales ni Google/correo reales, migraciones o datos habituales. Verificador de acuse adaptado a selectores; no ejecutado completo. Integrar en ops y comprobar recursos públicos del despliegue.

## Rediseño completo del registro

Rama `design/cai-registration-2026-11-28`, desde7b59ec4. Se conservan campos, tres pasos, envío, clases, matrícula automática, selectores de nacimiento, aceptación de normas y SPAM. Nueva composición editorial azul/amarillo CAI, ilustración propia en CSS con iconos existentes, jerarquía de Figtree, tarjeta más clara, pasos segmentados y botones amarillos. Sin fuentes externas o dependencias nuevas. Cabecera compacta en móvil, tema seleccionable, cuenta Google verificada distinguida, vista previa/resumen/confirmación rediseñados. Se corrige además una frase antigua que decía que Google no necesitaba contraseña: el requisito de CAI sigue obligatorio.

Comprobación breve Brave en fixture: envío normal201, volver a editar conserva datos, confirmación con SPAM en negrita, formulario Google con correo verificado no editable. Ocho revisiones1440/768/375/320 en claro/oscuro sin desbordamiento ni errores de ejecución; capturas escritorio/móvil y paso Perfil inspeccionadas. Primera secuencia visual interrumpida por nombre de selector de prueba con mayúscula equivocada, corregido y recorrido finalizado. Build/tipos/ESLint correctos, sin repetir suites de servidor al no modificar backend. Sin Google/correos externos, migración o datos habituales. Punto de retorno independiente; integración en ops para autodeploy.

## Aviso de acceso fallido — punto5 completado

Rama `fix/cai-login-error-2026-11-28`, desde297d8bb. Recuadro rojo con icono, título claro y mensaje existente, colocado entre contraseña y botón de entrada con espacio suficiente. Tema oscuro adaptado y textos largos ajustables. Alert accesible enlazado a ambos campos; se mantienen mensajes genéricos, errores de servidor y botón para reintentar. Mismo formulario para alumno/administración; sin cambios de autenticación.

Comprobación breve Brave: dos intentos fallidos ficticios, avisos y reintento visibles, campos enlazados;1440/375/320 en claro/oscuro para ambas rutas, sin desbordamiento ni errores de ejecución. Captura móvil inspeccionada; build/tipos/ESLint correctos. Sin suites generales ni cuentas, correos o bases reales. Se integra en ops para publicación automática y se conserva la rama de retorno.

## Pendientes acordados, fuera de esta entrega

4. Mi perfil: panel compacto con edición de foto, portada/apodo, cuenta y cierre de sesión. Separado de Mi espacio.
5. Error de acceso: completado en la entrega anterior de esta guía.
6. Retos: simplificar a tres respuestas diarias, quitar práctica adicional e integrar Top. El titular lo autoriza ahora; reglas del Top por concretar antes de implementarlo.
7. Galería: unificar fotos/álbumes por momentos, reducir filtros, mejorar estados vacíos y conservar permisos/visor.
8. Logros: pulir diseño y retirar apartado Comunidad; plataforma general, divisiones futuras.
9. Inicio: quitar A tu ritmo/Mis publicaciones; filtrar opcional y recientes por defecto.
10. Mi espacio: sección nueva tipo blog público entre compañeros con publicaciones/fotos/logros compartidos/insignias y nombre completo. Borradores, expedientes y demás datos privados siguen privados. No confundir con el panel Mi perfil.
