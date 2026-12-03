# Retos: pequeñas victorias diarias

## Decisión y continuidad

Rediseño autorizado por el titular a partir de su propuesta visual. Rama `design/cai-retos-victorias-2026-11-30`, desde `97ff65b`, con destino `ops/cai-railway-pilot-2026-11-25`. La versión anterior queda recuperable en ese commit y en la rama de Galería `design/cai-galeria-recuerdos-2026-11-29`.

**Esquema27 conservado, sin migración ni cambios de servidor.** No modificar las bases habituales, volver a sembrar ejemplos, repetir Google/Gmail, cambiar credenciales o abrir el panel privado bloqueado de Railway. La comprobación autentificada usa una copia local ficticia independiente; las capturas con fotografías permanecen fuera de Git.

## Diseño vigente

- Cabecera cálida «Pequeñas victorias diarias» con montaña y bandera originales, usando los tokens Canela. Fondo/patrón y tipografías existentes. La cabecera permite enfocar el título sin recortarlo.
- Pregunta y opciones grandes; mochila decorativa solo cuando hay espacio. Área, posición entre las tres actividades, botón «Comprobar respuesta» y siguiente pregunta explícitos.
- Una tarjeta para racha, últimos siete días, puntos de hoy/acumulados y tres resultados. Completar una actividad se distingue de acertarla: un error conserva sus puntos de participación y se marca en rojo con una cruz.
- El calendario es de lectura: marca un día completo cuando hay tres intentos guardados, muestra el número si es parcial y un guion si no se pudo cargar. Hoy procede de la instantánea del servidor; el pasado se consulta al entrar/cambiar de día, con reintento independiente. No se fabrican siete marcas por tener una racha.
- Al completar las tres aparece un cierre breve. Se pueden revisar respuestas y explicaciones, sin repetir intentos ni sumar puntos otra vez.
- Top mensual predeterminado, con Semanal y Global. Podio a la izquierda y resto de la lista a la derecha en escritorio; apilado en móvil. Posición propia y distancia real al siguiente puesto/corte. Sin barras de puntuación ambiguas.
- Una sola cuenta de renovación, al final: medianoche CDMX comunicada por servidor. Detalles de funcionamiento y reglas del Top desplegables.

Las reglas de tres intentos, +5 por participar/+10 por acertar, máximo45, empates compartidos, hasta diez personas y privacidad no cambian. [Reglas del Top](CHALLENGE_LEADERBOARDS.md). El Top semanal compacto de Inicio sigue siendo su componente independiente. Premios/descuentos fuera de la aplicación.

## Archivos

- `src/features/community/challenges/ConnectedChallengesView.tsx`, `daily-experience.module.css`: composición y adaptación de la vista conectada.
- `DailyMission.tsx`, `usePracticeWeek.ts`: una tarjeta y lectura del historial privado existente, hasta dos páginas para cubrir siete días.
- `PracticeArt.tsx`: ilustraciones decorativas propias en SVG, sin archivos ni dependencias externas.
- `ChallengeQuestionPanel.tsx`, `challenges.module.css`: arte/texto de botón opcionales y estados semánticos; lógica de envío existente intacta.
- `DailyPracticeSummary.tsx`: cierre compacto opcional; la presentación anterior conserva sus valores por defecto.
- `ChallengeLeaderboard.tsx`, `leaderboard.module.css`: Top completo, sin alterar `WeeklyLeaderboardCard`.
- `shared/leaderboard-motivation.ts`: misma distancia/corte; mensajes de liderazgo/inicio adecuados a semana, mes o global.

## Verificación de esta entrega

- Lint, tipos y compilación finales correctos. El aviso inicial de lint del nuevo efecto se corrigió usando el patrón de peticiones asíncronas del proyecto.
- Práctica diaria + motivación:16 pruebas existentes correctas, cero fallos. No se repitió la batería histórica completa.
- Brave conectado a base ficticia separada: entrada, tres respuestas (acierto/error/acierto),15+5+15=35, error y explicación correctos, cierre, ningún cuarto formulario y conservación tras recargar. La celebración existente de primera insignia se cerró antes de continuar.
- Calendario vacío/seis días sin actividad y hoy completado comprobados. Después se añadieron18 intentos históricos solo a la fixture para verificar siete días reales completos y lectura de la segunda página:21 intentos, racha7 y siete marcas. Estos datos no se cargan en el piloto.
- Top mensual predeterminado, tres periodos, diez participantes, puestos compartidos, actualización de posición propia y apertura de Mi espacio desde un avatar. Teclado Home/flecha entre periodos y movimiento reducido comprobados.
- Fallo de conexión simulado: calendario informa error sin ocultar las tres actividades; al restaurar conexión, reintento correcto. Sin errores espontáneos de ejecución en el recorrido observado; los fallos de red provocados son esperados.
- Capturas1440/768/375 en claro/oscuro, sin desbordamiento horizontal. Revisión visual de escritorio, móvil y tablet; se corrigió la prioridad del color de opción seleccionada para que un error conserve su fondo rojo también al estar marcado.
- Opera GX390 en ambos temas: progreso35, tres actividades guardadas, Top10 y ningún cuarto formulario; sin desbordamiento ni errores de ejecución observados. No equivale a pruebas en dispositivos físicos.
- Capturas locales: `Entregables/Retos-victorias-2026-11-30`, fuera del repositorio.
- La consola también registró el aviso previsto de Motion al reducir movimiento y un aviso de recarga en caliente al editar la lista de dependencias de un efecto; la navegación completa posterior carga la versión nueva. Las capturas finales verifican fondo rojo en la opción incorrecta de ambos temas. Servidores de prueba detenidos y puertos3308/4708 sin escucha al cerrar.

## Publicación

Código `0736bed`, [PR#66 y evidencia de cierre](https://github.com/FerAlfaro24/CAI_Enterprices/pull/66), destino del piloto habitual. Consultar en esa PR el estado final de integración y la comprobación de Railway/recursos públicos del despliegue. El código anterior97ff65b continúa en el historial y la rama de Galería.

La comprobación pública no sustituye una nueva prueba con cuentas reales; no se vuelve a entrar como administrador ni se envían correos para un ajuste visual. No requiere repetir pruebas históricas ni adopciones de base.
