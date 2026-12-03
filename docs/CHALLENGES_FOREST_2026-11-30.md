# Retos: bosque, luz y pequeñas victorias

Refinamiento visual autorizado30-11 a partir de la referencia del titular. Rama `design/cai-retos-bosque-2026-11-30`, desde `52b6616`, destino piloto `ops/cai-railway-pilot-2026-11-25`. La versión previa se conserva en ese commit y su rama de Mi espacio. Complementa y sustituye la presentación de [la primera entrega](DAILY_VICTORIES_2026-11-30.md), sin rehacer sus funciones.

## Diseño

- Cabecera verde bosque con texto crema/naranja, paisaje original en SVG, montaña, camino, bandera, sol y vegetación. Arte adaptable sin descargas ni dependencias; título y bandera completos, sin decoración sobre el texto. Colores locales a Retos, no cambio de paleta global.
- Pregunta a todo el ancho, sin mochila lateral. Opciones grandes, resultado verde o rojo con texto/icono y explicación. En la vista conectada se muestra la recompensa una vez: cabecera indica «Respuesta guardada» y el resultado muestra puntos; se elimina la repetición del desglose. La variante anterior conserva sus valores por defecto.
- Al terminar las tres aparece misión cumplida con resumen real de aciertos/repaso, colinas y medalla decorativa. No añade insignias, puntos ni recompensas. Celebración existente conserva movimiento reducido.
- Tarjeta cálida para racha, siete días reales, puntos y tres actividades. Error rojo con cruz; acertar15 y errar5. El indicador de día completo sigue midiendo tres respuestas guardadas, no tres aciertos.
- Top mensual predeterminado, Semanal/Global, podio y lista existentes. Pestaña activa verde y acentos ámbar. Top compacto de Inicio, cálculos, empates y distancias conservados.

## Archivos

`src/features/community/challenges/ConnectedChallengesView.tsx`, `ChallengeQuestionPanel.tsx` (prop opcional `compactResult`), `DailyPracticeSummary.tsx`, `PracticeArt.tsx`, `daily-experience.module.css`, `leaderboard.module.css`. Documentación: esta guía, AGENTS y notas superiores de estado/ramas/próximos pasos.

Sin cambios de servidor, datos, permisos, esquema27, requisitos de insignias o Google/correos. Sin migración, siembra del piloto ni nuevas dependencias.

## Comprobación

- Lint, typecheck/build y `git diff --check` correctos.16 pruebas existentes de práctica diaria/motivación correctas, sin repetir batería histórica.
- Brave aislado con base ficticia nueva: inicialmente0/3 y sin misión cumplida; respuestas acierto/error/acierto,15+5+15=35; error rojo con explicación, misión2 aciertos/1 repaso y cero opciones habilitadas para una cuarta respuesta. Tras recargar conserva35 y resultados. Tres periodos del Top comprobados.
- Claro/oscuro a1440/768/375/320px sin desbordamiento horizontal. Capturas de escritorio y móvil revisadas; se corrigieron nube sobre título, bandera recortada y prioridad de color rojo del resultado. Medalla adaptada para no interferir con la celebración existente.
- Opera GX aislado390px en ambos temas:35puntos, error/medalla visibles, cero preguntas adicionales y sin excepciones de página observadas. No equivale a dispositivos físicos ni auditoría completa de accesibilidad.
- Capturas finales fuera de Git en `Entregables/Retos-bosque-2026-11-30`. Solo fixture local; cuentas y contenidos reales intactos.

La evidencia final de publicación se registra en la PR y archivo privado ignorado después del último despliegue, sin provocar otro despliegue solo documental. Verificar rutas públicas y recursos nuevos además del estado de Railway.
