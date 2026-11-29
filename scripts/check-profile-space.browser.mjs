/** Verificador de navegación real, con dos alumnos ficticios ya preparados. */
export async function checkProfileSpace(page, { baseURL, targetAlias, expectedRank, confirmIsolatedFixture }) {
  if (!confirmIsolatedFixture || !['localhost', '127.0.0.1'].includes(new URL(baseURL).hostname)) throw Error('Solo una fixture local independiente confirmada.')
  const user = (await (await page.request.get(baseURL + '/api/local/student/me')).json()).user
  if (!user?.name?.endsWith('Demostración')) throw Error('La sesión debe pertenecer a la fixture ficticia.')
  const result = [], check = (condition, label) => { if (!condition) throw Error(label); result.push(label) }
  const nav = page.getByRole('navigation', { name: 'Secciones de comunidad' })
  await nav.getByRole('button', { name: 'Inicio', exact: true }).click()
  await page.getByRole('button', { name: 'Ver perfil de ' + targetAlias, exact: true }).first().click()
  await page.getByRole('heading', { name: targetAlias, level: 1, exact: true }).waitFor()
  check(true, 'El clic del autor abre su espacio conectado')
  await page.getByText('✦ Rango ' + expectedRank, { exact: true }).waitFor()
  check(true, 'El compañero ve el rango calculado con las insignias activas')
  check(await page.getByRole('img', { name: 'Portada del espacio', exact: true }).evaluate(image => image.complete && image.naturalWidth > 0), 'La portada privada carga para el compañero aprobado')
  check(await page.getByText('Mis publicaciones y envíos', { exact: true }).count() === 0, 'El espacio ajeno no contiene envíos privados')
  check(await page.getByRole('region', { name: 'Mis pequeños grandes pasos', exact: true }).count() === 0, 'El espacio ajeno no contiene estadísticas privadas')
  await nav.getByRole('button', { name: 'Mi espacio', exact: true }).click()
  await page.getByRole('heading', { name: 'Mi espacio', level: 1, exact: true }).waitFor()
  check(true, 'Mi espacio vuelve al propietario después de visitar a un compañero')
  return result
}
