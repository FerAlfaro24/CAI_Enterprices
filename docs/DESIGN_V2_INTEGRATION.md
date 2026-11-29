# CAI v2 — diseño y reorganización juntos

**Identidad visual vigente29-11: [CAI Canela](CINNAMON_DESIGN.md).** Rojo canela, fondos arena/crema tostada, mostaza/naranja y acentos oliva/ciruela; oscuro café/grafito más claro y patrón original sutil. Sustituye las paletas anteriores y el color dominante por apartado. Rama `design/cai-canela-otono-2026-11-29`, desde `9d90bae`; respaldo `backup/cai-antes-canela-2026-11-29`. Funciones, datos, privacidad, esquema25 y contenido oficial conservados. Pruebas y publicación en la guía; no repetir funcionalidades o migraciones.

**Ajuste posterior de v2:** [Verde agua y constelaciones](AQUA_CONSTELLATIONS.md): azul principal sustituido por verde agua, noche gris verdosa, editor de Logros centrado y recorrido de 18 insignias automáticas en 4 constelaciones con rangos. Solo se ve la actual; 3 distinciones institucionales aparte. Sin canjes automáticos ni cambios de requisitos/datos.

## Continuidad y respaldo

El titular autorizó la dirección de DESIGN_BRIEF y aprovecharla para reorganizar los apartados acordados. Rama de trabajo `design/cai-v2-integracion-2026-11-28`, desde `1069a03` de ops. Respaldo **anterior a cualquier cambio** publicado en `backup/diseno-actual-2026-11-28`, exactamente `1069a03`. ZIP de código independiente en `Entregables/CAI-codigo-diseno-anterior-1069a03.zip`, fuera de Git. No contiene base, credenciales o configuración privada: no confundirlo con respaldo de datos.

## Qué incluye esta entrega

- **Temas y tipografía:** claro crema y crepúsculo violeta, superficies por sección, títulos Bricolage Grotesque y lectura Figtree. Tokens nuevos conectados a --app y al tema existente de Comunidad. Tinta fija para botones amarillos; colores de texto distintos para ambos temas. Sin dependencias nuevas.
- **Inicio:** plaza social, saludo y avisos vigentes, publicaciones y reacciones existentes. Sin A tu ritmo ni Mis publicaciones. Un selector Filtrar; recientes por defecto. Se mantienen aviso más reciente, rotación de 5 s, pausa/foco/visibilidad/movimiento reducido, compartir y moderación.
- **Mi perfil:** panel compacto de cuenta, editor actual de nombre visible/color, Mi inscripción, Google, notificaciones, actualizar y cerrar sesión. No concentra el blog ni puntos.
- **Mi espacio:** apartado nuevo e independiente con publicaciones/logros/insignias/fotos compartidas; los compañeros se visitan al pulsar su autor/avatar. Solo el propietario ve métricas, envíos privados y respuestas anteriores. Utiliza el perfil social y las autorizaciones existentes; no añade datos personales al perfil público. El blog se lee antes del resumen privado.
- **Logros:** Mis logros e Insignias; retirada la pestaña La comunidad. Rutas con color, constelación de una muestra del catálogo y estados conseguidos/bloqueados, sin nuevas condiciones de concesión. Guardar privado/validar/compartir conservados. No se convierten logros en insignias.
- **Galería:** una colección por momento, sin Fotos/Álbumes duplicados. Cubiertas tipo polaroid y tamaños variados; cronología reciente y filtros solo cuando aportan valor. Cero resultados distingue ausencia de fotos y filtro vacío. Visor/historia/comentarios y permisos originales conservados.
- **Retos:** pregunta por delante de estadísticas, tres respuestas por día, misión verde/lila y resultados con marcas/cruces. Se retiran los bloques redundantes y el acceso a práctica adicional de esta sección. El historial de respuestas se consulta en Mi espacio; no concede intentos o puntos nuevos. Puntuación, reloj CDMX y renovación del servidor intactos.
- **Otros espacios:** sitio público con bandas claras y actividad de aula en portada; administración sobria; registro/acceso heredan la paleta conservando los formularios renovados. Corregidos textos antiguos de Configuración sobre tutor y revisión previa de comentarios; no se cambia su lógica.

## Commits por bloque

