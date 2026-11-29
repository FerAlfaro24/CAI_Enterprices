# CAI Canela: identidad visual vigente

## Decisión del titular — 29-11-2026

Rojo canela como hilo conductor, colores otoñales y superficies opacas cálidas. Modo oscuro café/grafito un poco más claro, conservando la combinación aprobada. Esta dirección sustituye las paletas anteriores de azul, verde agua, violeta y «un color dominante por apartado». Se conserva tipografía, composición, fotografías, accesibilidad y toda la funcionalidad existente.

Rama `design/cai-canela-otono-2026-11-29`, desde `9d90bae`. Respaldo completo del código anterior: `backup/cai-antes-canela-2026-11-29`, mismo commit. Destino: piloto `ops/cai-railway-pilot-2026-11-25`. Estado de publicación al final.

## Un sistema común

| Función | Claro | Oscuro |
| --- | --- | --- |
| Fondo general | Arena `#EDE0CF` | Café/grafito `#423D37` |
| Tarjetas | Crema tostada `#F7ECDD` | Café `#50483F` |
| Campos de escritura | Crema `#FCF2E4` | Café claro `#5A5046` |
| Texto principal | Café profundo `#3F3029` | Marfil `#FFF2DF` |
| Acción principal | Canela `#BC4833` | Canela `#BC4833` |
| Acento cálido | Terracota `#D26747` | Terracota claro `#E18A67` |
| Puntos y celebración | Mostaza `#EABA57` | Mismo mostaza con texto café |

`src/styles/visual-tokens.css` es la fuente de los colores. Los alias antiguos siguen disponibles para evitar romper los componentes. No introducir otra paleta local por cada pantalla.

- Canela: botones principales, navegación activa, enlaces y selección. Mostaza: puntos, celebración y podio. Naranja: detalles cálidos y apoyo. Verde oliva: resultados correctos y pequeños acentos de lectura. Ciruela: detalles de música y segundo puesto; sin grandes fondos violetas. Las barras del Top comparten color, no alternan colores por índice.
- Inicio/Logros/Retos comparten la familia de cabecera canela suave. Retos usa mostaza para la misión, Galería una superficie neutra y Mi espacio la misma familia cálida. Las tres rutas de Logros tienen tarjeta neutra y solo un borde de acento.
- El sitio público ya no colorea secciones con `nth-of-type`: las bandas responden a su función. Administración comparte fondos, botones y colores de las gráficas; no cambian series, cifras ni cálculos.
- Campos, bordes, placeholders y autorrelleno comparten tokens. Se elimina el tinte azul del estilo de campos, pasos del registro, franjas de Galería, cabecera administrativa, focos y velos de diálogos.
- Las superficies de aplicación no son blanco puro. Se conservan los colores de fotografías, logos oficiales, emojis, imágenes de insignias y avatares elegidos por alumnos. Tampoco se altera la marca del botón oficial de Google.

## Patrón decorativo

Se reutiliza y amplía el SVG original `learning-pattern.svg`: libros, lápices, bocadillos, estrellas y CAI, sin copiar el patrón de WhatsApp. Fondo estático mediante máscara, sin eventos ni cambios de geometría, con repetición440px. Tinta café al7.5% en claro y marfil al4.5% en oscuro; en el área de formulario de acceso se reduce al55% de esa opacidad. Las tarjetas y campos quedan sólidos para conservar lectura.

Disponible en comunidad, acceso, registro, fondos seleccionados de la página pública y administración. No se añadieron dependencias, imágenes externas, animaciones permanentes ni fuentes nuevas.

## Verificación nueva

