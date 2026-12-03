# Mi inscripción y compañeros por clase — 30-11-2026

Rama `design/cai-inscripcion-clases-2026-11-30`, desde `ceeea12`, destino piloto `ops/cai-railway-pilot-2026-11-25`. Rediseño y organización autorizados por el titular.

## Resultado

- Identidad Canela compartida: cabecera ilustrada original en SVG, fondo con patrón, superficies crema/café y acento mostaza para la clase. Ambos temas y adaptación móvil. Sin dependencias, fuentes ni imágenes externas nuevas.
- Ficha privada con nombre completo, nombre en comunidad, folio real y clase. Estado activo deriva de la sesión aprobada existente. Ayuda desplegable para correcciones con coordinación; no se habilita modificación unilateral de la inscripción.
- Directorio por Inglés/Francés/Español, contadores, identificación de Tu clase y Tú, buscador de alias que ignora acentos/mayúsculas, vacíos claros y enlace al espacio de cada compañero.
- El filtro solo organiza el directorio: no segmenta publicaciones, preguntas, puntos, Top o comunidad. Los alumnos aprobados activos figuran también antes de activar su contraseña, igual que en el directorio existente. Los pendientes o con estado de alumno suspendido se excluyen.
- Nueva lectura autenticada `GET /api/local/student/classmates`: agrega únicamente `className` normalizada al miembro público, sin correo, nombre legal ajeno, fecha de nacimiento, folio, grupos/horarios u otros campos del expediente. `student/group` conserva su contrato anterior. No hay escritura de clases ni cambio de base/esquema27.
- La clase se obtiene de `className`, o de `program` si ya es exactamente una clase válida. Registros históricos no identificables quedan en «Clase por confirmar»; no se reinterpretan ni migran programas o grupos.
- Enlaces `/community?miembro=ID_PUBLICO` abren el espacio solo si el ID pertenece al directorio ya autorizado de la sesión. El parámetro se consume al navegar; controles de privacidad/perfil existentes conservados.
- Actualización de inscripción/directorio cada15s con pestaña visible y botón manual con estado de carga. Fallo del directorio conserva la ficha propia y permite reintentar. Cierre de sesión y protección de acceso conservados. Eliminados mensajes y título antiguos de prueba local.

## Archivos

Interfaz: `src/features/local-access/StudentArea.tsx`, `enrollment.module.css`, `api.ts`, `src/pages/CommunityPage.tsx`.
Servidor: `server/contracts.ts`, `student-accounts.ts`, `app.ts`. Prueba dirigida: `server/tests/enrollment.test.ts`. Documentación: esta guía y notas superiores de AGENTS/estado/ramas/próximos pasos.

## Validación

- Lint, tipos, build y diff correctos.
- `node --test server/tests/enrollment.test.ts server/tests/shared-community.test.ts`:14 pruebas correctas (12 subcasos y2 contenedores). Cobertura nueva: acceso requerido/revocado, clases, fallback histórico, privacidad del directorio y contrato común intacto. Suite compartida confirma visibilidad entre clases, privacidad de borradores/imágenes y mismos retos con resultados individuales. La migración histórica probada por esa suite ocurre exclusivamente en su fixture; no se migra el piloto.
- Brave aislado con fixture existente:11 miembros ficticios, clases5/3/3, filtros y buscador sin acentos, vacío y restablecer, navegación al espacio de un alumno de otra clase sin editor ni revisión privada, error503 inyectado y reintento conservando la inscripción.
- Claro/oscuro1440/768/375/320 sin desbordamiento horizontal; capturas1440/375 revisadas. Opera GX390 ambos temas: filtros, búsqueda, correcciones desplegables, logout y redirección al intentar acceso sin sesión, sin excepciones de página. Único fallo de consola previsto:503 simulado en Brave. No son dispositivos físicos ni auditoría integral de accesibilidad.
- Capturas fuera de Git: `Entregables/Inscripcion-clases-2026-11-30`. Sin cambios en alumnos reales, contraseñas, Google/Gmail, fotos, permisos de comunidad o esquema27.

Publicación final y comprobación pública posteriores al último despliegue se registran en el PR y evidencia ignorada. No crear otro despliegue solo documental, ni repetir cargas, siembras, permisos o migraciones.
