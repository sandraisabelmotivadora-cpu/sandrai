// Crea public/compartir.jpg, la imagen que sale al pegar el enlace en WhatsApp. Antes: npx vite build --mode prueba
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path')
const D = path.join(__dirname, '../dist-prueba'), T = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', jpg: 'image/jpeg', png: 'image/png', woff2: 'font/woff2' }
const s = http.createServer((q, r) => { const f = path.join(D, q.url === '/' ? 'index.html' : q.url); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end() } r.writeHead(200, { 'content-type': T[f.split('.').pop()] || '' }); r.end(d) }) })
;(async () => {
  await new Promise(r => s.listen(0, r)); const b = await chromium.launch(), p = await (await b.newContext({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' })).newPage()
  const hoy = new Date().toLocaleDateString('sv'), completados = Object.fromEntries(Array.from({ length: 220 }, (_, i) => [i + 1, i === 219 ? hoy : '2026-01-01']))
  await p.addInitScript(e => localStorage.setItem('dias-con-dios', e), JSON.stringify({ version: 1, bienvenida: true, completados }))
  await p.goto(`http://localhost:${s.address().port}/`); await p.locator('.ventana').waitFor()
  await p.evaluate(() => {
    const v = document.querySelector('.ventana'), d = document.createElement('div')
    // Todo va dentro de los 630 px del centro: WhatsApp a veces recorta la imagen en cuadrado.
    d.innerHTML = '<div id="hueco"></div><h1 style="font:500 70px/1 var(--serif);margin:30px 0 0;white-space:nowrap">365 días con Dios</h1><p style="font:italic 400 32px/1.3 var(--serif);margin:16px 0 0">Hoy empieza tu día 1</p><p style="font:500 22px var(--sans);color:#5A675D;margin:14px 0 0">Con Sandra Isabel</p>'
    d.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(circle at 50% 38%,#FFFDF8 20%,#F1E7D5)'
    document.body.append(d); d.querySelector('#hueco').append(v); v.style.margin = '0'; v.style.zoom = 1.08
  })
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900)
  await p.screenshot({ path: path.join(__dirname, '../public/compartir.jpg'), type: 'jpeg', quality: 88 }); await b.close(); s.close()
})().catch(e => { console.error(e); process.exit(1) })
