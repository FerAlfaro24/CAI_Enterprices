# Top de Retos: semanal, mensual y global

**Presentación vigente30-11:** [Pequeñas victorias diarias](DAILY_VICTORIES_2026-11-30.md). El Top completo usa podio/lista lateral, posición y meta reales, sin barras comparativas. Identidad Canela; mensual predeterminado y reglas siguientes conservadas. La presentación histórica y sus pruebas se mantienen como evidencia. Inicio conserva su tarjeta semanal independiente.

## Estado y continuidad

Implementación del 28-11-2026 en `feat/cai-top-retos-2026-11-28`, desde `fb76111` del piloto. **Integrada y publicada en `ops/cai-railway-pilot-2026-11-25`**, código `f8a0ace`, [PR#48](https://github.com/FerAlfaro24/CAI_Enterprices/pull/48). Las reglas fueron autorizadas expresamente por el titular; sustituyen los planes históricos de «Top pendiente de consultar» y «puntos solo privados». **Sin migración: esquema 25 conservado.** No se modifica la puntuación, el banco de preguntas ni el límite de tres respuestas diarias.

Premios y descuentos permanecen fuera de la aplicación y del backlog, como acordó el titular. Este Top solo reconoce participación y puntos.

## Reglas definitivas

| Clasificación | Ubicación | Periodo |
| --- | --- | --- |
| Semanal | Inicio y pestaña Semanal de Retos | Desde el lunes a las 00:00, calendario de Ciudad de México |
| Mensual | Retos, selección predeterminada | Desde el día 1 a las 00:00, mismo calendario |
| Global | Pestaña Global de Retos | Todos los intentos históricos, sin reinicio |

- Se suman exclusivamente los puntos oficiales ya guardados en `challenge_attempts`: 5 por responder y 10 adicionales por acertar, hasta 45 diarios. El navegador no aporta puntuaciones. Intentos futuros se ignoran.
- Participan alumnos aprobados, activos y sin sanción vigente, de todas las clases. Alumnos sin puntos en un periodo no rellenan su lista. La antigüedad no multiplica puntos; el global reconoce la constancia acumulada.
- Se muestran **hasta diez participantes**, con los tres primeros en un podio. Los empates comparten puesto: por ejemplo, 1/1/1/4, sin desempate por rapidez ni aciertos privados.
- Para mantener el máximo de diez cuando hay un empate en el corte, el orden de presentación es estable por identificador interno de alta. Esto no cambia el puesto compartido ni añade puntos. Quien queda fuera conserva su posición y puntos en su resumen personal; no se publica un undécimo participante.
- El cambio de semana o mes cambia la ventana de consulta; **no elimina ni reinicia el historial**. Los puntos siguen contando para el global.

## Interfaz y privacidad

Podio dorado/lila/turquesa, avatares, apodos, barras de puntos y fila propia resaltada, con los tokens de la paleta equilibrada y ambos temas. Selección accesible por teclado, foco visible y entradas animadas que respetan movimiento reducido. Tocar un participante abre su Mi espacio mediante la navegación social existente.

Solo se publican UUID social, apodo, avatar autorizado, puesto y suma de puntos del periodo. Respuestas, aciertos, rachas, correo, nombre de inscripción, edad y expediente continúan privados. Las imágenes conservan sus rutas protegidas y permisos. La posición propia fuera del Top pertenece únicamente a la respuesta de su sesión.

La consulta independiente se actualiza tras responder, al actualizar la comunidad y mediante su ciclo visible existente de 15 segundos. Tiene reintento manual; un fallo del Top no bloquea la práctica. Cambiar de pestaña usa el mismo resultado, sin tres peticiones adicionales. No es un canal WebSocket ni se promete actualización instantánea entre dispositivos.

## Archivos principales

- `server/leaderboards.ts`: periodos CDMX, agregación SQL, puestos y límites.
- `server/contracts.ts`, `server/app.ts`: contrato y GET protegido `/api/local/student/leaderboards`.
- `server/tests/leaderboards.test.ts`: calendario, puntuación, permisos, empates, corte, periodos y privacidad.
- `src/features/community/challenges/ChallengeLeaderboard.tsx`, `leaderboard.module.css`, `useLeaderboards.ts`: presentación y lectura aislada.
- `HomeView.tsx`, `ConnectedChallengesView.tsx`: integración semanal y tres pestañas.
- `MemberProfileDialog.tsx`: texto anterior de privacidad ajustado a puntos en el Top, sin exponer respuestas.

## Verificación nueva

- Top + regresión de Retos: **23 resultados correctos**, cero fallos. La ejecución anterior Top + práctica dio 15 resultados correctos; incluye casos de Top repetidos y no debe sumarse como 38 pruebas distintas.
- Lint, tipos y compilación correctos. El cambio no requiere repetir migraciones ni la suite histórica completa de perfiles.
- Brave, proveedor conectado real y base ficticia separada: 32 combinaciones de vista/periodo/tamaño/tema a 1440/768/375/320 px, diez participantes y tres en el podio, sin desbordamiento horizontal ni errores de ejecución. Capturas locales fuera de Git: `Entregables/Top-Retos-2026-11-28`.
- Dos respuestas reales adicionales en la fixture actualizaron el Top de 5 a 20 y 35 puntos; entrada en el Top y empate compartido visibles. Se conservan solo las tres preguntas diarias. Teclado entre periodos y apertura del Mi espacio de un compañero comprobados.
- Fallo 500 del Top provocado únicamente en la automatización: error y reintento correctos, práctica disponible y recuperación sin recargar. Los errores de red esperados de esta prueba no se cuentan como errores espontáneos de la aplicación.
- Estados vacío/uno/dos participantes y empate de podio comprobados a 375 px con respuestas sustituidas solo en la automatización, sin modificar la base; cero desbordamiento. Opera GX: las tres pestañas a 375 px en ambos temas, diez participantes y cero desbordamiento. No equivale a dispositivos físicos distintos.
- No se han creado cuentas, puntos o publicaciones ficticias en el piloto. No se repiten Google/Gmail, migraciones ni pruebas físicas entre dispositivos para esta función.

## Publicación comprobada

- [Piloto habitual](https://cai-piloto-production.up.railway.app/), código `f8a0ace`. GitHub informó `capable-growth - cai-piloto: success`, identificador de despliegue `ed0c8889-c5db-4937-8d84-dca0ec8e6672`; se consultó el estado, sin abrir el panel privado de Railway.
- `/healthz` y `/api/local/ready` responden 200, esquema25. El Top rechaza sesión anónima con401. Login visible tras recargar; configuración pública de Google sigue habilitada. No se hicieron nuevos envíos ni se repitió OAuth.
- Se descargaron exclusivamente los recursos públicos enlazados por el índice vigente: módulo API200 con el endpoint nuevo y módulo CommunityPage200 con los tres títulos del Top. La comprobación autentificada de puntos/interacciones se hizo en la fixture local, **no con una sesión real del piloto**.
- Rama anterior `fb76111` preservada en el historial; rama de trabajo y dos commits por bloques subidos. Sin alterar main/release o la producción Vercel; sus vistas previas automáticas son independientes. PR#44 sigue en borrador.
- Servidor QA detenido y puertos4702/3302 cerrados. Datos ficticios/capturas locales conservados, fuera de Git. Falta la aceptación humana con cuentas y dispositivos físicos; no bloquea el código entregado ni justifica recrearlo.
