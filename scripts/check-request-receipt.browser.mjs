/** Solo onboarding-browser-server con buzón capturado y Google ficticio. */
export async function checkRequestReceipt(browser, { baseURL, email, password, filesDir }) {
  if (!/^http:\/\/localhost:\d+$/.test(baseURL) || !email.endsWith('@example.test')) throw Error('Solo fixture local ficticia.')
  const contexts = [], results = [], errors = []
  const check = (ok, name) => { if (!ok) throw Error(name); results.push(name) }
  const context = async () => {
    const c = await browser.newContext({ locale: 'es-MX', viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' })
    contexts.push(c)
    await c.route('https://accounts.google.com/gsi/client', route => route.fulfill({ contentType: 'application/javascript', body: 'window.google={accounts:{id:{initialize(){},renderButton(){}}}}' }))
    return c
  }
  const api = async (c, path, data, key) => {
    const r = await c.request.fetch(baseURL + '/api/local' + path, { method: data ? 'POST' : 'GET', data,
      headers: { Origin: baseURL, ...(key ? { 'Idempotency-Key': key } : {}) } })
    if (!r.ok()) throw Error(path + ' HTTP ' + r.status())
    return r.json()
  }
  const admin = await context()
  try {
    await api(admin, '/auth/login', { email, password })
    for (const mode of ['normal', 'google', 'failed-google']) {
      const c = await context(), p = await c.newPage(), address = mode + '-' + Date.now() + '@example.test'
      p.setDefaultTimeout(15000)
      p.on('pageerror', e => errors.push(e.message))
      p.on('console', m => { if (m.type() === 'error') errors.push(m.text()) })
      if (mode !== 'normal') {
        const challenge = await api(c, '/google/challenge', {})
        await api(c, '/google/signin', { credential: 'fixture:' + JSON.stringify({ subject: address, email: address, nonce: challenge.nonce }) })
      }
      await p.goto(baseURL + (mode === 'normal' ? '/registro' : '/solicitud-google'))
      await p.getByRole('heading', { name: 'Datos del alumno', exact: true }).waitFor()
      const form = p.getByRole('form')
      await form.locator('[name=firstName]').fill('Prueba')
      await form.locator('[name=lastName]').fill('Acuse')
      await form.locator('[name=birthDate]').fill('2000-01-01')
      await form.locator('[name=program]').selectOption({ label: 'Inglés' })
      if (mode === 'normal') await form.locator('[name=email]').fill(address)
      await form.getByRole('button', { name: 'Continuar', exact: true }).click()
      await form.getByRole('button', { name: 'Continuar', exact: true }).click()
      await form.locator('[name=acceptRules]').check()
      await form.locator('[name=acceptPrivacy]').check()
      if (mode === 'failed-google') await api(admin, '/__qa/fail-next', {})
      const pending = p.waitForResponse(r => r.request().method() === 'POST' && r.url().endsWith(mode === 'normal' ? '/requests' : '/google/profile'))
      await form.getByRole('button', { name: 'Enviar solicitud', exact: true }).click()
      const response = await pending, receipt = await response.json()
      check(response.status() === 201, 'La solicitud se guarda en ' + mode)
      if (mode === 'normal') {
        await p.getByRole('heading', { name: '¡Solicitud enviada!', exact: true }).waitFor()
        await p.getByRole('status').filter({ hasText: 'Recibimos tu solicitud en CAI' }).waitFor()
        const request = response.request()
        await api(c, '/requests', request.postDataJSON(), request.headers()['idempotency-key'])
      } else {
        await p.getByRole('heading', { name: 'Tu solicitud está en revisión', exact: true }).waitFor()
        await p.getByRole('button', { name: 'Consultar estado', exact: true }).click()
        await p.getByRole('status').filter({ hasText: mode === 'google' ? 'Recibimos tu solicitud en CAI' : 'no pudimos enviar el correo' }).waitFor()
        check(await p.getByRole('button', { name: 'Entrar a mi espacio', exact: true }).count() === 0, 'El acuse no activa el acceso en ' + mode)
      }
      if (mode !== 'failed-google') {
        let sent = []
        for (let n = 0; n < 50; n++) {
          sent = (await api(admin, '/__qa/mailbox')).mailbox.filter(m => m.to === address && m.kind === 'request-received')
          if (sent.length) break
          await p.waitForTimeout(50)
        }
        check(sent.length === 1 && sent[0].requestId === receipt.id, 'Un único acuse con el folio correcto en ' + mode)
      } else {
        check((await api(admin, '/__qa/mailbox')).mailbox.every(m => m.to !== address), 'El fallo no se anuncia como correo enviado')
      }
      for (const width of [1440, 375, 320]) {
        await p.setViewportSize({ width, height: 1000 })
        check(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), 'Mensaje ajustado ' + mode + ' ' + width)
      }
      if (filesDir) await p.screenshot({ path: filesDir + '/receipt-' + mode + '.png' })
    }
    check(errors.length === 0, 'Sin errores de consola o ejecución: ' + errors.join('; '))
    return { count: results.length, results, errors }
  } finally { await Promise.allSettled(contexts.map(c => c.close())) }
}
