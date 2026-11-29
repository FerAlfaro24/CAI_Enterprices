/** Información verificada del producto. Datos comerciales pendientes en docs/CONTENT_REVIEW_2026-11-29.md. */
export const commercialNotice = 'Comunidad privada para alumnos con acceso aprobado por CAI.'
export const certifications = ['Lectura', 'Música', 'Películas', 'Retos diarios', 'Logros']
export const statistics = [
  { value: 3, suffix: '', label: 'preguntas de inglés al día' },
  { value: 3, suffix: '', label: 'rutas para compartir lo aprendido' },
  { value: 4, suffix: '', label: 'constelaciones por completar' },
  { value: 1, suffix: '', label: 'comunidad para seguir aprendiendo' },
]
export const milestones = [
  { year: '01', text: 'Solicita acceso con tus datos y tu cuenta de correo.' },
  { year: '02', text: 'Coordinación revisa tu solicitud y te informa por correo.' },
  { year: '03', text: 'Si aprueban tu acceso, crea tu contraseña de CAI.' },
  { year: '04', text: 'Entra, participa y comparte tus avances con la comunidad.' },
]
export const services = [
  { icon: 'pencil', title: 'Práctica diaria', text: 'Tres preguntas de inglés al día, con una explicación después de responder.' },
  { icon: 'book', title: 'Logros personales', text: 'Registra lo que aprendiste con una lectura, una película o una canción. Compartirlo es tu decisión.' },
  { icon: 'chat', title: 'Una comunidad cercana', text: 'Descubre publicaciones, comenta y celebra los avances de tus compañeros.' },
  { icon: 'award', title: 'Insignias y constelaciones', text: 'Sigue tu recorrido y consigue nuevas insignias mientras participas.' },
] as const
export const audiences = [
  { icon: 'pencil', title: 'Practica', range: 'Un poco cada día', text: 'Refuerza gramática, vocabulario y expresiones de la vida diaria.' },
  { icon: 'book', title: 'Descubre', range: 'Con tus propios intereses', text: 'Una lectura, una película o una canción pueden darte ideas para aprender.' },
  { icon: 'chat', title: 'Comparte', range: 'A tu manera', text: 'Prepara tus logros en privado y decide cuáles quieres compartir.' },
  { icon: 'award', title: 'Celebra', range: 'Cada avance cuenta', text: 'Acompaña a tus compañeros y construye tu colección de insignias.' },
] as const
/** Rutas disponibles en Logros; no es un catálogo comercial de cursos. */
export const programs = [
  { id: 'reading', title: 'Lecturas que dejan huella', audience: 'Libros y textos', icon: 'book', text: 'Elige una lectura en inglés y cuenta qué descubriste.', details: ['Nombre de la lectura', 'Lo que aprendiste', 'Imagen opcional'] },
  { id: 'general', title: 'Inglés en la pantalla', audience: 'Películas y series', icon: 'chat', text: 'Comparte una historia, una expresión o algo que entendiste al mirar.', details: ['Película o serie', 'Tu experiencia', 'Frases opcionales'] },
  { id: 'music', title: 'Canciones para aprender', audience: 'Música', icon: 'smile', text: 'Escucha una canción y registra una idea o expresión que aprendiste.', details: ['Canción o artista', 'Tu aprendizaje', 'Guárdalo o compártelo'] },
] as const
export const activeContactPrograms = [
  { id: 'general-info', title: 'Información general de CAI' },
  { id: 'community-access', title: 'Acceso a la comunidad' },
]
/** Identificadores antiguos conservados para interpretar consultas históricas. */
export const contactPrograms = [
  ...activeContactPrograms,
  { id: 'kids', title: 'English for Kids' },
  { id: 'general', title: 'General English A1–C1' },
  { id: 'business', title: 'Business English' },
  { id: 'certifications', title: 'Certificaciones (TOEFL / Cambridge / IELTS)' },
  { id: 'tutoring', title: 'Asesoría personalizada' },
]
export const navigation = [
  { href: '#trayectoria', label: 'Conoce CAI' },
  { href: '#alumnos', label: 'Vida en CAI' },
  { href: '#plataforma', label: 'Comunidad' },
]
export const faqs = [
  { question: '¿Cómo entro a la comunidad?', answer: 'Solicita tu acceso y completa tus datos. Coordinación revisará tu solicitud. Recibirás un correo cuando haya una respuesta.' },
  { question: '¿Puedo entrar con Google?', answer: 'Sí. Google confirma tu identidad, pero la aprobación de CAI sigue siendo necesaria. También debes crear una contraseña de CAI para tu cuenta.' },
  { question: '¿Cuándo creo mi contraseña?', answer: 'Después de la aprobación recibirás instrucciones por correo. Si entras con Google y todavía no la tienes, la plataforma te pedirá crearla antes de acceder a la comunidad.' },
  { question: '¿Qué hago si no recibo el correo?', answer: 'Revisa la carpeta de SPAM y confirma que usaste el correo correcto. Conserva tu folio de solicitud y consulta con coordinación si necesitas ayuda.' },
  { question: '¿Cómo funcionan los retos?', answer: 'Hay tres preguntas de inglés al día. Puedes responder una vez cada una y después revisar la explicación. Las nuevas actividades aparecen a medianoche, hora de Ciudad de México.' },
  { question: '¿Qué se comparte con mis compañeros?', answer: 'Tu apodo, las publicaciones aprobadas, los logros que elijas compartir y tus insignias. El Top muestra puestos y puntos de Retos. Tus respuestas, datos de inscripción y logros privados no se muestran a tus compañeros.' },
  { question: '¿Tengo que publicar todos mis logros?', answer: 'No. Puedes registrar tus aprendizajes en privado. Si decides compartirlos, coordinación revisará la publicación antes de que aparezca en la comunidad.' },
  { question: '¿Dónde consulto cursos, precios y horarios?', answer: 'Envía una consulta a coordinación desde el formulario de contacto. La oferta, los horarios y las condiciones de inscripción se confirman directamente con CAI; el formulario no reserva clases ni recibe pagos.' },
]
export const footerGroups = [
  { title: 'Conoce CAI', links: [{ label: 'Cómo participar', href: '#trayectoria' }, { label: 'Aprender en comunidad', href: '#servicios' }, { label: 'Contacto', href: '#contacto' }] },
  { title: 'Ideas para practicar', links: programs.map(({ title }) => ({ label: title, href: '#programas' })) },
  { title: 'Alumnos', links: [{ label: 'Vida en CAI', href: '#alumnos' }, { label: 'Entrar a la comunidad', href: '/community' }, { label: 'Solicitar acceso', href: '/registro' }] },
  { title: 'Ayuda', links: [{ label: 'Preguntas frecuentes', href: '#faq' }, { label: 'Hablar con coordinación', href: '#contacto' }] },
]
