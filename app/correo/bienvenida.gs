/**
 * 365 días con Dios: correo de bienvenida.
 * Anota cada inscripción en una hoja de cálculo de tu Drive y le escribe desde tu Gmail.
 *
 * Una sola vez: ejecuta la función "preparar". Crea la hoja y te manda a ti el correo de muestra.
 */
var ASUNTO = 'Qué bueno que llegaste';
var APP = 'https://elsercompleto.com/365diascondios';
var FOTO = APP + '/fotos/sandra-isabel.jpg';
var YOUTUBE = 'https://www.youtube.com/@soy.sandraisabel?sub_confirmation=1';
var INSTAGRAM = 'https://www.instagram.com/soy.sandraisabel';
var FACEBOOK = 'https://www.facebook.com/Sandraisabelmotivadora/';

function parrafos_(nombre) {
  return [
    nombre ? 'Hola, ' + nombre + '.' : 'Hola.',
    'Me alegra mucho que hayas abierto la ventana.',
    'Tienes por delante 365 encuentros con Dios. Cada uno trae una lectura, una pregunta y una oración. Si un día no puedes, vuelves al siguiente y sigues donde ibas.',
    'La loba camina con su manada. Por eso quiero que también nos encontremos fuera de la app. En mi canal de YouTube hay un mensaje cada semana, y en Instagram me puedes escribir.'
  ];
}
var PRACTICA = 'Escoge la silla donde vas a tener tu encuentro de mañana. Deja ahí tu Biblia o tu teléfono, listo para abrir la ventana.';
var CIERRE = 'Cuando termines el día 1, responde este correo con una palabra que diga cómo te sentiste. Te leo.';
var FIRMA = 'Soy Sandra Isabel, tu coach de mentalidad, abundancia y reconexión interna.';
var SALIR = 'Recibes este correo porque te inscribiste en 365 días con Dios. Si ya no quieres que te escriba, responde con la palabra SALIR.';

function texto_(nombre) {
  return parrafos_(nombre).concat([
    'Mi canal de YouTube: ' + YOUTUBE, 'Instagram: ' + INSTAGRAM, 'Facebook: ' + FACEBOOK,
    'Práctica de hoy: ' + PRACTICA, 'Abrir la app: ' + APP, CIERRE, FIRMA, SALIR
  ]).join('\n\n');
}

