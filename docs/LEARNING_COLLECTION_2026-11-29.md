# Logros coleccionables — trabajo autorizado 29-11-2026

Estado: implementado y publicado en `b2c4da7`/PR63, `ops/cai-railway-pilot-2026-11-25`. Rama de implementación `feat/cai-logros-coleccionables-2026-11-29`, desde `4228bbc`; respaldo de código `backup/cai-antes-logros-coleccionables-2026-11-29`. Cierre y retirada de autorización temporal en `fix/cai-cierre-logros-2026-11-29`.

## Decisión vigente

Complemento: PDF «CAI Community Logros Especificación» proporcionado por el titular y propuestas compartidas. Sus instrucciones posteriores prevalecen: solamente reacciones e interesados; **sin Inspirados, premios de influencia ni avisos de recomendación**.

- Logros invita a registrar lectura, música o cine/series mediante tres editores propios y una tarjeta coleccionable con vista previa. Extras opcionales; español/inglés válidos. Borradores, completados, revisión y validación existentes conservados.
- Guardar es privado. Publicar continúa siendo opcional y moderado. Insignias/rangos/reglas/puntos intactos.
- Mi espacio reúne la colección privada y sus acciones existentes, junto con Mi próxima aventura. En espacios ajenos solo aparece lo compartido.
- Descubrimiento muestra únicamente logros publicados autorizados. Me interesa es un guardado único por alumno/publicación; el contador representa guardados activos, sin identidades públicas.
- Convertir un pendiente precarga obra, autor/artista y portada autorizada, nunca la reflexión ni el vocabulario ajenos. Solo completar y guardar correctamente elimina el pendiente; cancelar, fallar o guardar borrador lo conservan.
- Imágenes hasta tres JPEG/PNG de3MB; portada seleccionable, sin servicios externos ni reproductores falsos. Datos y fotos anteriores preservados.

## Cierre requerido

1. Modelo aditivo y controles de visibilidad; respaldo verificado antes de adoptar el esquema nuevo en el piloto.
2. Editores, tarjetas, colección, descubrimiento y pendientes conectados.
3. Comprobaciones de privacidad/conversión/guardado y revisión visual escritorio/móvil, claro/oscuro.
4. Registrar resultados reales, commits y publicación; nunca declarar pruebas aún no ejecutadas.

No tocar bases habituales, main/release, Google/Gmail ni volver a sembrar ejemplos. PDF e imágenes privadas fuera de Git.

## Implementación y archivos

- `server/learning-collection-migration.ts`: esquema27 aditivo, `learning_details` y `learning_saved`. Los logros, fotografías y revisiones históricos permanecen intactos. `learning-details.ts` valida metadatos por categoría y proyecta solo campos compartidos.
- `server/learning-recommendations.ts`: descubrimiento de seis en seis, pendientes privados de veinte en veinte, agregado de interesados activos sin identidades y precarga autorizada. Usa la visibilidad canónica de publicaciones; las retiradas quedan como un pendiente no disponible que se puede quitar.
- `server/learning.ts`: conserva CAS, idempotencia, sesión y cuotas. La portada de una recomendación se copia a una imagen propia solo con fuente visible y guardado activo. Se vuelve a comprobar tras procesar imágenes. Completar el logro y retirar el pendiente suceden en la misma transacción; borrador/error/cancelación no lo retiran. No se copia reflexión, vocabulario ni recomendación ajena.
- `LearningEditor.tsx`, `LearningCard.tsx`, `LearningPostDetail.tsx`, `LearningDiscovery.tsx` y `collectibles.module.css`: tres editores visuales, vista previa, extras opcionales, portada seleccionable, protección al salir, confirmación privada y revisión voluntaria. Texto sin portada con arte tipográfico propio; música sin reproductor falso. Ampliación de imágenes conectada al visor existente.
- `LearningStudio.tsx` conserva la colección y todas sus acciones en Mi espacio, incluidos paginación, edición, cancelación, validación y retirada. Los espacios ajenos no montan colección privada ni pendientes. Logros conserva Insignias/constelaciones sin cambiar sus reglas.
- Integración de tarjetas en publicaciones y perfiles compartidos; coordinación revisa también los detalles nuevos. Solo cambian las publicaciones de aprendizaje; las historias normales, reacciones y conversaciones conservan su flujo.

## Comprobación realizada

