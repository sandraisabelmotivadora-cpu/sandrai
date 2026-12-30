// node correo/prueba.cjs : corre bienvenida.gs con un Google de mentira.
const vm = require('vm'), fs = require('fs'), assert = require('assert'), path = require('path')
const enviados = [], props = {}, filas = []; let cupo = 2, disparadores = []
const hoja = { getParent: () => ({ getUrl: () => 'https://hoja' }), appendRow: f => filas.push(f), setFrozenRows() {}, getLastRow: () => filas.length, getDataRange: () => ({ getValues: () => filas.map(f => [...f]) }), getRange: (r, c) => ({ setValue: v => { filas[r - 1][c - 1] = v } }) }
const libro = { getId: () => 'x', getSheets: () => [hoja] }
const g = vm.createContext({
  MailApp: { getRemainingDailyQuota: () => cupo, sendEmail: m => { cupo--; enviados.push(m) } }, SpreadsheetApp: { create: () => libro, openById: () => libro },
  LockService: { getScriptLock: () => ({ waitLock() {}, releaseLock() {} }) }, PropertiesService: { getScriptProperties: () => ({ getProperty: k => props[k], setProperty: (k, v) => { props[k] = v } }) },
  ContentService: { createTextOutput: t => t }, Session: { getEffectiveUser: () => ({ getEmail: () => 'yo@x.co' }) },
  ScriptApp: { getProjectTriggers: () => disparadores, newTrigger: n => ({ timeBased: () => ({ everyDays: () => ({ atHour: () => ({ create: () => disparadores.push({ getHandlerFunction: () => n }) }) }) }) }) },
})
vm.runInContext(fs.readFileSync(path.join(__dirname, 'bienvenida.gs'), 'utf8'), g)
const post = (nombre, correo) => g.doPost({ parameter: { nombre, correo } })
assert.equal(post('Ana María', ' Ana@Correo.co '), 'listo'); assert.equal(enviados[0].to, 'ana@correo.co'); assert.match(enviados[0].body, /^Hola, Ana María\./); assert.equal(filas[1][3], 'enviada')
assert.equal(post('Ana', 'ana@correo.co'), 'ya estaba'); assert.equal(enviados.length, 1)
for (const malo of ['', 'ana', 'a@b.co,c@d.co', 'a@b.co\nBcc: c@d.co']) assert.equal(post('x', malo), 'correo no válido')
post('<a href="http://malo.co">Gana</a>', 'eva@correo.co'); assert.ok(!/malo\.co|<a href="http:/.test(enviados[1].htmlBody)); post('Sin nombre', 'luz@correo.co'); assert.equal(filas[3][3], 'pendiente'); assert.equal(enviados.length, 2)
cupo = 5; g.enviarPendientes(); assert.equal(filas[3][3], 'enviada'); assert.match(enviados[2].body, /^Hola\.\n/); g.enviarPendientes(); assert.equal(enviados.length, 3)
g.preparar(); g.preparar(); assert.equal(disparadores.length, 1); assert.equal(enviados.at(-1).to, 'yo@x.co')
cupo = 50; enviados.length = 0; post('Marta', 'marta@correo.co'); assert.deepEqual(enviados.map(m => m.to), ['marta@correo.co', 'yo@x.co']); assert.equal(enviados[1].subject, 'Nueva inscripción: Marta'); assert.match(enviados[1].body, /marta@correo\.co[^]*lista: 4\./)
cupo = 21; post('Rosa', 'rosa@correo.co'); assert.equal(enviados.length, 3) // con poco cupo, solo la bienvenida
if (process.argv[2]) fs.writeFileSync(process.argv[2], '<meta charset="utf-8">' + g.html_('Ana'))
console.log('Correo de bienvenida: todo bien.')
