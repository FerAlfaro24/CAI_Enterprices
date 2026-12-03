/** Google y buzón sustituidos solo en onboarding-browser-server. */
export async function checkGoogleRequiredPassword(browser, { baseURL, email, password }) {
  if (!/^http:\/\/localhost:\d+$/.test(baseURL) || !email.endsWith('@example.test')) throw Error('Solo fixture local ficticia.')
  const admin = await browser.newContext(), contexts = [admin], results = [], errors = []
  const check = (ok, label) => { if (!ok) throw Error(label); results.push(label) }
  const api = async (c, path, data, key) => {
    const r = await c.request.fetch(baseURL + '/api/local' + path, { method: data ? 'POST' : 'GET', data,
      headers: { Origin: baseURL, ...(key ? { 'Idempotency-Key': key } : {}) } })
    if (!r.ok()) throw Error(path + ' HTTP ' + r.status())
    return r.json()
  }
  try {
    await api(admin, '/auth/login', { email, password })
    for (const method of ['first-entry', 'email']) {
      const student = await browser.newContext({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
      contexts.push(student)
      await student.route('https://accounts.google.com/gsi/client', route => route.fulfill({ contentType: 'application/javascript', body: 'window.google={accounts:{id:{initialize(){},renderButton(){}}}}' }))
      const p = await student.newPage(), address = method + '-' + Date.now() + '@example.test'
      p.setDefaultTimeout(15000)
      p.on('pageerror', e => errors.push(e.message)); p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      const signIn = async () => {
        const challenge = await api(student, '/google/challenge', {})
        return api(student, '/google/signin', { credential: 'fixture:' + JSON.stringify({ subject: address, email: address, nonce: challenge.nonce }) })
      }
      await signIn()
      const receipt = await api(student, '/google/profile', { className: 'Inglés', firstName: 'Google', lastName: 'Prueba', birthDate: '2000-01-01', email: address, displayName: 'Google P.', avatarColor: '#1f56d6', visibility: 'privado', message: '', acceptRules: true, acceptPrivacy: true }, crypto.randomUUID())
      check((await api(student, '/google/session')).status === 'pending', 'Antes de aprobar sigue pendiente: ' + method)
      await api(admin, '/requests/' + receipt.id + '/approve', { revision: 1 })
      let mail
      for (let n = 0; n < 50; n++) {
        mail = (await api(admin, '/__qa/mailbox')).mailbox.find(m => m.to === address && m.kind === 'google-approved')
        if (mail) break
        await p.waitForTimeout(50)
      }
      check(mail?.path === '/login' && /^\/activar#token=[a-f0-9]{64}$/.test(mail.passwordPath), 'Correo incluye enlace privado para crear contraseña: ' + method)
      check((await api(student, '/google/session')).status === 'password-required', 'Aprobación exige crear contraseña: ' + method)
      check((await student.request.get(baseURL + '/api/local/student/me')).status() === 401, 'API bloquea comunidad sin contraseña: ' + method)
      check((await student.request.post(baseURL + '/api/local/google/continue', { headers: { Origin: baseURL }, data: {} })).status() === 403, 'Continuar Google no salta el requisito: ' + method)
      await p.goto(baseURL + '/solicitud-google')
      await p.getByRole('heading', { name: 'Crea tu contraseña de CAI', exact: true }).waitFor()
      for (const width of [1440, 375, 320]) {
        await p.setViewportSize({ width, height: 1000 })
        check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Formulario ajustado ' + method + ' ' + width)
      }
      if (method === 'email') await p.goto(baseURL + mail.passwordPath)
      await p.getByLabel('Nueva contraseña', { exact: true }).fill('abcdefgh')
      await p.getByLabel('Confirma tu contraseña', { exact: true }).fill('ijklmnop')
      await p.getByRole('button', { name: method === 'email' ? 'Activar mi cuenta' : 'Crear contraseña y entrar', exact: true }).click()
      await p.getByRole('alert').filter({ hasText: 'Las contraseñas no coinciden.' }).waitFor()
      check((await student.request.get(baseURL + '/api/local/student/me')).status() === 401, 'Confirmación distinta no concede acceso: ' + method)
      await p.getByLabel('Confirma tu contraseña', { exact: true }).fill('abcdefgh')
      await p.getByRole('button', { name: method === 'email' ? 'Activar mi cuenta' : 'Crear contraseña y entrar', exact: true }).click()
      if (method === 'email') {
        await p.getByRole('heading', { name: 'Tu acceso está listo', exact: true }).waitFor()
        await p.getByRole('link', { name: 'Entrar a mi espacio', exact: true }).click()
        await p.getByLabel('Correo electrónico', { exact: true }).fill(address)
        await p.getByLabel('Contraseña', { exact: true }).fill('abcdefgh')
        await p.getByRole('button', { name: 'Entrar a mi espacio', exact: true }).click()
      }
      await p.getByRole('heading', { name: 'Tu comunidad, al día.', exact: true }).waitFor()
      const first = (await api(student, '/student/me')).user
      check(first.id === receipt.id, 'Crear contraseña habilita la cuenta aprobada: ' + method)
      const local = await api(student, '/student/login', { email: address, password: 'abcdefgh' })
      check(local.user.id === first.id && local.user.publicId === first.publicId, 'Correo y contraseña abren el mismo perfil: ' + method)
      await signIn(); await p.reload()
      await p.getByRole('heading', { name: 'Tu comunidad, al día.', exact: true }).waitFor()
      check((await api(student, '/student/me')).user.id === first.id, 'Google sigue funcionando tras cumplir el requisito: ' + method)
      const replay = await student.request.post(baseURL + '/api/local/activation', { headers: { Origin: baseURL }, data: { token: mail.passwordPath.split('token=')[1], password: 'ijklmnop', confirm: 'ijklmnop' } })
      check(replay.status() === 400, 'No puede reutilizar el enlace para cambiar contraseña: ' + method)
    }
    check(errors.length === 0, 'Sin errores de consola o ejecución: ' + errors.join('; '))
    return { count: results.length, results, errors }
  } finally { await Promise.allSettled(contexts.map(c => c.close())) }
}
