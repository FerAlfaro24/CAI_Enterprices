# Cierre de acceso administrativo y revisión de contenido

## Alcance vigente

29-11-2026. Rama `fix/cai-cierre-contenido-acceso-2026-11-29`, desde `a31ea90` del piloto. El titular pidió ejecutar el punto4 y confirmó que todavía no tiene datos institucionales definitivos. Por tanto, se cierra lo técnico y la redacción comprobable, **sin inventar ni declarar aprobados los datos comerciales o el aviso de privacidad**. Publicación y límites al final.

## Contraseña administrativa: resuelto

- Mínimo8, máximo128; no exige números ni símbolos. Se cuentan al menos ocho caracteres después de quitar espacios de los extremos para validar, sin alterar la contraseña guardada.
- Misma regla en Configuración → Mi seguridad, recuperación, activación por invitación y preparación de una instalación nueva. Cliente/servidor usan `shared/admin-password.ts`, que reutiliza la regla vigente de alumnos.
- Se conservan hash scrypt, comprobación de contraseña actual, confirmación, origen, límites, enlace de un uso, revocación de sesiones y protección ante cambios simultáneos. El arranque inicial sigue exigiendo una sola línea y una base nueva.
- No se cambió ninguna contraseña real ni se cerraron sesiones del piloto durante la prueba. Las contraseñas existentes siguen funcionando. Sin migración: esquema25 conservado. Las notas fechadas anteriores de mínimo15 o ajuste pospuesto quedan sustituidas.

Archivos: `server/auth.ts`, `admin-recovery.ts`, `admin-team.ts`, `production-storage.ts`; `shared/admin-password.ts`; `AdminPasswordForm.tsx`, `ActivateAccountPage.tsx`; prueba `server/tests/admin-password-policy.test.ts` y guía `PRODUCTION_PREPARATION.md`.

## Textos públicos: revisados

- Se retiraron las cifras de15 años/5000 alumnos/40 empresas/95% y las fechas ficticias de historia. La composición se conserva con datos del producto: tres preguntas diarias, tres rutas de Logros, cuatro constelaciones y una comunidad.
- La franja de certificaciones y el catálogo comercial sin confirmar se sustituyeron por lectura, música, películas y herramientas disponibles en la comunidad. No se presentan marcas certificadoras, edades, niveles, duración o tamaño de grupo como una oferta oficial.
- La antigua sección de cursos futuros/lista de espera simulada ahora explica la comunidad real y lleva a acceso/registro. No promete vídeos, clases en vivo, reservas, descuentos o pagos.
- Preguntas frecuentes sobre solicitud, Google, contraseña obligatoria, SPAM, retos y privacidad coinciden con el recorrido implementado. Coordinación confirma oferta y condiciones directamente.
- Contacto muestra dos motivos reales: información general y acceso a comunidad. Explica que guarda una consulta, entrega folio y no envía correo automático ni reserva clases. Se retiraron teléfono, dirección y horarios provisionales. Las cinco etiquetas de consulta antiguas se conservan únicamente para interpretar datos históricos y mantener compatibilidad de API, sin ofertarlas en el formulario nuevo.
- El pie ya no afirma falsamente que no recoge datos o que no admite cuentas reales. Su explicación funcional **no es un aviso de privacidad definitivo** ni una aceptación del usuario en nombre de CAI.
- Registro usa nombre/apellidos/correo y ejemplos claros; activación sin «Prueba local» en el título. El publicador conectado habla de comunidad, sin división por grupo. El enlace administrativo de Configuración lleva al apartado Crear publicación. La página404 deja de llamar prototipo al sitio.

Archivos públicos: `src/features/landing/data/content.ts`, componentes Hero/Trust/History/Services/Programs/Contact/DemoForm/LandingHeader/LandingFooter, `InstitutionalPage.tsx`; además `SignupForm.tsx`, `Composer.tsx`, `AdminSettingsPage.tsx`, `AppLayout.tsx`, `PlaceholderPage.tsx` y `NotFoundPage.tsx`. Nombres internos antiguos como `DemoForm` se conservan para evitar una reorganización innecesaria: el formulario de contacto sí está conectado.

## Fotografías y contenido oficial

Los cuatro WebP públicos coinciden por SHA256 con `official-media-manifest.json`. La página utiliza las tres escenas ya seleccionadas: aula, práctica en línea y actividad; materiales permanece disponible sin modificación. Se comprobaron carga y textos alternativos en navegador. Se conservan logo, recortes, colores, tipografías y composiciones existentes.

