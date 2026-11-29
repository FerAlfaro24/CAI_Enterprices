# Paleta equilibrada y cálida

**Identidad visual vigente29-11: [CAI Canela](CINNAMON_DESIGN.md).** Rojo canela, fondos arena/crema tostada, mostaza/naranja y acentos oliva/ciruela; oscuro café/grafito más claro y patrón original sutil. Sustituye las paletas anteriores y el color dominante por apartado. Rama `design/cai-canela-otono-2026-11-29`, desde `9d90bae`; respaldo `backup/cai-antes-canela-2026-11-29`. Funciones, datos, privacidad, esquema25 y contenido oficial conservados. Pruebas y publicación en la guía; no repetir funcionalidades o migraciones.

Decisión del titular tras rechazar el azul y después el verde agua como protagonistas por su apariencia clínica: pueden usarse varios colores con equilibrio. Esta dirección sustituye la paleta principal de AQUA_CONSTELLATIONS, sin revertir sus formularios centrados, constelaciones ni rangos.

Rama `design/cai-paleta-equilibrada-2026-11-28`, desde `8dc6bf0`. La anterior `design/cai-aqua-constelaciones-2026-11-28` conserva el punto de retorno completo.

## Distribución

- Base clara crema, tinta café y superficies blancas para leer fotografías y publicaciones.
- Coral para acciones, navegación y enlaces; amarillo/lila en la bienvenida de Inicio.
- Naranja y amarillo en Logros/constelaciones; turquesa en Galería; lila y verde en Retos. Los colores siguen funciones y apartados, sin colorear cada párrafo o cada tarjeta al azar.
- Modo oscuro con grafito cálido neutro y acentos translúcidos de varios colores. Sin dominante verde o púrpura.

Cambios solo CSS: tokens globales, color hover de acceso/comunidad, bienvenida de Inicio y fondo de constelación. No se modifican componentes, datos, permisos, concesiones, rangos, canjes ni servidor. Registro, acceso, portada y administración heredan los tokens existentes.

## Verificación nueva

- Tipos y compilación correctos, `git diff --check` sin incidencias. No se repiten suites del servidor ni pruebas de Google/correo para este cambio de color.
- Brave: 16 revisiones de Inicio/Logros/Galería/Retos a 1440 y 375 px, ambos temas, sin desbordamientos ni errores de ejecución. Capturas finales de Inicio con transiciones asentadas e inspección visual en escritorio/móvil.
- Contraste de combinaciones de tokens, no auditoría integral de la aplicación: blanco sobre acción coral 4.95:1; texto secundario sobre los seis pasteles al menos 4.95:1 en claro y 4.60:1 en noche, componiendo transparencias sobre la superficie real. Texto principal sobre superficie 11.66:1/9.69:1. No inferir de estos valores que cualquier combinación de colores sea válida.
- Fixture local nueva con cuentas y contenido ficticios; capturas en `Entregables/Paleta-equilibrada-2026-11-28`, fuera de Git. Opera no se repite en esta entrega de tokens; su compatibilidad anterior no se contabiliza como prueba nueva.