| Revisión | Alcance |
|---|---|
| 322c153 | Guía reconciliada, respaldo documentado, tokens y temas |
| b0962bf | Inicio social, filtros, perfil compacto y Mi espacio |
| 2eca356 | Logros e insignias/constelación |
| 3be5384 | Galería unificada |
| a52b0e6 | Retos diarios más simples |
| 47fa403 | Sitio público, registro/acceso y administración |

## Comprobaciones nuevas

- Lint completo, typecheck y build correctos. Sin diferencias de servidor/shared, migración ni datos habituales. Estas comprobaciones corresponden a esta entrega, no a las tandas históricas 381/54.
- Brave: 40 revisiones de las cinco secciones de comunidad a 1440/768/375/320 en claro/oscuro, sin desbordamiento o errores de ejecución. 12 revisiones adicionales del sitio público/registro/administración a 1440/375 en ambos temas. Bricolage cargada y aplicada comprobada en navegador.
- 20 comprobaciones funcionales breves: Inicio/filtros, separación de cuenta/blog, espacio ajeno sin envíos o puntos privados, dos pestañas de Logros, editor, Galería/visores y tres respuestas guardadas con resumen final. La celebración automática posterior de una insignia se cerró antes de continuar, sin modificar concesiones.
- Verificador reproducible `scripts/check-design-v2.browser.mjs`: 12 comprobaciones correctas. Solo localhost y fixture demonstration; no necesita correo real ni exponer el correo del alumno en la sesión. Los verificadores históricos con cuatro secciones, pestaña Comunidad, doble Galería o texto del Inicio antiguo requieren actualizar sus expectativas antes de usarlos como aceptación visual.
- Opera GX: 10 revisiones móviles de las mismas cinco secciones en ambos temas, panel compacto y constelación correctos. Sin repetir la matriz completa de servidor, Google real o Gmail real.
- Lectura de capturas y autocrítica: se corrigieron navegación móvil que crecía a tres filas, encuadre horizontal heredado de Galería, jerarquía excesiva de cabecera, posición del blog antes de bloques privados y contraste de párrafos lilas/números pendientes. También se corrigió el orden móvil de filtros antes de las publicaciones y la tinta de títulos sobre amarillo. Cabecera móvil final de 121 px; imagen del momento de 312 px a 375 px. Visor completo y siguiente foto comprobados.
- Contraste: revisión enfocada de texto visible sin fondos de imagen/degradado, no auditoría universal AA. Se corrigieron los fallos detectados; los colores de acento no implican que cualquier combinación de la paleta sea válida. Foco/teclado y movimiento reducido conservados; las imágenes no sustituyen una prueba con lector de pantalla.

Capturas locales en `Entregables/Diseno-V2-2026-11-28`, fuera de Git; usan personas/cuentas/contenido ficticios y sustitutos de las fotos privadas. Procesos QA deben cerrarse al terminar. No publicar esos ejemplos en el piloto.

## Publicación comprobada

Código `851fb82` integrado y subido a `ops/cai-railway-pilot-2026-11-25`. El piloto recuperó HTTP 200 tras un 502 temporal del reinicio. Portada, registro y acceso renderizados en móvil con los dos temas, Bricolage aplicada, sin desbordamiento ni errores de ejecución: seis revisiones públicas nuevas. El recurso realmente servido `CommunityPage-BZTD45B2.js` respondió 200 e incluye Mi espacio, la constelación y el nuevo título del Inicio. Esto verifica la entrega del código; la comunidad autenticada se comprobó en la fixture local, sin abrir cuentas reales en producción. Vercel, main, release, esquema y datos conservados.

## Pendientes funcionales

**El Top sigue sin reglas definidas.** No se inventó un ranking ni una API de clasificación. Carga personal de foto de avatar/portada y apodo libre siguen pendientes de su bloque funcional: esta entrega mantiene el editor real actual, no muestra botones falsos ni guarda fotos solo en el navegador. Tampoco se amplió el nombre completo público de compañeros por el cambio visual; conservar privacidad requiere revisar ese contrato por separado. No decir que esas funciones ya existen porque haya una cubierta decorativa.

Se conserva versión de esquema 24, Google/correo/permisos y datos existentes. El despliegue de ops puede reiniciar brevemente el servicio; el respaldo de código anterior permanece disponible. Volver a la revisión 1069a03 no requiere revertir esquema para esta entrega, ya que no se cambió la base. No ejecutar reset/clean ni restaurar datos automáticamente.