- Lint, tipos, compilación y revisión de espacios correctos. No se repiten pruebas de servidor para cambios CSS/colores SVG; las67 de acceso/contacto de la entrega anterior no cuentan como pruebas nuevas.
- Brave, proveedor conectado y base ficticia separada:30 combinaciones de Inicio/Logros/Galería/Retos/Mi espacio a1440/768/375 en ambos temas. Otras12 de portada/acceso/registro a1440/375 y4 de administración; sin desbordamiento horizontal en esos recorridos. Se inspeccionaron capturas y se corrigieron restos azules detectados, incluida la cabecera administrativa oscura, el paso de registro, el borde de Retos y las etiquetas de Galería.
- Opera GX: diez combinaciones de los cinco apartados a375 en ambos temas, sin desbordamiento; máscara SVG disponible. No son pruebas con dispositivos físicos.
- Perfil/editor, notificaciones, visor de Galería y editores de Lectura/Cine/Música comprobados. Los tres editores quedan centrados en móvil; Escape funciona. Pregunta real en fixture: guardado de acierto y +15 puntos comprobados. No se alteraron requisitos ni puntuaciones.
- Movimiento reducido activado y navegación comprobada. Consola Brave sin errores; una advertencia informativa de Motion al activar esa preferencia, esperada. No se interpreta como un fallo ni se desactiva la preferencia para ocultarla.
- Capturas locales en `Entregables/Canela-otono-2026-11-29`, fuera de Git. Solo cuentas/contenido ficticios; las imágenes utilizadas en la fixture proceden del material público ya autorizado. No se guardaron publicaciones de prueba en el piloto.

Contraste de combinaciones de tokens obtenidos del navegador, **no auditoría integral AA de todos los estados**:

| Combinación | Claro | Oscuro |
| --- | --- | --- |
| Texto del botón sobre canela | 4.91:1 | 4.91:1 |
| Texto principal sobre tarjeta | 10.80:1 | 8.13:1 |
| Texto secundario sobre tarjeta | 6.25:1 | 6.00:1 |
| Texto secundario sobre los cinco paneles suaves | mínimo4.71:1 | mínimo4.71:1 |
| Enlace sobre tarjeta | 5.90:1 | 5.61:1 |
| Borde de campo sobre campo | 3.32:1 | 3.21:1 |

## Alcance y continuidad

Se modifican los tokens y estilos de acceso/registro/página pública/administración/comunidad, incluidos sus apartados y paneles. En TypeScript solo cambian colores de gráficas (`AdminPage.tsx`, `charts.tsx`). No se cambian funciones, textos comerciales, reglas del Top, insignias, cuentas, permisos, datos o esquema25. No se repite Google/Gmail, migración, adopción de datos ni acceso al panel privado Railway.

La aceptación visual final corresponde al titular. Datos comerciales/contacto/aviso de privacidad institucional pendientes según `CONTENT_REVIEW_2026-11-29.md`; esta renovación visual no los confirma ni agrega premios/descuentos.

## Publicación

**Publicada en [CAI](https://cai-piloto-production.up.railway.app/)** mediante avance directo de `ops/cai-railway-pilot-2026-11-25`: `2ec4bcb`, [PR#50](https://github.com/FerAlfaro24/CAI_Enterprices/pull/50). Commits por bloques: tokens `077d12b`, pantallas/documentación `2ec4bcb`. Rama de diseño y respaldo subidos a GitHub. main/release y producción Vercel independientes.

- Estado GitHub `capable-growth - cai-piloto: success`, despliegue `3269d9f2-6d10-478c-affe-4b7ebd25a273`. Sin abrir el panel privado de Railway.
- Acceso hospedado recargado: claro `#ede0cf`/`#f7ecdd`, oscuro `#423d37`/`#50483f`, acción `#bc4833` en ambos; campos crema/café y máscara de patrón presentes. `/api/local/ready`200 con esquema25. No se repitió inicio real de sesión, Google o correo: las pruebas autenticadas se hicieron en la fixture local.
- Servidor QA detenido y puertos4705/3305 cerrados. Bases y capturas ficticias quedan fuera de Git. No se importó contenido de ejemplo en el piloto. Falta la valoración visual del titular; no se declara aceptación humana por haber pasado comprobaciones técnicas.
