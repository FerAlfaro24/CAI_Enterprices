**Galería editorial vigente29-11:** solo fotos de coordinación; las publicaciones/avisos aportan fotos sueltas y los álbumes explícitos agrupan imágenes. Administración permite guardar el álbum solo en Galería o «Publicar también en Inicio», y compartirlo después. [Diseño, permisos, esquema26 con respaldo25, pruebas y publicación](EDITORIAL_GALLERY.md). Publicado en ops/cai-railway-pilot-2026-11-25 (b072ade/PR55, Railway correcto y ready26); seis fotos oficiales cargadas en dos álbumes y una foto suelta. Cierre en ops/cai-cierre-galeria-editorial-2026-11-29: retirar autorización temporal, conservar esquema26. Fotos oficiales privadas fuera de Git; no volver a mostrar álbumes de portadas de referencia. Los estados25 siguientes son históricos y no justifican repetir Google/correos/siembra.

# Publicaciones con material aportado — 29-11-2026

Decisión vigente del titular:conservar únicamente los diez avatares generados; sustituir las demás imágenes de ejemplo por una selección de sus34 archivos. Los relatos pueden estar escritos en español, inglés o ambos. No es obligatorio escribir en inglés para empezar a participar. La aplicación ya admite estos textos; no se cambia su validación ni se añade una selección obligatoria de idioma.

Rama `feat/cai-publicaciones-material-real-2026-11-29`, desde `042b4e6`. Destino:piloto `ops/cai-railway-pilot-2026-11-25`. Esta entrega edita el conjunto ficticio existente, no vuelve a sembrarlo ni adopta otra base. Esquema25 intacto. Vercel producción/main/release fuera del alcance.

## Resultado preparado

- 25 entradas:16 logros compartidos,6 conversaciones/opiniones y3 álbumes. Se conservan los mismos IDs, autores, fechas, estados de moderación, reacciones y contadores.
- 34 logros ficticios renovados con textos propios e imágenes relacionadas;16 compartidos y18 privados. Convertir una entrada en conversación deja el logro asociado en privado, con su validación e historial conservados.
- Mezcla de prácticas sencillas en español, inglés y bilingües. Algunos ejemplos dejan vacías las palabras/frases opcionales. No se copian letras de canciones ni diálogos de películas.
- Publicaciones comunes:recomendaciones de lectura, viaje imaginado, playlist, cuidado de las tortugas y cómo compartir una opinión con respeto. La foto de una concentración se usa para un ejercicio de opinión general:sin inventar noticias, fecha/lugar, declaraciones ni identidades de quienes aparecen.
- 57 comentarios ficticios reescritos para corresponder al nuevo tema. Los comentarios reales, incluso en una publicación ficticia, se preservan exactamente.
- Álbumes:«Lecturas para abrir conversación», «Una playlist entre todos» y «Cine para comentar en inglés», con dos portadas cada uno.
- Diez portadas de perfil sustituidas con material recibido; los diez avatares permanecen idénticos, byte por byte. Puntos, respuestas de retos, insignias, nombres, expedientes y ajustes permanecen intactos.

## Medios y recuperación

Seleccionadas20 imágenes del titular. Originales conservados en `../Entregables/Material recibido/2026-11-29/`; derivados WebP e inventario SHA256/origen/dimensiones en `server/example-community/supplied-assets/`. Solo compresión, orientación técnica y ajuste de tamaño; sin generar imágenes nuevas. Las portadas de perfil se encajan completas sobre una banda neutra para conservar el contenido de la imagen.

Los20 archivos seleccionados cubren música, libros, cine y dos fotos para opiniones. No se usa la plantilla genérica «Cosmic» ni se inventa un artista para ella. No se descargan imágenes durante el arranque ni se crean enlaces externos de medios.

La receta/medios anteriores se conservan como antecedente recuperable; no deben volver a ejecutarse solos en el piloto. La fuente vigente de texto es `server/example-community/supplied-content.ts`; la edición controlada está en `refresh.ts`.

## Seguridad de la edición

Solo admite el origen exacto `https://cai-piloto-production.up.railway.app` y el conjunto previo identificado por sus claves. Requiere copia SQLite privada consistente verificada antes de editar. Todas las modificaciones se realizan en una sola transacción; una imagen ausente revierte la edición completa. Si hay registros faltantes o que no corresponden al conjunto, se detiene sin adoptar otros expedientes.

Marcador:`audit_log.action = cai-example-supplied-media-2026-11-29-v1.applied`. Los reintentos no duplican fotos ni sobreescriben ediciones posteriores. Sin correos, nuevas cuentas, credenciales, permisos o endpoints. Los seis medios nuevos para conversaciones quedan asociados a sus publicaciones y visibles según los permisos existentes. La retirada selectiva de ejemplos también incluye esos medios.

La llamada temporal de actualización en `server/railway-start.ts` se retira en el cierre tras comprobar el despliegue. No reponerla ni volver a sembrar perfiles. El respaldo anterior permite recuperar los medios/textos previos, pero no debe restaurarse sobre actividad real posterior sin una decisión explícita.

## Validación de esta entrega

- 12 resultados correctos:las7 comprobaciones existentes de siembra y5 de actualización. Incluyen fallo a mitad con reversión, preservación de datos/comentarios/avatares/Tops/insignias, separación entre logros privados y conversaciones, reintentos y copia previa/origen exacto.
- Lint, typecheck y build correctos. No se repitió la regresión completa del servidor ni Google/correos.
- Brave aislado1440/375:Inicio, logro bilingüe, opinión con foto, galería y perfil con nueva portada; imágenes comprobadas y sin desbordamiento en las vistas observadas. Sin compatibilidad nueva de Opera, por no cambiar componentes/CSS.
- Capturas en `../Entregables/Publicaciones-material-real-2026-11-29/`. La captura temprana de un diálogo se tomó antes de cargar su foto diferida; se comprobó después la carga real de medios en el visor/conversación. No declararla un fallo de los archivos.

## Publicación

Publicada en ops mediante `91639c31658cb73aa33e889e630a295b17362afb`/PR53. Railway `b5607735-064d-4d2d-a92a-9abc22ad1839`:success. `/api/local/ready`:200/esquema25. En la comunidad administrativa hospedada se comprobaron los tres álbumes renovados, textos españoles/ingleses/bilingües y conversaciones comunes. La imagen de Abbey Road del visor cargó553×555, coincidiendo con el archivo aportado. Se recargó la página para refrescar los medios que conservan la misma URL.

La revisión de alumno/perfiles/galería/diálogo se realizó en fixture aislada; la comprobación hospedada usó la sesión administrativa existente, sin crear accesos ni repetir Google/correos. No se inspeccionaron secretos ni el panel privado de Railway. El respaldo privado previo es una precondición obligatoria del actualizador, no se descargó otra copia externa.

Cierre en `fix/cai-cierre-material-aportado-2026-11-29`:retirar las cinco líneas temporales de arranque conserva los datos actualizados y el marcador. Fixture local detenida/pestaña cerrada; ningún bot actúa por su cuenta. El piloto queda activo y los reinicios normales no reescriben el contenido.
