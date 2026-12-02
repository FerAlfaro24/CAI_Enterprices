**Presentación final2-12 comprobada:** seis perfiles adicionales,2 avisos+1 publicación CAI y pendientes3 ingresos/2 publicaciones/2 logros cargados en81b673e/PR83 sobre el piloto ops; esquema27 sin migración. Vale/CAI-0023 activada y entrada por contraseña comprobada;18 registros,8 insignias y3 guardados. Conteos finales26 expedientes/23 alumnos/61 publicaciones de alumnos/11 institucionales. Huellas de todos los registros anteriores conservadas. Cierre en fix/cai-cierre-presentacion-final-2026-12-02 retira la llamada temporal: no repetir carga, activación ni conjuntos anteriores. Credenciales y recorrido privados fuera de Git. [Alcance, respaldo y pruebas](FINAL_PRESENTATION_2026-12-02.md).

**Acceso de muestra autorizado30-11:** el titular pidió un perfil propio completo para pulir Mi espacio. Se activó únicamente **Sofía Hernández Ruiz / CAI-0008**, correo reservado `persona-1@cai-example.invalid`, mediante invitación manual y activación existentes; no se creó un alumno adicional ni se cambió una clave previa. Contraseña fuera de Git. Se añadieron tres guardados de otros personajes ficticios (lectura/música/cine). Entrada hospedada comprobada:11 logros de las tres categorías,9 insignias y Mi próxima aventura visible tras recarga. Administrador y alumno de automatización desconectados al cerrar. Los otros nueve perfiles siguen sin acceso preparado. Esta excepción sustituye solo para Sofía la frase histórica «no se crean contraseñas» de abajo. Sin cambios de código, despliegue, Google, correos ni alumnos reales.

**Galería editorial vigente29-11:** solo fotos de coordinación; las publicaciones/avisos aportan fotos sueltas y los álbumes explícitos agrupan imágenes. Administración permite guardar el álbum solo en Galería o «Publicar también en Inicio», y compartirlo después. [Diseño, permisos, esquema26 con respaldo25, pruebas y publicación](EDITORIAL_GALLERY.md). Publicado en ops/cai-railway-pilot-2026-11-25 (b072ade/PR55, Railway correcto y ready26); seis fotos oficiales cargadas en dos álbumes y una foto suelta. Cierre en ops/cai-cierre-galeria-editorial-2026-11-29: retirar autorización temporal, conservar esquema26. Fotos oficiales privadas fuera de Git; no volver a mostrar álbumes de portadas de referencia. Los estados25 siguientes son históricos y no justifican repetir Google/correos/siembra.

**Material e idiomas vigentes29-11:** el titular conserva los avatares y sustituye las demás imágenes de ejemplo por sus propios archivos. Se renuevan25 entradas (16 logros,6 conversaciones y3 álbumes),34 logros/57 comentarios y10 portadas; textos en español, inglés y bilingües. [Contenido, edición selectiva con respaldo, pruebas y publicación](SUPPLIED_COMMUNITY_CONTENT.md). Rama feat/cai-publicaciones-material-real-2026-11-29 desde042b4e6; destino ops, esquema25. No volver a sembrar perfiles ni usar las escenas generadas históricas. Datos reales, avatares y progresos conservados.

# Comunidad poblada para revisión de diseño — 29-11-2026

El titular pidió y autorizó cargar personas y actividad ficticias **en el piloto actual, conservando los alumnos reales**. Es una excepción expresa a las instrucciones históricas de no adoptar ejemplos implícitamente; no autoriza su traslado a producción definitiva, main, release ni Vercel.

Origen único autorizado: `https://cai-piloto-production.up.railway.app`. Rama de trabajo `feat/cai-comunidad-poblada-2026-11-29`, desde `8b56ad3`; destino `ops/cai-railway-pilot-2026-11-25`.

## Contenido

- Diez adultos ficticios con nombres completos inventados, retratos sintéticos distintos y portadas. No son identidades de alumnos reales.
- 25 publicaciones:22 logros compartidos y3 álbumes temáticos;34 logros validados de lectura, música y cine, incluidos algunos privados.
- 57 comentarios, reacciones variadas,526 respuestas históricas con aciertos y fallos, recorridos de1 a45 días y distintos puntos en los Top semanal/mensual/global.
- Insignias calculadas mediante las reglas existentes, nunca concedidas al azar. Se conserva la privacidad de los logros no compartidos y de las respuestas.
- Tres álbumes con6 imágenes:lecturas; música/cine; pequeños rituales de estudio. Imágenes originales generadas, no fotografías de eventos o instalaciones reales de CAI.

No hay actividad automática. El historial queda estático:los Top semanales y mensuales seguirán cambiando de periodo con el calendario normal, sin inventar respuestas futuras.

Los correos usan el dominio reservado `.invalid`; no se crean contraseñas, sesiones, identidades Google, enlaces de activación ni envíos de correo para estos perfiles. Las publicaciones indican «Contenido de ejemplo» y las solicitudes administrativas identifican su origen ficticio. Los comentarios preparados solo se añaden a publicaciones de este conjunto, nunca a las de personas reales.