function html_(nombre) {
  var p = function (t) { return '<p style="margin:0 0 16px">' + escapar_(t) + '</p>'; };
  var boton = function (t, u, fondo, letra) {
    return '<a href="' + u + '" style="display:block;margin:0 0 10px;padding:14px 20px;border-radius:26px;background:' + fondo + ';color:' + letra + ';font:bold 16px Arial,sans-serif;text-align:center;text-decoration:none">' + t + '</a>';
  };
  return '<div style="background:#FBF9F4;padding:24px 12px"><div style="max-width:480px;margin:0 auto;font:18px/1.6 Georgia,serif;color:#2F3B33">'
    + '<img src="' + FOTO + '" width="150" alt="Sandra Isabel" style="display:block;width:150px;margin:0 auto 24px;border:6px solid #ffffff;border-radius:85px 85px 4px 4px">'
    + parrafos_(nombre).map(p).join('')
    + '<div style="margin:24px 0">' + boton('Ver mi canal de YouTube', YOUTUBE, '#4E6650', '#ffffff') + boton('Seguirme en Instagram', INSTAGRAM, '#F0E6D3', '#2F3B33') + boton('Seguirme en Facebook', FACEBOOK, '#F0E6D3', '#2F3B33') + '</div>'
    + '<div style="margin:0 0 20px;padding:18px 20px;background:#E6EFF2;border-radius:6px"><b>Práctica de hoy</b><br>' + escapar_(PRACTICA) + '</div>'
    + '<p style="margin:0 0 16px"><a href="' + APP + '" style="color:#4E6650;font-weight:bold">Abrir 365 días con Dios</a></p>'
    + p(CIERRE) + p(FIRMA)
    + '<p style="margin:28px 0 0;font:13px/1.5 Arial,sans-serif;color:#5A675D">' + escapar_(SALIR) + '</p></div></div>';
}
function escapar_(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

/** Aquí llega cada inscripción desde la app. */
function doPost(e) {
  var d = (e && e.parameter) || {};
  var correo = String(d.correo || '').trim().toLowerCase();
  // Sin enlaces ni signos en el nombre: así nadie usa tu correo para mandar otra cosa.
  var nombre = String(d.nombre || '').replace(/[^A-Za-zÀ-ÿ' ]/g, '').trim().slice(0, 40);
  if (nombre === 'Sin nombre') nombre = '';
  if (correo.length > 200 || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]{2,}$/.test(correo)) return responder_('correo no válido');
  var candado = LockService.getScriptLock();
  candado.waitLock(20000);
  try {
    var hoja = hoja_();
    var yaEstan = hoja.getDataRange().getValues().map(function (f) { return String(f[2]).toLowerCase(); });
    if (yaEstan.indexOf(correo) > 0 || yaEstan.indexOf("'" + correo) > 0) return responder_('ya estaba');
    hoja.appendRow([new Date(), nombre, /^[=+\-@]/.test(correo) ? "'" + correo : correo, 'pendiente']);
    enviar_(hoja, hoja.getLastRow(), nombre, correo);
    avisar_(nombre, correo, hoja.getLastRow() - 1);
    return responder_('listo');
  } finally { candado.releaseLock(); }
}
function doGet() { return responder_('El correo de bienvenida está encendido.'); }
function responder_(t) { return ContentService.createTextOutput(t); }

function enviar_(hoja, fila, nombre, correo) {
  if (MailApp.getRemainingDailyQuota() < 1) return; // queda pendiente y sale mañana
  try {
    MailApp.sendEmail({ to: correo, subject: ASUNTO, body: texto_(nombre), htmlBody: html_(nombre), name: 'Sandra Isabel' });
    hoja.getRange(fila, 4).setValue('enviada');
  } catch (err) { hoja.getRange(fila, 4).setValue('falló: ' + err.message); }
}

/** Te avisa a ti de cada inscripción. Gmail permite unos 100 correos al día: los últimos 20 se guardan para las bienvenidas. */
function avisar_(nombre, correo, total) {
  if (MailApp.getRemainingDailyQuota() <= 20) return;
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(), subject: 'Nueva inscripción: ' + (nombre || 'sin nombre'), name: '365 días con Dios',
      body: 'Se inscribió ' + (nombre || 'una persona que no dejó su nombre') + '.\nCorreo: ' + correo + '\n\nInscripciones en tu lista: ' + total + '.\nTu lista: ' + hoja_().getParent().getUrl()
    });
  } catch (err) { /* la inscripción ya quedó en la hoja */ }
}

/** Corre sola cada mañana y envía lo que no salió por el límite diario de Gmail. */
function enviarPendientes() {
  var candado = LockService.getScriptLock();
  candado.waitLock(20000);
  try {
    var hoja = hoja_();
    hoja.getDataRange().getValues().forEach(function (f, i) { if (i > 0 && f[3] === 'pendiente') enviar_(hoja, i + 1, String(f[1]), String(f[2]).replace(/^'/, '')); });
  } finally { candado.releaseLock(); }
}

function hoja_() {
  var guardado = PropertiesService.getScriptProperties();
  var id = guardado.getProperty('hoja');
  if (id) return SpreadsheetApp.openById(id).getSheets()[0];
  var libro = SpreadsheetApp.create('Inscritas 365 días con Dios');
  guardado.setProperty('hoja', libro.getId());
  var hoja = libro.getSheets()[0];
  hoja.appendRow(['Fecha', 'Nombre', 'Correo', 'Bienvenida']);
  hoja.setFrozenRows(1);
  return hoja;
}

function preparar() {
  hoja_();
  var puesta = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'enviarPendientes'; });
  if (!puesta) ScriptApp.newTrigger('enviarPendientes').timeBased().everyDays(1).atHour(8).create();
  MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: 'Muestra: ' + ASUNTO, body: texto_('Sandra'), htmlBody: html_('Sandra'), name: 'Sandra Isabel' });
  avisar_('Prueba', 'prueba@example.com', hoja_().getLastRow() - 1);
}
