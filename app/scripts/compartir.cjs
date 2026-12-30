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
    d.innerHTML = '<div style="flex:1"><h1 style="font:500 84px/1.02 var(--serif);margin:0">365 días<br>con Dios</h1><p style="font:italic 400 37px/1.35 var(--serif);margin:26px 0 0">Abre la ventana.<br>Hoy empieza tu día 1.</p><p style="font:500 25px var(--sans);color:#5A675D;margin:40px 0 0">Con Sandra Isabel</p></div><div id="hueco" style="width:500px;display:grid;place-items:center"></div>'
    d.style.cssText = 'position:fixed;inset:0;z-index:99;display:flex;align-items:center;gap:30px;padding:0 60px 0 84px;background:linear-gradient(120deg,#FBF9F4 45%,#F1E7D5)'
    document.body.append(d); d.querySelector('#hueco').append(v); v.style.zoom = 1.12
  })
  await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900)
  await p.screenshot({ path: path.join(__dirname, '../public/compartir.jpg'), type: 'jpeg', quality: 88 }); await b.close(); s.close()
})().catch(e => { console.error(e); process.exit(1) })
