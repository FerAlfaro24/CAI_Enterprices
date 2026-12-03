**Contenido nuevo30-11:** álbum «La vida en CAI» (PUB-0032),12 fotos oficiales para todos los aprobados; solo Galería. Tres archivos nuevos y nueve escenas anteriores, sin retirar álbumes ni publicar en Inicio. Carga/visor/ampliación comprobados desde una cuenta ficticia. [Inventario y fuentes](OFFICIAL_MEDIA.md). Sin cambios de código o despliegue.

# Galería de CAI: fotos, álbumes e Inicio — 29-11-2026

## Rediseño visual vigente: álbum de recuerdos

Autorizado por el titular a partir de dos referencias visuales, con **Compartir excluido** del visor de alumnos. Rama `design/cai-galeria-recuerdos-2026-11-29`, desde `95112f3`; destino `ops/cai-railway-pilot-2026-11-25`. El punto anterior sigue preservado en la rama remota de accesos de Logros. Esquema vigente27, sin migración ni cambios de datos para este rediseño. La actualización25→26 y las pruebas420 que se describen después son antecedentes históricos, no trabajo que deba repetirse.

- Cabecera canela con polaroids de recuerdos autorizados existentes. No incorpora imágenes generadas, stock ni archivos privados a Git; las fotografías siguen llegando por sus rutas autenticadas.
- Filtros sencillos Todo/Álbumes/Fotos sueltas. Álbumes con aspecto de libro, portada, miniaturas y recuento real; fotos sueltas en una composición adaptable. Cada imagen del álbum permanece dentro de su álbum, no se vuelve a listar como foto suelta. Se conserva ordenar por fecha reciente/antigua.
- Visor nuevo con foto completa, miniaturas, flechas, teclado, contador, descripción y ampliación sobre el visor existente. En móvil, fotos arriba y ficha debajo. Se conserva la tipografía de CAI y ambos temas.
- Ver publicación y Ver comentarios solo aparecen si el álbum/foto tiene un vínculo autorizado a Inicio. Los álbumes guardados solo en Galería no ofrecen conversaciones ni enlaces inexistentes. No hay botón Compartir. La administración conserva Publicar también en Inicio: esa acción institucional sigue funcionando y no es un enlace público externo.
- Fechas rotuladas como incorporación a la galería, sin atribuir fechas no confirmadas a celebraciones. La cabecera usa overflow:clip para que enfocar el título al navegar no desplace y recorte el contenido interno.

Archivos: `OfficialGallery.tsx`, `OfficialAlbumViewer.tsx` y `official-gallery.module.css`. La proyección `privateAlbums`, API, permisos, fotografías y administración se reutilizan sin modificarse.

Validación del rediseño: lint/tipos/build correctos; Brave en base ficticia con las seis fotos oficiales:2 álbumes y1 foto suelta, filtros, flechas, miniaturas, teclado, ampliación y cierre anidado; enlaces a publicación/comentarios y ausencia de esos enlaces en el álbum sin Inicio; foto única sin flechas sobrantes ni Compartir. Claro/oscuro a375/768/1440:sin desbordamiento, visor centrado y título dentro de la cabecera. Opera GX a390px:visor sin desbordar, navegación2/2, Escape, filtro Fotos sueltas y ausencia de enlaces del álbum sin Inicio correctos. Capturas privadas en Entregables; muestras cerradas y puertos3308/4708 sin escucha. No se repite la batería completa del servidor para este cambio de presentación. El registro de integración y verificación hospedada se guarda en la PR de esta rama.

El titular redefinió la galería:solo fotografías subidas por coordinación. Las imágenes de alumnos/referencias permanecen en sus publicaciones. Cada álbum puede guardarse solo en Galería y **opcionalmente publicarse también en Inicio**. Es una decisión nueva que sustituye la galería derivada de cualquier publicación y los álbumes de referencias de la entrega anterior.

Rama `feat/cai-galeria-editorial-2026-11-29`, desde `4262dfa`; destino piloto `ops/cai-railway-pilot-2026-11-25`. Respaldo de código `backup/cai-antes-galeria-editorial-2026-11-29`. No promover main/release/Vercel producción por esta tarea.

## Comportamiento

- Inicio conserva publicaciones de alumnos, logros e imágenes de referencia.
- Las fotos de una publicación normal o aviso de CAI aparecen individualmente en Galería. Publicar con varias fotos no las convierte automáticamente en un álbum.
- Un álbum explícito agrupa sus fotos en una tarjeta, con contador y pequeñas vistas previas. No repite las fotos como entradas sueltas.
- En administración:«Fotos y álbumes», «Subir una foto» y «Crear álbum». Los álbumes permiten «Publicar también en Inicio», desmarcado inicialmente. Luego se pueden publicar/quitar de Inicio o retirar completos con confirmación. Compartir reutiliza el mismo registro y las mismas imágenes.
- Las cargas nuevas se dirigen por defecto a todos los alumnos aprobados. Las audiencias históricas por grupo se conservan; no se amplían los destinatarios de imágenes existentes.
- Las fotos nuevas de un álbum pueden cargarse juntas; también se pueden seleccionar fotografías sueltas de coordinación aún no vinculadas a otra publicación. Cada imagen mantiene un solo vínculo, evitando duplicados.
- Un álbum solo en Galería no aparece en el feed, perfiles de publicaciones ni conversaciones. Sus imágenes sí están disponibles para sus destinatarios autorizados. Retirar una publicación/álbum o caducar su fecha conserva la protección anterior de sus fotos asociadas.

## Diseño anterior (sustituido por el rediseño visual vigente)

