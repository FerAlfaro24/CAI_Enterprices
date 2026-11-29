# Verde agua, logros centrados y constelaciones

**Perfiles/rangos preparados, pendientes de publicar:** [Entrega celeste](CELESTIAL_PROFILES.md), rama `feat/cai-perfiles-rangos-celestes-2026-11-28`. Foto/portada/apodo persistentes, rango visible entre compañeros y celebración implementados y probados; necesitan actualización autorizada 24→25 antes de adoptar en ops. El piloto sigue en 24/3464955. Rangos Destello/Estrella/Constelación/Galaxia/Universo. Premios y descuentos FUERA de la aplicación y del backlog.

**Paleta vigente:** [Equilibrio de colores](BALANCED_PALETTE.md). Crema/coral como base y acciones, amarillo/naranja/lila/turquesa/verde por apartado; noche grafito cálido. Sustituye el protagonismo verde agua. Formularios centrados, constelaciones y rangos se conservan.

Petición del titular tras revisar v2, 28-11-2026. Rama `design/cai-aqua-constelaciones-2026-11-28`, desde `4cae4a9`. Sustituye la dirección púrpura dominante y azul principal del brief anterior. Retorno: esa revisión conserva v2; `backup/diseno-actual-2026-11-28` conserva el diseño previo a v2.

## Implementación

- Acento principal verde agua con tokens `--brand`, `--brand-soft`, `--brand-strong`, separados del azul del logo. Claro conserva crema/pasteles; noche usa gris verdoso, con acentos vivos y lila únicamente como apoyo. Botones/enlaces principales migrados en comunidad, registro, acceso, portada y administración. Texto legible sobre fondos brillantes.
- El editor nativo compartido por lectura, cine y música carecía de margen automático tras el reset CSS. Posición fija, inset 0 y margen auto centran las tres variantes, manteniendo altura máxima, desplazamiento, foco y cierre originales.
- La antigua muestra arbitraria de seis insignias se sustituye por grupos estables con avance real. Solo se muestra la constelación actual y sus requisitos. El catálogo completo de futuras insignias ya no aparece en la vista conectada. La colección conserva todas las insignias ya conseguidas, incluso de grupos posteriores.
- Rango propio visible en Mi perfil y Mi espacio. Se calcula a partir de las concesiones activas del servidor, nunca del número de logros privados, puntos locales o solicitudes pendientes. No se cambian reglas de concesión ni datos. Las insignias anteriores cuentan; una retirada deja de contar y puede reducir el rango calculado. El rango ajeno público no se añadió al contrato de perfiles.

## Recorrido

| Constelación | Insignias existentes | Rango al completarla |
|---|---|---|
| Primeras luces | Primera respuesta, 3 días seguidos, En comunidad | Chispa |
| Descubrimiento | Lectura/cine/música iniciales, 7 días de práctica, 5 publicaciones | Explorador |
| Nuevos horizontes | Lectura/cine/música de plata, 30 días de práctica, 20 publicaciones | Inspirador |
| Gran órbita | Lectura/cine/música de oro, 90 días de práctica, 50 publicaciones | Referente |

Rango inicial: Aprendiz. Los grupos tienen 3/5/5/5 insignias: cubren las 18 automáticas exactamente una vez. Se requiere completar los grupos anteriores; conseguir antes una insignia posterior no la pierde ni salta grupos. Terminado el recorrido, se mantiene la última constelación completa y el rango Referente. Las 3 distinciones institucionales (Sin miedo al inglés, Buen compañero y Constancia) siguen otorgándose por CAI y no bloquean rangos.

**Decisión posterior del titular:** premios y descuentos quedan fuera de la aplicación y del backlog. No desarrollar cupones ni canjes.

## Pruebas nuevas

- Cinco pruebas de progresión y cobertura del catálogo correctas en `scripts/constellations.test.ts`: inicio, avance, insignias previas, no saltos/retiradas y cierre sin distinciones institucionales.
- Brave: 12 comprobaciones del editor centrado (3 tipos × 2 temas × escritorio/móvil); primera constelación/requisitos y catálogo futuro oculto; rango en cuenta/espacio. Ocho revisiones de insignias a 1440/768/375/320 en ambos temas sin desbordamiento. Inicio en ambos temas sin desbordamiento ni errores de ejecución. Capturas inspeccionadas; corregido también un título estrecho del recuadro superior móvil.
- Opera GX: editor de música y constelación en móvil, ambos temas, centrado y sin desbordamiento.
- Solo fixtures locales nuevas con datos ficticios; no pruebas nuevas de Google/Gmail reales, servidor completo o canjes. Sin cambios de servidor/shared, migración ni datos habituales. Lint, tipos y build correctos.

Capturas locales fuera de Git: `Entregables/Ajustes-Aqua-2026-11-28`. La primera instancia QA no respondía por la restricción de red; se detuvo y arrancó una fixture nueva con acceso local permitido. No se modificó la configuración del sistema ni las instancias ajenas.
