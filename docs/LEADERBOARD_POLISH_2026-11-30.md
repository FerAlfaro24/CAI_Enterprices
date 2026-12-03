# Top: podio y motivación personal

Pulida visual autorizada30-11, rama `design/cai-top-podio-premium-2026-11-30`, desde `e4c9b17`, destino piloto `ops/cai-railway-pilot-2026-11-25`. Complementa [Retos bosque](CHALLENGES_FOREST_2026-11-30.md). El diseño anterior queda en ese commit y su rama.

- Primer puesto con corona mayor, avatar y base dorada más altos y halo estático suave. Estilos por puesto real, no por índice: primeros empatados reciben las mismas dimensiones y tratamiento. La etiqueta Tú se superpone al avatar sin alterar la altura del podio.
- Puestos4–10 con filas más espaciosas, número en cápsula y puntos mayores. La fila propia usa borde/fondo verde, marca lateral y etiqueta Tú. Sin barras comparativas ni metas ficticias.
- Selector Semanal/Mensual/Global mayor, conserva navegación por flechas/Home/End y mensual predeterminado.
- Posición personal con medallón, puntos del periodo, indicador de pertenencia al Top y próximo paso. Reutiliza la motivación real: distancia para igualar al siguiente puesto o corte, celebración del liderazgo, empate o invitación a empezar. No promete ascenso automático por igualar puntos.

Solo cambian `src/features/community/challenges/ChallengeLeaderboard.tsx` y `leaderboard.module.css`, más documentación. Top semanal compacto de Inicio intacto. Sin cambios de servidor, datos, permisos, puntos, periodos, desempates, esquema27 o dependencias. Respeta movimiento reducido; el halo no se anima.

## Comprobación

Lint, typecheck/build y `git diff --check` correctos.8 pruebas existentes de motivación correctas, sin nueva batería histórica.

Brave aislado sobre base ficticia nueva: presentación real del líder y periodos; escenarios visuales con respuestas interceptadas únicamente en localhost para empate de primeros, posición10, fuera del Top, uno/dos participantes y lista vacía. Dos líderes empatados tienen el mismo avatar/corona/base; fila propia y distancia25 al#9 comprobadas; fuera se compara con el corte. No se escriben esos escenarios en servidor ni piloto. Claro/oscuro1440/768/375/320 sin desbordamiento; teclado Home/End correcto. Opera GX390 en ambos temas, cambio a Global y sin excepciones de página observadas. No son pruebas físicas ni auditoría completa de accesibilidad.

Capturas revisadas y guardadas fuera de Git en `Entregables/Top-podio-2026-11-30`, con escenarios ficticios. Verificación pública posterior al último despliegue registrada en la PR/evidencia privada ignorada, sin segundo despliegue documental. No repetir siembras, migraciones, Google/correo ni cargas de fotos por esta pulida.
