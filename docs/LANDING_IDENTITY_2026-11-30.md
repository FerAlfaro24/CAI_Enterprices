# Landing coherente con CAI Canela · 30 de noviembre de 2026

Rama: `design/cai-landing-coherente-2026-11-30`, desde `4b80bca`. Destino: `ops/cai-railway-pilot-2026-11-25`. El diseño anterior queda recuperable en ese commit. Solo interfaz pública; esquema27 conservado, sin migración ni nuevas dependencias.

## Diseño aplicado

- Portada editorial con titular jerarquizado, dos fotos oficiales en composición de papel, detalles de libro/conversación y botones claros. «Conoce CAI» lleva al bloque existente de presentación; el acceso principal conserva /login.
- Fondo crema con patrón de aprendizaje, superficies cálidas y botones Canela. Modo oscuro café/gris, manteniendo los temas globales aprobados.
- Franja compacta con las cuatro cifras funcionales existentes; se conservan cuatro constelaciones y cinco rangos, sin inventar métricas comerciales.
- Tarjetas de práctica con Lectura, Cine y series y Música como nombres principales. Reutilizan el SVG original de Logros y sus acentos oliva/naranja/ciruela, sin cargar datos privados de comunidad.
- Fotos oficiales con marcos suaves, ejemplo de práctica verde/crema, presentación de comunidad ilustrada, llamada a información Canela y FAQ/contacto/pie unificados. Menos separación vertical y sombras/bordes consistentes.

## Archivos modificados

- `src/features/landing/components/HeroSection.tsx`
- `src/features/landing/landingHero.module.css` (nuevo, portada aislada)
- `src/features/landing/components/ProgramsSection.tsx`
- `src/features/landing/components/ContactSections.tsx`
- `src/features/landing/components/TrustSections.tsx`
- `src/features/landing/landing.module.css`
- Este informe y notas de continuidad en AGENTS/PROJECT_STATE/NEXT_STEPS/BRANCHES.

## Conservación

Se conservan las secciones, contenido institucional disponible, navegación, menú accesible, carruseles móviles, preguntas frecuentes, formulario con validación e idempotencia, enlaces de acceso/registro y movimiento reducido. No se añaden precios, horarios, certificaciones, testimonios o datos oficiales sin confirmar. Solo se usan las tres fotografías públicas aprobadas de `assets/official`; las celebraciones y álbumes privados no se publican.

No se cambian servidor, permisos, autenticación, correos, alumnos ni datos reales. El arte cultural no representa una captura de una cuenta real ni una plataforma de cursos en vídeo.

## Comprobaciones

- ESLint sin avisos, typecheck y build correctos; diff sin errores de espacios.
- Brave aislado: claro/oscuro a1440/768/375/320, sin desbordamiento horizontal; fotografías cargadas. Capturas de portada escritorio/móvil y secciones revisadas visualmente.
- Menú móvil: fondo inerte, Escape y retorno de foco; ancla Vida en CAI cierra menú. Desplegable de rutas en escritorio, Escape y enlace principal a /login correctos.
- Carruseles Vida en CAI y rutas desplazan sus tarjetas en móvil. FAQ abre una sola respuesta.
- Formulario: errores de los cuatro campos vacíos y foco al primero; una consulta ficticia guardada únicamente en la base local de prueba, sin correo real. No se envió ninguna consulta al piloto.
- Opera GX390: dos temas sin desbordamiento, menú/ancla Contacto y formulario visibles; sin errores de página. Brave sin errores de consola/página durante el recorrido.
- Movimiento reducido habilitado durante revisión e interacciones. No son dispositivos físicos ni una auditoría integral AA.

Capturas fuera de Git: `../Entregables/Landing-coherente-2026-11-30`. Publicación y comprobación pública posterior se registran en el PR y evidencia privada ignorada; evitar otro despliegue solo documental.
