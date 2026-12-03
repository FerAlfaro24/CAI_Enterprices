import { test } from 'node:test'
import assert from 'node:assert/strict'
import { badgeDefinitions } from '../shared/badges.ts'
import { constellations, constellationProgress } from '../src/features/community/achievements/constellations.ts'

const grant = (id: string, status = 'active') => ({ status, badge: { id } })

test('las constelaciones cubren cada insignia automática una sola vez', () => {
  const ids = constellations.flatMap(group => [...group.badges])
  assert.equal(ids.length, new Set(ids).size)
  assert.deepEqual([...ids].sort(), badgeDefinitions.filter(badge => badge.mode === 'automatic').map(badge => badge.id).sort())
})
test('el inicio muestra solo la primera constelación y rango Destello', () => {
  const progress = constellationProgress([])
  assert.equal(progress.current.id, 'first-light')
  assert.equal(progress.rank, 'Destello')
  assert.equal(progress.earnedCount, 0)
})
test('completar un grupo eleva rango y revela solo el siguiente; cuenta insignias previas', () => {
  const progress = constellationProgress([...constellations[0].badges, 'book-buddy'].map(id => grant(id)))
  assert.equal(progress.rank, 'Estrella')
  assert.equal(progress.current.id, 'discovery')
  assert.equal(progress.earnedCount, 1)
})
test('grupos posteriores no permiten saltar requisitos previos ni cuentan insignias retiradas', () => {
  const progress = constellationProgress([...constellations[0].badges.map(id => grant(id)), ...constellations[1].badges.map(id => grant(id)), grant('first-answer', 'revoked')].filter(item => !(item.badge.id === 'first-answer' && item.status === 'active')))
  assert.equal(progress.rank, 'Destello')
  assert.equal(progress.current.id, 'first-light')
  assert.equal(progress.earnedCount, 2)
})
test('completar el recorrido funciona sin las tres distinciones institucionales', () => {
  const progress = constellationProgress(constellations.flatMap(group => group.badges.map(id => grant(id))))
  assert.equal(progress.rank, 'Universo')
  assert.equal(progress.complete, true)
  assert.equal(progress.earnedCount, 5)
})
