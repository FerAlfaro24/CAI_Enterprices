export const learningActivities = {
  reading: { symbol: '↗', title: 'Entre páginas', label: 'Lectura', action: 'Registrar lectura', hint: 'Un libro, un cuento o incluso una sola página en inglés.', name: 'Nombre del libro o lectura', work: 'The Little Prince', creator: 'Autor o autora', prompt: '¿Qué descubriste entre estas páginas?', example: 'Leí una página y entendí cómo describir a un personaje con “kind”.' },
  screen: { symbol: '▶', title: 'Historias en pantalla', label: 'Cine y series', action: 'Registrar película o serie', hint: 'Una película, un episodio o esa escena que quieres volver a ver.', name: 'Nombre de la película o serie', work: 'Friends', creator: '', prompt: '¿Qué te llevas de esta escena?', example: 'Repetí una escena para practicar cómo pedir ayuda: give me a hand.' },
  music: { symbol: '♫', title: 'A todo volumen', label: 'Música', action: 'Registrar música', hint: 'Tu canción favorita también puede enseñarte algo nuevo.', name: 'Nombre de la canción o álbum', work: 'Here Comes the Sun', creator: 'Artista o grupo', prompt: '¿Qué aprendiste escuchando?', example: 'Reconocí una frase nueva y repetí su pronunciación escuchando la canción.' },
} as const

