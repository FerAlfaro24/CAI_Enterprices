# Presentación final: conjunto adicional · 2 de diciembre de 2026

Petición expresa del titular: añadir cinco perfiles completos y uno para presentar, dos avisos, una publicación de CAI y pendientes administrativos en el piloto vigente, conservando los alumnos reales. Autoriza exclusivamente este nuevo conjunto; no reactiva las siembras históricas.

Rama: `feat/cai-presentacion-final-2026-12-02`, desdea497c70; destino `ops/cai-railway-pilot-2026-11-25`. Esquema27, sin migración, cambios de permisos, Google, Gmail, pagos o dependencias.

## Contenido

- Ana Lucía Serrano Vega / Ana Lu; Gabriel Soto Méndez / Gabo; Ximena Torres Luna / Xime; Nicolás Herrera Paz / Nico; Paula Jiménez Ríos / Pau. Nombres inventados de adultos, apodos, seis retratos sintéticos nuevos y portadas del material aportado.
- Valentina Morales Rivas / Vale es el perfil principal:15 aprendizajes validados de lectura/música/cine,3 borradores,8 publicaciones compartidas,3 guardados,8 insignias automáticas y rango Constelación. Historial de16 días y las tres preguntas del día de carga sin responder.
- Los otros personajes tienen recorridos de2 a32 días, aciertos y errores, colecciones y publicaciones distintas. El conjunto incorpora252 respuestas históricas,53 registros de aprendizaje,36 publicaciones visibles (incluidos2 avisos y1 publicación oficial), reacciones y comentarios.
- Nuevos pendientes:3 ingresos ficticios,2 publicaciones normales y2 aprendizajes (uno privado y otro solicitado para publicar). No se revisan automáticamente después de la carga.
- Avisos: «Tu inglés también vive fuera del aula» y «Tres preguntas, un pequeño paso cada día». Publicación: «Pequeños momentos que hacen comunidad». Reutilizan copias de tres fotos autorizadas de un álbum oficial vigente, conservando las fuentes originales. Estas fotos permanecen en la base privada, fuera de Git.

Correos reservados en cai-example.invalid, sin envíos externos. Los expedientes, motivos y auditoría identifican la ficción. Se preparó y comprobó acceso por contraseña únicamente para Vale mediante invitación manual y activación ordinarias; el secreto queda fuera de Git. Los otros perfiles son estáticos y no actúan automáticamente. Los Top y rachas siguen su calendario normal; no se insertan respuestas futuras.

## Carga y recuperación

`server/final-presentation/content.ts` y `import.ts`, con seis retratos en `assets/`. Marcador único `cai-final-presentation-2026-12-02-v1.applied`; claves propias reproducibles. Antes de cargar se exige origen exacto del piloto, esquema27 y respaldo SQLite privado consistente verificado. Todo se añade en una sola transacción; un error revierte el conjunto entero. Los reintentos no duplican, sobrescriben ni vuelven a abrir decisiones ya tomadas.

No se cambian filas anteriores, credenciales reales, configuración de participación ni actividad real. Notificaciones de esta carga únicamente para los personajes nuevos. El arranque recibe una llamada temporal explícita; retirarla al verificar la carga evita ejecutar mantenimiento al reiniciar. Para retirar ejemplos en el futuro se identificarán selectivamente por sus claves/auditoría, nunca restaurando una copia sobre actividad real posterior.

## Comprobaciones

Cinco resultados correctos del test dirigido: reversión ante medio ausente, seis perfiles completos, validación de colecciones/insignias/retos/pendientes, preservación de expedientes/cuentas/fotos/avisos anteriores, idempotencia e integridad, y rechazo de otro origen/autorización ausente. Lint, typecheck y build correctos. Brave aislado con base ficticia:colección18, rango Constelación,8 insignias,racha16 y0/3 respuestas actuales; Mi espacio en móvil375 sin desbordamiento. Revisiones muestra3/2/2. No se repite toda la batería ni se envían correos reales.

## Retratos y medios

Imágenes generadas con la herramienta integrada, una por persona. Prompt común: retrato fotográfico natural de una persona adulta completamente ficticia, hombros y rostro centrados para recorte circular, luz suave, textura real de piel, ropa cotidiana y paleta cálida; sin texto/logotipos/personas adicionales. Variantes:Ana Lu pelo largo ondulado/blusa mostaza; Gabo rizos/gafas/barba/camisa terracota; Xime flequillo/blusa lila; Nico cabello corto/sobrecamisa oliva/biblioteca; Pau bob rizado/tejido crema; Vale coleta baja/gafas/blusa Canela. Guardados como ana/gabriel/ximena/nicolas/paula/valentina.webp en `server/final-presentation/assets/`; originales conservados en el destino de generación. Solo compresión y encuadre técnico, sin nuevas escenas generadas para publicaciones. Portadas:material aportado en `server/example-community/supplied-assets/`.

La publicación, activación de Vale y cierre de la llamada temporal se registran en los PR y evidencia privada ignorada. Capturas y acceso de presentación en `../Entregables/Presentacion-final-2026-12-02`, fuera de Git.

## Cierre comprobado en el piloto

Carga81b673e/PR83 con Railway correcto. Antes/después:17→26 expedientes,17→23 alumnos,25→61 publicaciones de alumnos y8→11 institucionales. Comparación SHA256 de cada registro anterior en las cuatro listas:sin cambios. Tres contenidos oficiales encontrados y sus tres imágenes devuelven200. Tres solicitudes de ingreso pendientes; revisiones ficticias3/2/2 comprobadas en la base de prueba. Vale/CAI-0023 activada con invitación manual y contraseña privada; login200,18 aprendizajes (15 validados y3 borradores),8 insignias,3 guardados y tres retos actuales sin responder. No se aprobaron pendientes ni se respondieron retos del piloto durante la comprobación.

Se retira la invocación temporal del importador en server/railway-start.ts. El importador conserva marcador y pruebas para auditoría, pero el arranque normal ya no lo invoca. No repetir la carga ni emitir otra invitación al perfil ya activado. No se repitieron Google/Gmail, correo real ni matriz histórica de pruebas.
