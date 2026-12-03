/** Personas y relatos inventados. Ninguno representa a un alumno de CAI. */
export const exampleDataset = 'cai-community-example-2026-11-29-v1'
export const exampleOrigin = 'https://cai-piloto-production.up.railway.app'
export const exampleScenes: Record<string,string> = {
  pigs:'Ilustración de los tres cerditos junto a sus casas de paja, madera y ladrillo.',
  alice:'Ilustración de Alicia con el conejo y un reloj en un jardín fantástico.',
  music:'Guitarra, audífonos y un cuaderno sobre una mesa soleada.',
  cinema:'Ilustración de un oso con sombrero rojo y maleta en una estación de Londres.',
  journal:'Un diario de viaje, una cámara y un pequeño globo terráqueo.',
  practice:'Un rincón de estudio con libros, un cuaderno, audífonos y una planta.',
}
export const examplePeople = [
  { firstName: 'Sofía', lastName: 'Hernández Ruiz', days: 45, image: 1, accuracy: 8, route: 'reading', color: '#8B624A' },
  { firstName: 'Diego', lastName: 'Martínez López', days: 35, image: 2, accuracy: 7, route: 'music', color: '#A55E41' },
  { firstName: 'Valeria', lastName: 'Castillo Moreno', days: 27, image: 3, accuracy: 9, route: 'screen', color: '#80657A' },
  { firstName: 'Mateo', lastName: 'Ramírez Torres', days: 21, image: 4, accuracy: 6, route: 'reading', color: '#68774F' },
  { firstName: 'Camila', lastName: 'Ortega Sánchez', days: 17, image: 5, accuracy: 8, route: 'music', color: '#A97530' },
  { firstName: 'Andrés', lastName: 'Navarro Cruz', days: 12, image: 6, accuracy: 7, route: 'screen', color: '#77634F' },
  { firstName: 'Renata', lastName: 'Flores Medina', days: 9, image: 7, accuracy: 9, route: 'reading', color: '#AE6654' },
  { firstName: 'Luis', lastName: 'Mendoza Reyes', days: 6, image: 8, accuracy: 6, route: 'music', color: '#745C78' },
  { firstName: 'Mariana', lastName: 'Vega Paredes', days: 3, image: 9, accuracy: 8, route: 'screen', color: '#6D7C54' },
  { firstName: 'Daniel', lastName: 'Rojas Aguilar', days: 1, image: 10, accuracy: 7, route: 'reading', color: '#9F603F' },
] as const

export const exampleWorks = {
  reading: [
    { title: 'The Three Little Pigs', image: 'pigs', practice: 'Leí Los tres cerditos en inglés y conté la historia en voz alta. Al principio confundía straw con sticks; dibujar las tres casas me ayudó a recordar la diferencia.', expression: 'straw · sticks · bricks', example: 'The brick house is strong.' },
    { title: 'Alice in Wonderland', image: 'alice', practice: 'Terminé una lectura adaptada de Alicia. Seguí el diálogo del conejo sin traducir cada palabra y escribí un pequeño resumen. ¡Entender la idea completa se siente muy distinto!', expression: 'rabbit · curious · late', example: 'The rabbit is late.' },
    { title: 'The Secret Garden', image: 'practice', practice: 'Leí un capítulo de una versión adaptada de El jardín secreto. Subrayé palabras sobre plantas y describí cómo imagino el jardín usando cinco frases sencillas.', expression: 'garden · grow · outside', example: 'There are flowers in the garden.' },
    { title: 'A little travel diary', image: 'journal', practice: 'Leí un diario de viaje corto y escribí mi propia entrada. Practiqué el pasado contando una visita al centro, con frases cortas y sin preocuparme por hacerlo perfecto.', expression: 'visited · walked · enjoyed', example: 'Yesterday I visited a new place.' },
    { title: 'The Happy Prince', image: 'alice', practice: 'Leí una adaptación de El príncipe feliz. Me concentré en entender las emociones de los personajes y después expliqué el final con mis propias palabras.', expression: 'kind · share · help', example: 'A kind person helps others.' },
  ],
  music: [
    { title: 'Count on Me — Bruno Mars', image: 'music', practice: 'Escuché la canción primero sin apoyo y después con la letra. Ahora reconozco mejor cómo se unen las palabras al cantar. Me quedo con la idea de describir a un buen amigo.', expression: 'friendship · support', example: 'My friends support me when I need help.' },
    { title: 'Here Comes the Sun — The Beatles', image: 'music', practice: 'Volví a escuchar esta canción mientras caminaba. Identifiqué palabras relacionadas con el clima y practiqué pronunciarlas sin copiar el acento del cantante.', expression: 'sun · winter · smile', example: 'The sun makes this morning brighter.' },
    { title: 'Yellow — Coldplay', image: 'music', practice: 'Hice una escucha tranquila y anoté palabras que ya conocía pero me costaba reconocer cantadas. Repetir el ejercicio me ayudó más que traducir toda la canción de una vez.', expression: 'stars · bright · look', example: 'The stars look bright tonight.' },
  ],
  screen: [
    { title: 'Paddington', image: 'cinema', practice: 'Vi una parte de la película con audio y subtítulos en inglés. Practiqué cómo pedir ayuda con educación y anoté palabras que escuché varias veces en la estación.', expression: 'please · excuse me · station', example: 'Excuse me, where is the station?' },
    { title: 'Un episodio de Friends', image: 'practice', practice: 'Elegí una escena corta y la repetí dos veces. En la segunda entendí mejor las preguntas rápidas de una conversación cotidiana. No capté todo, pero sí pude contar qué pasó.', expression: 'conversation · plans', example: 'What are your plans for tomorrow?' },
    { title: 'Inside Out', image: 'cinema', practice: 'Vi unas escenas con subtítulos en inglés y practiqué describir emociones. Me sirvió relacionar cada palabra con una situación de mi día en vez de memorizar una lista.', expression: 'happy · worried · excited', example: 'I feel excited about learning something new.' },
  ],
} as const

export const exampleAlbums = [
  { title: 'Entre páginas y descubrimientos', description: 'Lecturas que inspiran nuestras prácticas: cuentos, personajes y nuevas palabras. Álbum de ejemplo con ilustraciones generadas.', category: 'achievements', images: ['pigs', 'alice'] },
  { title: 'Nuestra pausa de música y cine', description: 'Canciones y películas para seguir aprendiendo fuera del salón. Álbum de ejemplo; las imágenes son ilustrativas.', category: 'activities', images: ['music', 'cinema'] },
  { title: 'Pequeños rituales para aprender', description: 'Un cuaderno, un viaje imaginado y un ratito para practicar. Álbum de ejemplo con escenas generadas, no fotografías de instalaciones de CAI.', category: 'backstage', images: ['journal', 'practice'] },
] as const

export const exampleReplies = [
  '¡Me animaste a intentarlo! Voy a empezar con una versión cortita.',
  'A mí también me ayuda repetir una escena y después contarla con mis palabras.',
  'Qué buena idea hacer una lista pequeña en lugar de traducir todo. 🙌',
  'Se nota el avance. Yo todavía me trabo, pero cada día entiendo un poquito más.',
  '¡Lo guardo para mi próxima práctica! Me gustó mucho cómo lo explicaste.',
  'Hoy probé algo parecido y pude reconocer palabras que antes se me escapaban. ✨',
  'Me encanta aprender con cosas que sí disfruto. Gracias por la recomendación.',
  '¡Bien ahí! Dar ese primer paso es lo que más cuesta. 🎉',
] as const