No se descargaron imágenes nuevas ni se asignaron nombres, fechas, testimonios o resultados inventados a personas reales. Las seis convivencias privadas siguen con su audiencia autorizada; esta entrega no inspeccionó la base privada del piloto, cambió álbumes, reimportó fotos ni publicó avisos nuevos. La revisión de publicaciones reales requiere el recorrido de coordinación y no se declara realizada por revisar el código.

## Pendientes que necesitan información de CAI

| Información | Estado actual |
| --- | --- |
| Teléfono, WhatsApp, dirección, horarios y redes oficiales | No proporcionados; sin enlaces o datos inventados en la página |
| Cursos vigentes, niveles, edades, modalidades, tarifas y condiciones | No confirmados; se remite a coordinación |
| Historia, cifras, resultados y certificaciones/afiliaciones | No confirmados; cifras y promesas de muestra retiradas |
| Responsable y datos de contacto para privacidad, finalidades y texto institucional aprobado | Aviso final pendiente; no publicar una política inventada como definitiva |
| Fechas, vigencia y exactitud de futuros avisos/promociones | Confirmación por coordinación antes de publicar; sin reciclar anuncios antiguos |

Estas dependencias no justifican reconstruir funciones terminadas. El cierre global conserva aceptación con dispositivos físicos, respaldo externo/restauración y continuidad de alojamiento/Gmail en su lista de operación; este bloque no los ejecuta.

## Pruebas nuevas y límites

- **67 resultados correctos**: política8, seguridad administrativa, recuperación, equipo, preparación productiva simulada y contacto. Incluyen seis resultados de la prueba nueva. El primer ensayo detectó una carpeta de fixture mal separada; se corrigió la fixture y la ejecución final de67 pasó completa, sin relajar la protección de datos/código.
- Lint, tipos, compilación y revisión de espacios correctos. No se repitió la suite histórica completa de perfiles ni se sumaron pruebas antiguas como nuevas.
- Brave con base ficticia aislada: cambio por formulario con mínimo8, rechazo nativo de7, mostrar/ocultar y entrada posterior; recuperación e invitación aceptan8, muestran coincidencia/error y permiten nueva entrada. Solo contraseñas ficticias, sin correo externo.
- Portada/contacto a1440 y375 en ambos temas, sin desbordamiento. Envío real de consulta a la fixture con folio, fotos oficiales cargadas, ausencia de cifras ficticias y navegación Configuración→Crear publicación/404 comprobadas. Capturas fuera de Git en `Entregables/Cierre-2026-11-29`.
- Opera GX: portada/contacto móvil375 en ambos temas, mínimo8 y coincidencia en formulario de activación, sin desbordamiento. No se consumió una invitación real en Opera. Consola Brave consultada sin errores ni avisos.
- Los tiempos de espera del guion por buscar un panel oculto o una pantalla Resumen al volver a Configuración se corrigieron en el guion; el acceso conservaba correctamente su ruta. No se contabilizan como fallos del producto ni como pruebas completadas hasta observar el estado correcto.
- Ningún envío de Gmail, consentimiento Google, acceso a panel privado Railway o modificación de cuentas/bases habituales. Falta aceptación humana del contenido y de dispositivos físicos.

## Publicación

Publicada e integrada por avance directo en `ops/cai-railway-pilot-2026-11-25`: código `c202423`, [PR#49](https://github.com/FerAlfaro24/CAI_Enterprices/pull/49). La versión previa `a31ea90` y la rama de trabajo siguen conservadas como puntos de retorno. Dos commits por bloques: contraseña `fc13045` y textos `c202423`.

- GitHub informó `capable-growth - cai-piloto: success`; despliegue `a53946f9-638c-4be7-a03c-07bd000e0571`. No se abrió el panel privado de Railway.
- Portada hospedada recargada: título sin Prototipo, texto nuevo, dos motivos de contacto y ausencia de las cifras/fechas ficticias comprobados. Formulario público administrativo con enlace ficticio no consumido muestra mínimo8 y el texto sin números obligatorios. No se envió ni se restableció una contraseña real.
- `/healthz` y `/api/local/ready` responden200 con esquema25. Acceso de alumnos visible y configuración pública de Google habilitada; OAuth y envío no repetidos. Las pruebas autenticadas pertenecen a la fixture local, no a cuentas reales del piloto.
- Servidor QA detenido; puertos4703/3303 cerrados. Capturas y bases ficticias conservadas fuera de Git. PR#44 sigue en borrador; main/release y producción Vercel conservados.
- Este cierre técnico no convierte los datos comerciales ni el aviso de privacidad en información aprobada: siguen pendientes de CAI según la tabla anterior.
