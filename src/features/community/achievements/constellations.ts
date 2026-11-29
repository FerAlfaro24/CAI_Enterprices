/** Agrupa el catálogo existente; no concede insignias ni canjea beneficios. */
export const constellations = [
  { id: 'first-light', title: 'Primeras luces', rank: 'Chispa', badges: ['first-answer', 'three-consecutive', 'five-days'] },
  { id: 'discovery', title: 'Descubrimiento', rank: 'Explorador', badges: ['book-buddy', 'movie-explorer', 'music-catcher', 'practice-7', 'stories-5'] },
  { id: 'horizons', title: 'Nuevos horizontes', rank: 'Inspirador', badges: ['book-silver', 'screen-silver', 'music-silver', 'practice-30', 'stories-20'] },
  { id: 'great-orbit', title: 'Gran órbita', rank: 'Referente', badges: ['book-gold', 'screen-gold', 'music-gold', 'practice-90', 'stories-50'] },
] as const

export function constellationProgress(grants: readonly { status: string; badge: { id: string } }[]) {
  const earned = new Set(grants.filter(grant => grant.status === 'active').map(grant => grant.badge.id))
  const firstIncomplete = constellations.findIndex(group => group.badges.some(id => !earned.has(id)))
  const complete = firstIncomplete === -1
  const completed = complete ? constellations.length : firstIncomplete
  const current = constellations[complete ? constellations.length - 1 : firstIncomplete]!
  return {
    earned, current, complete, completed,
    rank: completed ? constellations[completed - 1]!.rank : 'Aprendiz',
    earnedCount: current.badges.filter(id => earned.has(id)).length,
  }
}