## Carga y puntos de retorno

Implementación privada en `server/example-community/data.ts`, `import.ts` y `assets/`. Sin migración:esquema25. No se crea un endpoint de importación. El arranque de Railway admitió temporalmente la carga explícita y limitada al origen anterior; **esa llamada se retira tras comprobarla**, conservando el conjunto ya almacenado. No reponerla para continuar trabajo de diseño.

Antes de la primera carga se crea un respaldo SQLite consistente en la carpeta privada de respaldos del volumen y se comprueba su esquema/integridad/imágenes. Si falla la copia, no se carga el conjunto. Todas las inserciones se realizan en una sola transacción; cualquier error revierte el conjunto entero. Se conserva la configuración de participación, incluidas las reacciones y comentarios activados por el titular.

Marcador persistente:`audit_log.action = cai-community-example-2026-11-29-v1.applied`. Claves reproducibles por registro, referencias privadas en galería/álbumes y auditoría individual de expedientes. Los reintentos no duplican contenido ni restauran publicaciones que coordinación haya editado u ocultado. No se reinician secuencias, credenciales, sesiones ni puntuaciones reales.

`retireExampleCommunity(db,true)` está preparada para una **petición futura** de retirar los ejemplos. Suspende solo sus diez perfiles y oculta sus álbumes/imágenes; conserva los registros y los comentarios reales que alguien haya dejado. No ejecutar sin esa petición. El marcador se conserva para que un reinicio no vuelva a cargarlos. Restaurar una copia anterior borraría actividad real posterior:para limpiar ejemplos se utiliza la retirada selectiva, no una restauración general.

## Medios y prompts

Dieciséis imágenes creadas con la herramienta integrada de generación:10 retratos ficticios y6 escenas. Se guardan optimizadas en `server/example-community/assets/`, con metadatos eliminados. No hay descargas de terceros durante el arranque ni imágenes enlazadas externamente. Los binarios viajan en el backend privado y las copias de la base guardan los medios que se importaron.

Conjunto de prompts:retratos naturales de diez adultos mexicanos ficticios, encuadre de hombros y rostro, luz natural y sin texto/logos/personas adicionales; variaciones de pelo, gafas, edad adulta, ropa y entorno según el retrato. Escenas:acuarela original de los tres cerditos; Alicia y el conejo en un jardín fantástico sin copiar una película; mesa soleada con guitarra y audífonos; ilustración de un oso de abrigo azul en una estación; diario de viaje y cámara; rincón de estudio con libros y planta. Las referencias a canciones son títulos/artistas y comentarios propios, sin audio ni letras reproducidas.

## Comprobaciones de esta entrega

- 28 resultados correctos en las suites de importación, insignias y Top;7 corresponden a la nueva carga. La primera ejecución de las suites HTTP fue impedida por acceso local a puertos; la ejecución con ese acceso permitido terminó sin fallos.
- Nuevas comprobaciones:preservación de expedientes/publicaciones/configuración/notificaciones anteriores; transacción con fallo a mitad; diez perfiles e imágenes; insignias coherentes; Top variado; idempotencia; retirada selectiva; origen exacto y respaldo previo.
- Lint, typecheck y build correctos. No se repitió la regresión completa de servidor.
- Brave aislado:Inicio, perfil ajeno con portada/insignias, galería y conversación con imagen/comentarios, escritorio1440 y móvil375 sin desbordamiento en las vistas observadas. Dos esperas del guion usaron selectores incorrectos (perfil como diálogo y botón de comentarios por texto); se corrigió la comprobación sin cambiar la aplicación. No se ejecutó compatibilidad nueva con Opera.
- Capturas en `../Entregables/Comunidad-poblada-2026-11-29/`. Fixture local independiente, sin usar sesiones ni datos del piloto.

## Publicación

Publicado en `ops/cai-railway-pilot-2026-11-25` mediante `05979b6`/PR51. Railway `03caa8de-8593-4941-ba8c-4682717d171f`:success. Panel hospedado comprobado:17 alumnos activos/aprobados (antes7) y27 publicaciones (antes2). Los tres álbumes y las publicaciones ficticias aparecen en Ver comunidad; visor de los tres cerditos con archivo hospedado cargado1000×667. No se añadieron comentarios a publicaciones reales. La carga no puede completarse sin superar primero el respaldo privado verificado; no se descargó otra copia externa en esta tarea.

La navegación que estaba abierta antes del despliegue tuvo un fallo transitorio al cargar un módulo de la vista administrativa; «Volver a cargar» abrió la comunidad correctamente. No se cambió la aplicación para ocultarlo. El recorrido visual de alumno, perfil ajeno, Tops y conversación se comprobó en la fixture aislada, no iniciando una sesión nueva de alumno real en el piloto.

Cierre en `fix/cai-cierre-carga-ejemplos-2026-11-29`:se retiran las cinco líneas temporales del arranque y se conserva el importador privado/documentado para mantenimiento explícito. Ni los reinicios ni este cierre eliminan los ejemplos ya cargados. Fixture de revisión detenida y pestaña de prueba cerrada; el piloto permanece activo. No se accedió al panel privado de Railway ni a sus secretos.