«Recuerdos de CAI»:encabezado compacto, fotos protagonistas, rejilla adaptable sin polaroids ni una tarjeta gigante para cerrar la fila. Una sola vista de fotos y álbumes, por fecha reciente; opción de orden antiguo. Visor de foto completa con flechas/Escape, título del recuerdo y enlace a su publicación solo si está compartida en Inicio. Paleta Canela, temas, contraste y movimiento reducido conservados.

Se localizó el paquete privado con seis JPEG oficiales en `.local/official-media`:cumpleaños-en-grupo, momento-de-celebracion, recuerdo-de-cumpleanos, convivencia-pizza, celebracion-compartida y mesa-de-convivencia. La autorización vigente es para todos los alumnos aprobados. **No añadirlos a GitHub/dist/public**:el repositorio ha sido público y las caras solo deben viajar por la carga privada autenticada. Fuentes y hashes en [OFFICIAL_MEDIA](OFFICIAL_MEDIA.md). Se propone distribuirlos por temática, sin atribuir fechas de eventos no confirmadas:álbum Cumpleaños, álbum Convivencias y una foto de la mesa. Los recortes públicos de aula/materiales siguen conservados.

## Base y recuperación

Esquema **26**:columna `publications.feed_visible`, por defecto1 para conservar el contenido anterior. Solo un álbum institucional puede tener valor0. La migración también activa la galería para fotos de avisos/publicaciones institucionales y excluye únicamente los tres álbumes de referencias identificados por el marcador del conjunto ficticio. No los borra de Inicio ni elimina imágenes, alumnos, sesiones, claves, retos o insignias.

La actualización productiva25→26 se autoriza temporalmente solo en el origen del piloto al arrancar. Requiere copia consistente verificada de25 antes de editar; normalizar una base ausente/incompatible sigue prohibido. Se debe retirar la llamada de autorización al verificar el despliegue. Reiniciar una base ya26 no repite la copia ni la migración. Los respaldos anteriores siguen siendo legibles; el verificador admite26.

**Volver solo al código25 no es una recuperación válida**, porque su comprobación estricta rechaza una base26. Para revertir únicamente la apariencia o las funciones, conservar compatibilidad con26. Restaurar la copia25 requiere servicio detenido y una decisión explícita que considere la actividad real posterior. El respaldo de código y el de la base cumplen propósitos distintos.

## Cambios principales

- Backend:`gallery-editorial-migration.ts`, `upgrade-editorial-gallery.ts`, `gallery.ts`, `community-media.ts`, `institutional-posts.ts`, `publications.ts`, contratos y verificadores de base/respaldo.
- Interfaz:`OfficialGallery.tsx`/CSS, proyección `privateAlbums`, visor reutilizado, `AdminGalleryPage`, `OfficialPublisher`, `GalleryAlbumList`, selector de fotos y API. Las publicaciones administrativas excluyen álbumes que solo están en Galería.
- Las fixtures antiguas que simulan versiones previas retiran también la columna26 al reconstruir sus esquemas. Se actualizaron sus expectativas de versión; las pruebas de saltos23→24 y24→25 conservan sus resultados históricos explícitos.

## Comprobaciones

- **420 resultados de servidor correctos**, incluidos8 de galería editorial/actualización. Cubren origen CAI, exclusión de fotos de alumnos, fotos sueltas de avisos, álbum sin feed, creación/publicación posterior, idempotencia, CAS, permisos y retirada sin borrar referencias; copia25 previa y actualización repetida inocua.
- La primera tanda detectó expectativas antiguas y un ajuste incorrecto de la fixture de versión; se corrigieron y la tanda completa terminó sin fallos. La prueba CLI también se actualizó al contrato real de ready con esquema.
- Brave:galería1440/768/375 en claro/oscuro, visor y teclado, álbum sin enlace al feed; carga real de archivos en fixture, creación desmarcada/marcada, compartir después, quitar de Inicio y retirar álbum. El primer recorrido detectó que la casilla no viajaba en el borrador:se corrigió y se comprobó el resultado guardado, no solo el mensaje visual.
- Opera:1440/375, apertura de álbum, flechas y Escape. Sin desbordamiento en las vistas observadas.
- Lint/typecheck/build correctos; capturas locales en `../Entregables/Galeria-editorial-2026-11-29/`. Seis fotos reales solo en la fixture privada, sin incorporarlas al repositorio.

## Publicación y carga real

Publicado en el piloto mediante `b072ade` / PR55. Railway `0793d866-bc7f-48ab-83a9-1a6c484bf8df` terminó correctamente y `/api/local/ready` devolvió200, esquema26. La actualización exige y verifica el respaldo25 antes de modificar la base; no se abrió el panel privado ni se descargó esa copia. Rama de cierre `ops/cai-cierre-galeria-editorial-2026-11-29`: retira la llamada temporal de autorización; el arranque mantiene la comprobación estricta26.

Carga real comprobada por el formulario privado de administración: **seis fotografías oficiales**, álbum «Cumpleaños en CAI» (3), álbum «Convivencias para recordar» (2) y publicación/foto suelta «Una mesa para compartir» (1). Ambos álbumes se crearon con «Publicar también en Inicio» marcado. El panel confirmó los dos álbumes compartidos, seis imágenes publicadas, cero borradores y destinatarios «Todos los alumnos aprobados». Ver comunidad mostró las tres entradas nuevas y las seis imágenes cargadas correctamente. No se inventaron fechas de encuentros ni se subieron las caras a GitHub.

La vista del alumno y los permisos se comprobaron con la fixture aislada descrita arriba; en el piloto se comprobó administración/comunidad administrativa con la sesión existente. No se repitió Google ni se creó una cuenta real para esta comprobación. No volver a sembrar perfiles ni restablecer galerías de referencia para llenar esta vista. Conservar las fotos privadas del volumen y el respaldo previo al migrar.
