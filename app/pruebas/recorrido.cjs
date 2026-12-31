// Prueba de punta a punta. Uso: npx vite build --mode prueba && node pruebas/recorrido.cjs [carpeta de capturas]
const { chromium } = require('playwright')
const http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert')
const raiz = path.join(__dirname, '../dist-prueba'), fotos = process.argv[2]
const TIPO = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' }
const srv = http.createServer((q, r) => { const f = path.join(raiz, q.url.split('?')[0] === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': TIPO[f.split('.').pop()] || '' }); r.end(d) }) })
;(async () => {
  await new Promise(r => srv.listen(0, r)); const url = `http://localhost:${srv.address().port}/`
  const b = await chromium.launch(); const errores = []
  const nuevo = async (o = {}) => { const x = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, timezoneId: 'America/Bogota', locale: 'es-CO', ...o }); const p = await x.newPage(); p.enviados = []; await p.route('https://formulario.invalid/**', r => { if (p.sinRed) return r.abort(); p.enviados.push(r.request().postData()); r.fulfill({ status: 200, body: '' }) }); p.on('pageerror', e => errores.push(e.message)); p.on('console', m => m.type() === 'error' && errores.push(m.text())); p.on('response', r => r.status() >= 400 && errores.push(r.url())); return [x, p] }
  const foto = async (p, n, entera) => { if (fotos) { await p.waitForTimeout(350); await p.screenshot({ path: `${fotos}/${n}.png`, fullPage: !!entera }) } }
  const [x, p] = await nuevo()
  await p.clock.install({ time: new Date('2027-01-05T23:30:00-05:00') })
  await p.goto(url)
  // Bienvenida
  await foto(p, '01-bienvenida'); await p.clock.runFor(1500)
  await p.getByRole('button', { name: 'Conoce a Sandra Isabel' }).click(); await p.getByText('Creo en las segundas oportunidades').waitFor(); await foto(p, '01-conocer', true); await p.getByRole('button', { name: 'Volver' }).click(); await p.getByRole('button', { name: 'Entrar' }).click(); await p.getByLabel('Tu nombre').fill('Ana'); await p.getByRole('button', { name: 'Seguir' }).click()
  await foto(p, '02-correo')
  await p.getByRole('button', { name: 'Inscribirme' }).click(); await p.getByText('Revisa tu correo').waitFor(); await p.getByLabel('Tu correo').fill('ana@correo.co'); await p.getByRole('button', { name: 'Inscribirme' }).click(); await p.getByText('Marca la casilla').waitFor()
  await p.getByRole('checkbox').check(); p.sinRed = true; await p.getByRole('button', { name: 'Inscribirme' }).click(); await p.getByText('No pude recibir tu correo').waitFor(); p.sinRed = false; errores.length = 0
  await p.getByRole('button', { name: 'Inscribirme' }).click(); await p.getByLabel('La hora de tu encuentro').waitFor(); assert.deepEqual(p.enviados, ['form-name=inscripcion&entry.1=Ana&entry.2=ana%40correo.co'])
  await p.getByLabel('La hora de tu encuentro').fill('06:15'); await foto(p, '02-hora'); await p.getByRole('button', { name: 'Empezar mi primer día' }).click()
  // Inicio y encuentro
  await p.getByText('Buenas noches, Ana').waitFor(); await foto(p, '03-inicio', true)
  await p.getByRole('button', { name: 'Comenzar mi encuentro' }).click(); await p.clock.runFor(1300)
  await p.getByRole('button', { name: 'Guardar el versículo' }).click(); await foto(p, '04-palabra', true)
  const pasos = []
  for (let i = 0; i < 8; i++) {
    await p.getByRole('button', { name: 'Seguir' }).click(); await p.clock.runFor(700); pasos.push(await p.locator('h1').innerText())
    if (i === 3) { await p.locator('#respuesta').fill('Hoy me detengo.'); await p.clock.runFor(400); await p.reload(); await p.locator('#respuesta').waitFor(); assert.equal(await p.locator('#respuesta').inputValue(), 'Hoy me detengo.') }
    if ([0, 3, 6, 7].includes(i)) await foto(p, `05-paso-${i + 1}`)
  }
  assert.deepEqual(pasos, ['Reflexión', 'Mensaje para tu vida', 'Enseñanza', 'Pregunta', 'Ejercicio', 'Oración', 'Afirmación', 'Reto del día'])
  await p.getByRole('button', { name: 'Completar mi día' }).click(); await p.getByText('Día 1 vivido').waitFor(); await foto(p, '06-fin')
  await p.getByRole('link', { name: 'Volver a inicio' }).click(); await p.getByText('Mañana te espera').waitFor(); await foto(p, '07-inicio-hecho', true)
  // Pasa la medianoche local con la app abierta
  await p.clock.runFor(40 * 60_000); await p.getByRole('button', { name: 'Comenzar mi encuentro' }).waitFor(); assert.match(await p.locator('.orden').innerText(), /Día 2/)
  // Futuro no se completa
  await p.evaluate(() => { location.hash = 'encuentro-40' }); for (let i = 0; i < 8; i++) await p.getByRole('button', { name: 'Seguir' }).click(); await p.getByText('más adelante en tu recorrido').waitFor(); assert.equal(await p.getByRole('button', { name: 'Completar' }).count(), 0)
  // Diario, oraciones, favoritos
  await p.evaluate(() => { location.hash = 'diario' }); await p.getByText('Hoy me detengo.').waitFor()
  await p.getByRole('button', { name: 'Gratitud' }).click(); await p.locator('#borrador-diario').fill('El café <b>caliente</b>'); await p.getByRole('button', { name: 'Guardar', exact: true }).click(); await p.getByText('El café <b>caliente</b>').waitFor(); await foto(p, '08-diario', true)
  await p.getByRole('link', { name: 'Mis oraciones' }).click(); await p.locator('#borrador-oracion').fill('Trabajo para mi hermano'); await p.getByRole('button', { name: 'Guardar', exact: true }).click(); await p.getByRole('button', { name: 'Dios respondió' }).click(); await p.getByText('Respondida: hoy').waitFor(); await foto(p, '09-oraciones')
  await p.evaluate(() => { location.hash = 'favoritos' }); await p.locator('.escrito').first().waitFor(); assert.equal(await p.locator('.escritos li').count(), 1)
  // Copia dañada y copia buena en otro dispositivo
  await p.evaluate(() => { location.hash = 'ajustes' }); await p.getByText('Recuperar una copia').click(); await p.locator('#pegar').fill('{"mal'); await p.getByRole('button', { name: 'Recuperar mis datos' }).click(); await p.getByText('Tus datos siguen como estaban').waitFor(); await foto(p, '10-ajustes', true)
  await p.clock.runFor(500); const guardado = await p.evaluate(() => localStorage.getItem('dias-con-dios')); assert.equal(JSON.parse(guardado).completados[1], '2027-01-05')
  const [x2, q] = await nuevo(); await q.goto(url + '#ajustes'); await q.getByRole('button', { name: 'Entrar' }).click(); await q.getByRole('button', { name: 'Seguir sin nombre' }).click(); await q.getByRole('button', { name: 'Seguir sin correo' }).click(); await q.getByRole('button', { name: 'Empezar mi primer día' }).click()
  await q.getByText('Recuperar una copia').click(); await q.locator('#pegar').fill(JSON.stringify({ app: '365-dias-con-dios', estado: JSON.parse(guardado) })); await q.getByRole('button', { name: 'Recuperar mis datos' }).click(); await q.getByText('Recuperaste 1 días').waitFor().catch(() => q.getByText('Recuperaste').waitFor()); assert.equal(await q.locator('#nombre').inputValue(), 'Ana'); await x2.close()
  await x.close()
  // Datos dañados: abre igual
  const [x3, r] = await nuevo(); await r.addInitScript(() => localStorage.setItem('dias-con-dios', '{roto')); await r.goto(url); await r.getByRole('button', { name: 'Entrar' }).waitFor(); await x3.close()
  // El enlace que ya se compartió con #instalar abre la bienvenida normal
  const [x5, vi] = await nuevo(); await vi.goto(url + '#instalar'); await vi.getByRole('button', { name: 'Entrar' }).waitFor(); assert.equal(await vi.getByText('Ponla en tu teléfono').count(), 0); await x5.close()
  // Ya venía caminando en otro navegador
  const [x7, ya] = await nuevo(); await ya.goto(url); await ya.getByRole('button', { name: 'Ya venía caminando' }).click(); await foto(ya, '11-ya-venia', true)
  await ya.getByLabel('El día que te toca hoy').fill('400'); await ya.getByRole('button', { name: 'Seguir' }).click(); await ya.getByText('del 1 al 365').waitFor()
  await ya.getByLabel('El día que te toca hoy').fill('9'); await ya.getByRole('button', { name: 'Seguir' }).click(); await ya.getByLabel('Tu nombre').fill('Clara'); await ya.getByRole('button', { name: 'Seguir' }).click()
  await ya.getByRole('button', { name: 'Seguir con el día 9' }).click(); await ya.getByRole('button', { name: 'Comenzar mi encuentro' }).waitFor(); assert.match(await ya.locator('.orden').innerText(), /Día 9/); await ya.reload(); await ya.getByText('Día 9 de 365').waitFor(); await x7.close()
  // Un día a medias avisa en Inicio; sin empezar, no
  for (const [paso, hay] of [[null, 0], [{ dia: 1, paso: 4 }, 1]]) {
    const [x8, me] = await nuevo(); await me.addInitScript(e => localStorage.setItem('dias-con-dios', e), JSON.stringify({ version: 1, bienvenida: true, completados: {}, paso })); await me.goto(url)
    await me.locator('.orden').waitFor(); assert.equal(await me.getByText('Tu día 1 quedó a medias').count(), hay); if (hay) { await foto(me, '10-a-medias', true); await me.getByRole('button', { name: 'Seguir con el día 2' }).click(); await me.getByRole('button', { name: 'Comenzar mi encuentro' }).waitFor(); assert.match(await me.locator('.orden').innerText(), /Día 2/) }; await x8.close()
  }
  // Séptimo día sin correo: se ofrece una vez, y el octavo ya no
  const [x4, d7] = await nuevo(); await d7.addInitScript(() => localStorage.getItem('dias-con-dios') || localStorage.setItem('dias-con-dios', JSON.stringify({ version: 1, bienvenida: true, completados: Object.fromEntries([1, 2, 3, 4, 5, 6].map(n => [n, '2026-06-0' + n])) })))
  await d7.clock.install({ time: new Date('2027-01-05T08:00:00-05:00') })
  for (const [n, veces] of [[7, 1], [8, 0]]) {
    await d7.goto(url + '#encuentro-' + n); await d7.reload(); for (let i = 0; i < 8; i++) await d7.getByRole('button', { name: 'Seguir' }).click()
    await d7.getByRole('button', { name: 'Completar mi día' }).click(); await d7.getByText(`Día ${n} vivido`).waitFor(); assert.equal(await d7.getByText('¿Te escribo de vez en cuando?').count(), veces); if (veces) await foto(d7, '11-dia-7', true)
    await d7.clock.runFor(1000); await d7.clock.setSystemTime(new Date('2027-01-06T08:00:00-05:00'))
  }
  await x4.close()
  // Capturas y desbordes con 150 días vividos
  const est = { version: 1, bienvenida: true, nombre: 'Ana', recordatorio: { activo: false, hora: '06:30' }, letraGrande: false, completados: {}, paso: null, respuestas: {}, diario: [], oraciones: [], favoritos: [{ dia: 3, tipo: 'reflexion', fecha: '2026-06-01' }], mesa: [{ fecha: '2026-06-01', valores: { espiritualidad: 2, mentalidad: 2, belleza: 1, abundancia: 3 } }, { fecha: '2026-11-01', valores: { espiritualidad: 4, mentalidad: 3, belleza: 3, abundancia: 4 } }] }
  for (let i = 0; i < 150; i++) est.completados[i + 1] = new Date(Date.UTC(2026, 6, 1 + i, 12)).toISOString().slice(0, 10)
  const rutas = ['inicio', 'lectura', 'recorrido', 'dimensiones', 'pilar-belleza', 'dia-151', 'dia-365', 'encuentro-151', 'diario', 'oraciones', 'espacio', 'favoritos', 'progreso', 'ajustes', 'creditos', 'creadora']
  await Promise.all([['tel', 390, 844, false], ['chico', 320, 640, true], ['tableta', 1024, 768, false], ['tableta-v', 820, 1180, false]].map(async ([n, width, height, letraGrande]) => {
    const [y, s] = await nuevo({ viewport: { width, height } }); await s.addInitScript(e => localStorage.setItem('dias-con-dios', e), JSON.stringify({ ...est, letraGrande }))
    for (const a of rutas) {
      await s.goto(url + '#' + a); await s.reload(); await s.locator('main h1').first().waitFor()
      const ancho = await s.evaluate(() => { const w = document.documentElement.clientWidth; return document.documentElement.scrollWidth > w ? 'página' : [...document.querySelectorAll('main *, .menu *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > w + 1 && !e.closest('.ventana,svg') }).map(e => e.className + e.tagName).slice(0, 3).join() })
      assert.equal(ancho, '', `${n} ${a} se desborda: ${ancho}`)
      await foto(s, `${n}-${a}`, !['inicio', 'recorrido', 'lectura'].includes(a))
    }
    await y.close()
  }))
  const [z, t] = await nuevo(); await t.addInitScript(e => localStorage.setItem('dias-con-dios', e), JSON.stringify(est)); await t.goto(url + '#recorrido')
  await t.locator('.ciclo').first().waitFor(); const ciclo = t.locator('.ciclo', { hasText: 'Volver al centro' }); assert.equal(await t.locator('.ciclo').count(), 14); assert.deepEqual((await ciclo.locator('.punto').allInnerTexts()).slice(0, 2).concat(await ciclo.locator('.punto').count()), ['1', '2', 28]); await z.close()
  assert.deepEqual(errores, [])
  await b.close(); srv.close(); console.log('Todo bien: bienvenida, encuentro, medianoche, diario, oraciones, copia, inscripción y 64 pantallas sin desbordes ni errores.')
})().catch(e => { console.error(e); process.exit(1) })
