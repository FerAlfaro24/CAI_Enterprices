# Bienvenida ilustrada y podio semanal

Decisión del titular29-11-2026: adoptar la composición de referencia con más personalidad, paisaje/hojas permanentes y podio lila/dorado. La decoración ilustrada no implica un sistema de temporadas. Esta autorización sustituye la moderación visual anterior solo en estas dos tarjetas; cabecera, publicaciones y demás pantallas se conservan.

Rama `design/cai-bienvenida-podio-2026-11-29`, desde `0770c04`; respaldo `backup/cai-antes-tarjetas-bienvenida-top-2026-11-29`. Destino solo piloto `ops/cai-railway-pilot-2026-11-25`. **Esquema26, sin migración, dependencias nuevas ni cambios de servidor/puntuación/permisos.**

## Comportamiento

- Bienvenida: paisaje SVG propio con colinas y follaje, título/avatares y selección individual. Tocar un avatar selecciona, sin enviar nada; el botón dice «Saludar a [nombre]». Solo ese compañero recibe el saludo. Tras confirmación muestra «Bienvenida enviada» y se desactiva para ese destinatario; el recibo persiste al recargar. Se conserva la API anterior, con su límite de un saludo por pareja y los últimos siete días. El nombre conserva acceso a Mi espacio. Sin nuevas incorporaciones se presenta un mensaje vacío, sin inventar caras. Reintento disponible ante error de carga.
- Top semanal de Inicio: escenario lila con rayos/destellos estáticos, podio con volumen, corona y laureles, primer puesto destacado, foto/posición/puntos propios debajo y clasificación completa desplegable de hasta10. Sin barra de progreso sin meta. Los puestos empatados conservan su número real; no se cambia la forma de puntuar ni el acceso a Retos.
- Distancia (corrección posterior autorizada): `leaderboardMotivation` usa la instantánea real y el identificador público propio. **Fuera de la lista apunta a la última persona mostrada**, con «A X puntos del Top10»; dentro, al siguiente puesto superior real. La pertenencia se comprueba por identificador, no solo por número de puesto: alguien excluido por el límite de diez puede compartir puesto con el corte. Si iguala ese corte se aclara que comparte puesto y solo se muestran diez personas, sin prometer aparición. Indica puntos para igualar, nunca para garantizar adelantar. Primer lugar celebra; sin participación invita al primer punto sin inventar posición. No se exponen aciertos/respuestas/rachas ni puntos de otra audiencia.
- Mensual/global y la pantalla completa de Retos mantienen la vista anterior. La nueva tarjeta sustituye únicamente el render compacto de Inicio. Ilustraciones adaptadas a claro/oscuro y movimiento reducido; ningún fondo se anima continuamente.

## Archivos y comprobaciones nuevas

`WelcomeCard.tsx`, `WelcomeGarden.tsx` y CSS propio; `WeeklyLeaderboardCard.tsx`/CSS; conexión desde HomeView y el wrapper de ChallengeLeaderboard. Lógica antigua de bienvenida retirada de SocialHomePanels para evitar dos implementaciones activas. Cálculo puro en `shared/leaderboard-motivation.ts` y prueba específica.

- **6 comprobaciones de cálculo correctas**: distancia, puesto mejor dentro del podio, empate, primer lugar, ausencia de participación y ausencia de distancias negativas. Son datos sintéticos, no resultados sembrados en el piloto.
- Lint/typecheck/build correctos. La primera pasada detectó imports antiguos sin uso tras separar la bienvenida; se retiraron y se repitieron los checks. No se repitieron las suites históricas porque no cambia el servidor, los permisos ni el esquema.
- Brave1440/768/375/320 en ambos temas: sin desbordamiento; capturas revisadas. Elegir no envía; saludo individual confirmado, desactivado y persistente tras recarga. Top completo con10 participantes y acceso a Retos; periodos Semanal/Mensual/Global conservados. Sin errores de consola en la revisión.
- Opera1440/375: sin desbordamiento, selección de destinatario y Top10 correctos. Solo cuentas ficticias de fixture aislada; no se enviaron saludos ni se alteraron puntos o alumnos reales.
- Capturas en `../Entregables/Bienvenida-podio-2026-11-29/`, fuera de Git. Las imágenes de perfiles siguen procediendo de sus rutas privadas; los recursos nuevos son vectores/código, sin rostros ni bases en el repositorio.

## Continuidad y publicación

Ajuste de meta en `fix/cai-meta-top10-2026-11-29`, desde229b77a; respaldo `backup/cai-antes-meta-top10-2026-11-29`. Sustituye la meta inicial del podio tras observar el caso real #11/35 puntos. Ocho comprobaciones nuevas correctas para corte, puesto siguiente, empates, primer lugar, ausencia de participación y datos incoherentes; lint/typecheck/build correctos. Sin cambios de diseño, servidor, puntuación o esquema26; no se repitió la matriz visual anterior por este cálculo/texto. La PR de esta rama registra el despliegue del ajuste en ops.

Entrega revisable en [PR61](https://github.com/FerAlfaro24/CAI_Enterprices/pull/61), desde `0717476`; su descripción registra el commit y el estado público del despliegue final. El punto de continuidad sigue siendo `ops/cai-railway-pilot-2026-11-25`, no una rama histórica de diseño. Comprobar la PR y el último commit de ops antes de atribuir una prueba aislada al piloto hospedado. No repetir Google/Gmail, migraciones, siembras ni la carga de fotografías por esta entrega. El respaldo de código permite revertir estas dos tarjetas manteniendo compatibilidad26.