- `npm run test:api`: **444 correctas, cero fallos**. Incluye la prueba nueva de metadatos, guardado único/reversible, privacidad, precarga, portada propia, borrador, sesión perdida, conversión, reintento, retirada y actualización26→27 con copia consistente previa verificada. Se ajustaron las expectativas de esquema de las pruebas anteriores; los ensayos históricos siguen migrando desde su versión original.
- Brave, contexto aislado y base ficticia nueva: guardar música, cierre con cambios sin guardar, Me interesa, conversión sin reflexión ajena, borrador que conserva pendiente y completado que lo retira. Lectura con dos imágenes, cambio de portada y metadatos; corte de conexión conserva texto/imágenes y reintento produce una sola copia. Serie con temporada/episodio/audio/subtítulos guardados desde móvil.
- Claro/oscuro, escritorio1440/tableta768/móvil375: sin desbordamiento horizontal; diálogos centrados y vista previa móvil desplegable. Capturas privadas en Entregables, fuera de Git. Sin excepciones JavaScript; un error de red deliberado durante el ensayo sin conexión y aviso esperado de Motion con movimiento reducido.
- Lint, comprobación de tipos y build correctos. Opera GX, contexto aislado a390px: acceso, Logros, editor de lectura, vista previa, cierre con protección y diálogo sin desbordamiento correctos. No se usaron ni modificaron bases habituales ni se enviaron correos.
- Cierre Brave: reacción guardada desde descubrimiento con selección actualizada, paginación6→12 y visor ampliado sobre la publicación correctos. Se conserva el ejemplo histórico en las tarjetas completas. Repetición dirigida de Logros/migración:9 correctas después del ajuste final de tipos. Muestras y pestañas de QA cerradas;3308/4708 sin escucha.

## Publicación

La actualización27 se preparó con autorización temporal limitada al origen exacto del piloto. Solo parte de26 y crea/verifica una copia antes de migrar; rechaza otros orígenes y no repite una migración ya adoptada. Tras confirmar Railway y ready27 se retiró la invocación temporal del arranque en la rama de cierre. La función de actualización queda disponible para recuperación explícita; no restaurar código26 directamente sobre una base27.

### Adopción comprobada

Railway marcó `b2c4da7` correcto (despliegue `cbab5738-67b1-40b6-b209-f61fa17308f4`); el estado público pasó de200/esquema26 a200/esquema27. Esa actualización exige verificar el respaldo26 antes de ejecutarse; no se abrió el panel privado ni se descargó esa copia. Queda pendiente una copia externa del respaldo como parte del cierre operativo previo a entrega, no de este rediseño.

El cierre retira la llamada/importación temporal del arranque y conserva el comprobador estricto27. También elimina texto duplicado de expresiones/ejemplos en colección y revisión: ambos ya están en la tarjeta completa. No vuelve a migrar, sembrar datos o cambiar accesos.

Límites: recorridos e imágenes comprobados en bases ficticias aisladas, no iniciando sesiones de alumnos reales. La comprobación hospedada se limita al despliegue, disponibilidad y recursos públicos; no es una nueva prueba de Google/correos. Premios/descuentos e Inspirados quedan fuera según decisión del titular.

## Accesos más claros y con color — refinamiento autorizado

Rama `design/cai-logros-accesos-claros-2026-11-29`, desde `510538d` (también preservado en la rama remota de cierre anterior). El titular pidió corregir los nombres ambiguos y dar color a los accesos.

- Lectura, Cine y series y Música pasan a ser los nombres principales, también en el editor. Entre páginas, Historias en pantalla y A todo volumen quedan como frases complementarias.
- Tarjetas con fondo oliva/naranja/ciruela suave, acciones rellenas con sus tonos fuertes e iconos de libro, claqueta y nota musical de la biblioteca existente. Se conservan los tokens de Canela y los dos temas.
- «¿Con qué practicaste inglés hoy?» explica que una página/escena/canción cuentan, que el guardado es privado y que compartir es voluntario. Acciones explícitas: Registrar lectura, Registrar película o serie, Registrar música.
- Archivos: `LearningDiscovery.tsx`, `learningActivities.ts`, `LearningEditor.tsx` y `collectibles.module.css`. Sin cambios de API, esquema27, datos, permisos o reglas de insignias.
- Brave aislado y base ficticia: los tres accesos abren su editor correcto;375/768/1440px, claro/oscuro. La inspección visual detectó posiciones absolutas heredadas en móvil; se restableció el flujo para subtítulo, descripción y acción. Se comprobaron las seis combinaciones tema/ancho: textos ordenados sin solapamientos y acciones dentro de la tarjeta. Sin excepciones JavaScript. Capturas privadas en Entregables. Lint/tipos/build correctos; no se repite la batería de444 pruebas de la entrega anterior por un cambio de textos y CSS. Muestra y pestaña de QA cerradas.

Destino del refinamiento: `ops/cai-railway-pilot-2026-11-25`. El registro de integración y despliegue se guarda en la PR de esta rama con sus verificaciones hospedadas; un build local por sí solo no demuestra la publicación. El punto anterior510538d permanece en la rama remota de cierre.
