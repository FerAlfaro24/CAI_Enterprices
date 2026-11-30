# Logros: lectura, música y cine

Rediseño autorizado30-11 desde la propuesta visual del titular. Rama `design/cai-logros-cultura-2026-11-30`, desde `e7b6e6e`, destino piloto `ops/cai-railway-pilot-2026-11-25`. Diseño anterior recuperable en ese commit y su rama del Top.

- Cabecera verde petróleo con texto crema/dorado e ilustración cultural original: libro, discos y cine. SVG adaptable reutiliza motivos de las tres rutas, sin imágenes externas ni nuevas dependencias. La tipografía y los fondos Canela se conservan; no se cambia la paleta global.
- Lectura oliva, Cine y series naranja, Música ciruela. Ilustración propia, nombre claro, explicación breve y acción explícita. Toda la tarjeta conserva un único botón accesible que abre su editor existente.
- Descubrimientos con portadas reales, autor, título y reflexión breve de tres líneas; tarjetas alineadas y acciones separadas. La nueva opción `discoveryPreview` de LearningCard solo se activa aquí: detalle, editor, Inicio y colección mantienen su presentación/texto anteriores. El texto completo sigue en el diálogo de historia.
- Guardados, reacciones, comentarios, paginación y acceso a Mi espacio reutilizados. Se conserva español/inglés y el guardado privado. Insignias y formularios no se rediseñan.

## Archivos

Nuevos: `src/features/community/achievements/LearningArtwork.tsx` y `learning-landing.module.css`. Ajustados: `ConnectedAchievementsView.tsx`, `LearningDiscovery.tsx`, `LearningCard.tsx`, `collectibles.module.css`. Documentación: esta guía y notas superiores de AGENTS/estado/ramas/próximos pasos.

Sin cambios de servidor, datos, permisos, esquema27, cuentas, requisitos de insignias o Google/correo. Sin migración, siembra del piloto ni nuevas dependencias.

## Comprobación

- Lint, typecheck/build y `git diff --check` correctos. No se repite batería API por este cambio de presentación sin servidor.
- Brave aislado con base ficticia nueva: tres rutas abren los formularios correctos centrados; Escape, guardar Me interesa, historia con reflexión completa, cambio a Insignias y acceso a Mi colección/Mi espacio con el guardado presente. Sin excepciones de página observadas.
- Claro/oscuro1440/768/375/320 sin desbordamiento horizontal; descubrimientos limitados a tres líneas. Capturas de escritorio y móvil revisadas, cabecera móvil compactada. No cambia la familia tipográfica; ilustración decorativa sin animación y transiciones respetan movimiento reducido.
- Opera GX390 ambos temas: sin desbordamiento, formulario Cine y series centrado y detalle de historia correcto; sin excepciones de página observadas. No son dispositivos físicos ni auditoría completa de accesibilidad.
- Capturas finales fuera de Git: `Entregables/Logros-cultura-2026-11-30`. Cambios de guardados exclusivamente en la fixture; datos reales intactos.

Verificación pública posterior al último despliegue registrada en PR y evidencia privada ignorada, sin otro despliegue solo documental. No repetir cargas de fotos, migraciones, siembras o Google/correos por este rediseño.
