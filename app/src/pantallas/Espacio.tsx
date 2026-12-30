import { useState } from 'react'
import { ir, useApp } from '../contexto'
import { cuantos, DIAS_POR_PILAR, estadoInicial, medirMesa, mejorRacha, porPilar, racha, TOTAL } from '../lib/estado'
import { fechaLegible } from '../lib/fechas'
import { PILARES, type Pilar } from '../lib/tipos'
import { exportar, importar } from '../lib/copia'
import { calendario, enlaceGoogle, programar } from '../lib/recordatorios'
import { sePuedeInstalar } from '../lib/instalar'
import { hayInscripcion } from '../lib/inscripcion'
import { esNativa } from '../lib/almacen'
import { Icono, IconoPilar } from '../componentes/Dibujos'
import { Arriba, Borrar } from '../componentes/Piezas'
import { Tramos } from './Inicio'

/** El visor de enlaces de Claude no permite descargas. Ahí se ofrece copiar. */
const sinDescargas = () => !esNativa() && (/claude/i.test(location.hostname) || 'claude' in window)

function descargar(nombre: string, texto: string, tipo: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([texto], { type: tipo }))
  a.download = nombre
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}

export function Espacio() {
  const { e, hoy } = useApp()
  const r = racha(e, hoy)
  const filas: [string, string, string][] = [
    ['progreso', 'Mi progreso', `${cuantos(e)} de ${TOTAL} días${r > 1 ? `, ${r} seguidos` : ''}`],
    ['favoritos', 'Mis favoritos', e.favoritos.length ? `${e.favoritos.length} ${e.favoritos.length === 1 ? 'guardado' : 'guardados'}` : 'Versículos, reflexiones y enseñanzas'],
    ['oraciones', 'Mis oraciones', e.oraciones.length ? `${e.oraciones.length} ${e.oraciones.length === 1 ? 'escrita' : 'escritas'}` : 'Peticiones y agradecimientos'],
    ['lectura', 'Mi lectura bíblica', 'El pasaje de hoy y los demás, por libro'],
    ['creadora', 'Conoce a Sandra Isabel', 'Quién te acompaña este año'],
    ...(sePuedeInstalar() ? [['instalar', 'Ponla en tu teléfono', 'Con su icono, como tus otras aplicaciones'] as [string, string, string]] : []),
    ['ajustes', 'Ajustes', 'Recordatorio, letra y copia de seguridad'],
    ['creditos', 'Sobre esta app', 'La Biblia que usamos, las fotos y los créditos'],
  ]
  return (
    <div>
      <Arriba titulo={e.nombre ? `El espacio de ${e.nombre}` : 'Mi espacio'} />
      <nav className="lista" aria-label="Mi espacio">
        {filas.map(([a, t, s]) => <a key={a} className="fila" href={`#${a}`}><span className="cuerpo"><b>{t}</b><small>{s}</small></span><Icono de="seguir" /></a>)}
      </nav>
    </div>
  )
}

const ESCALA = ['', 'floja', 'un poco floja', 'regular', 'firme', 'muy firme']

function MedirMesa() {
  const { e, hoy, cambiar } = useApp()
  const ultima = e.mesa.at(-1), primera = e.mesa[0]
  const [v, setV] = useState<Record<Pilar, number>>(ultima?.valores ?? { espiritualidad: 3, mentalidad: 3, belleza: 3, abundancia: 3 })
  const [ok, setOk] = useState(false)
  return (
    <section className="medir">
      <h2>¿Cómo está tu mesa hoy?</h2>
      <p>Mira tus cuatro patas con cariño y ponles un número. Hazlo una vez al mes y verás qué se va afirmando.</p>
      {PILARES.map(p => (
        <label key={p.id}><span><IconoPilar pilar={p.id} />{p.nombre}<output>{ESCALA[v[p.id]]}</output></span>
          <input id={`mesa-${p.id}`} type="range" min={1} max={5} value={v[p.id]} aria-valuetext={ESCALA[v[p.id]]} onChange={ev => { setOk(false); setV({ ...v, [p.id]: Number(ev.target.value) }) }} /></label>
      ))}
      <button className="secundario" onClick={() => { cambiar(x => medirMesa(x, v, hoy)); setOk(true) }}>Guardar cómo estoy hoy</button>
      <p className="nota" role="status">{ok && 'Guardado.'}</p>
      {primera && ultima && primera !== ultima && (
        <table><caption>De {fechaLegible(primera.fecha, hoy).toLowerCase()} a {fechaLegible(ultima.fecha, hoy).toLowerCase()}</caption>
          <tbody>{PILARES.map(p => <tr key={p.id}><th scope="row">{p.nombre}</th><td>{ESCALA[primera.valores[p.id]]}</td><td>{ESCALA[ultima.valores[p.id]]}</td></tr>)}</tbody></table>
      )}
    </section>
  )
}

export function Progreso() {
  const { e, hoy, c } = useApp()
  const por = porPilar(e, c.dias)
  const dias = (n: number) => `${n} ${n === 1 ? 'día' : 'días'}`
  return (
    <div>
      <Arriba titulo="Mi progreso" a="espacio" />
      <p className="cifra"><b>{cuantos(e)}</b> de {TOTAL} días vividos</p>
      <Tramos />
      <dl className="datos">
        <div><dt>Días seguidos</dt><dd>{dias(racha(e, hoy))}</dd></div>
        <div><dt>Tu mejor temporada</dt><dd>{dias(mejorRacha(e))}</dd></div>
        <div><dt>Respuestas escritas</dt><dd>{Object.keys(e.respuestas).length}</dd></div>
        <div><dt>Oraciones respondidas</dt><dd>{e.oraciones.filter(o => o.respondida).length}</dd></div>
      </dl>
      <h2>Por dimensión</h2>
      <ul className="barras">{PILARES.map(p => <li key={p.id}><span><IconoPilar pilar={p.id} />{p.nombre}</span><i><b className={`b-${p.id}`} style={{ width: `${(por[p.id] / DIAS_POR_PILAR) * 100}%` }} /></i><small>{por[p.id]} de {DIAS_POR_PILAR}</small></li>)}</ul>
      <MedirMesa />
    </div>
  )
}

export function Recordatorio() {
  const { e, hoy, cambiar } = useApp()
  const { activo, hora } = e.recordatorio
  const [aviso, setAviso] = useState('')
  async function poner(a: boolean, h: string) {
    cambiar(x => ({ ...x, recordatorio: { activo: a, hora: h } }))
    const r = await programar(a, h)
    if (r === 'sin-permiso' || r === 'error') cambiar(x => ({ ...x, recordatorio: { activo: false, hora: h } }))
    setAviso({ activo: `Listo. Te avisamos todos los días a las ${h}.`, 'sin-permiso': 'Tu teléfono tiene apagados los avisos de esta app. Actívalos en los ajustes del teléfono y vuelve a intentarlo.', apagado: 'Recordatorio apagado.', web: '', error: 'No pudimos programar el aviso. Inténtalo otra vez.' }[r])
  }
  return (
    <div className="recordatorio">
      <label className="campo">La hora de mi encuentro<input id="hora" type="time" required value={hora} onChange={ev => { if (ev.target.value) poner(activo, ev.target.value) }} /></label>
      {esNativa() ? <label className="interruptor"><input id="recordar" type="checkbox" role="switch" checked={activo} onChange={ev => poner(ev.target.checked, hora)} />Recordarme todos los días</label>
        : <>
          <p>Desde un enlace, el aviso más seguro es el del calendario de tu teléfono. Guarda la cita una vez y suena todos los días a esa hora.</p>
          <div className="botones"><a className="secundario" href={enlaceGoogle(hoy, hora)} target="_blank" rel="noreferrer">Agregar a Google Calendar</a>
            {!sinDescargas() && <button className="secundario" type="button" onClick={() => descargar('mi-encuentro.ics', calendario(hoy, hora), 'text/calendar')}>Agregar a otro calendario</button>}</div>
        </>}
      <p className="nota" role="status">{aviso}</p>
    </div>
  )
}

function Copia() {
  const { e, hoy, cambiar } = useApp()
  const [texto, setTexto] = useState('')
  const [aviso, setAviso] = useState('')
  const [manual, setManual] = useState(false)
  async function copiar() {
    try { await navigator.clipboard.writeText(exportar(e, hoy)); setAviso('Copia lista. Pégala en una nota o en un correo para ti.') }
    catch { setManual(true); setAviso('Selecciona el texto de abajo y cópialo.') }
  }
  function recuperar(t: string) {
    const r = importar(t)
    if (r.ok) { cambiar(() => ({ ...r.estado, bienvenida: true })); setTexto(''); setAviso(`Listo. Recuperaste ${cuantos(r.estado)} días y tus escritos.`) }
    else setAviso(r.motivo)
  }
  return (
    <section>
      <h2>Copia de seguridad</h2>
      <p>Tu diario y tu avance viven en este dispositivo. Guarda una copia para no perderlos o para pasarlos a otro.</p>
      <div className="botones"><button className="secundario" onClick={copiar}>Copiar mis datos</button>
        {!sinDescargas() && !esNativa() && <button className="secundario" onClick={() => descargar(`365-dias-con-dios-${hoy}.json`, exportar(e, hoy), 'application/json')}>Guardar en un archivo</button>}</div>
      {manual && <textarea aria-label="Tu copia" readOnly rows={3} value={exportar(e, hoy)} onFocus={ev => ev.target.select()} />}
      <details className="recuperar"><summary>Recuperar una copia</summary>
        <p>La copia reemplaza lo que hay en este dispositivo.</p>
        <label className="campo">Elegir un archivo<input id="archivo" type="file" accept=".json,application/json,text/plain" onChange={async ev => { const f = ev.target.files?.[0]; ev.target.value = ''; if (f) recuperar(await f.text()) }} /></label>
        <textarea id="pegar" aria-label="Pegar una copia" rows={3} placeholder="O pega aquí el texto de tu copia" value={texto} onChange={ev => setTexto(ev.target.value)} />
        <button className="secundario" disabled={!texto.trim()} onClick={() => recuperar(texto)}>Recuperar mis datos</button>
      </details>
      <p className="nota" role="status">{aviso}</p>
    </section>
  )
}

export function Ajustes() {
  const { e, cambiar } = useApp()
  return (
    <div className="ajustes">
      <Arriba titulo="Ajustes" a="espacio" />
      <label className="campo">Mi nombre<input id="nombre" value={e.nombre} maxLength={60} autoComplete="given-name" onChange={ev => { const nombre = ev.target.value; cambiar(x => ({ ...x, nombre })) }} /></label>
      <label className="interruptor"><input id="letra" type="checkbox" role="switch" checked={e.letraGrande} onChange={ev => { const letraGrande = ev.target.checked; cambiar(x => ({ ...x, letraGrande })) }} />Letra más grande</label>
      <section><h2>Mi recordatorio</h2><Recordatorio /></section>
      <Copia />
      <section><h2>Empezar de nuevo</h2><p>Borra de este dispositivo tu avance, tu diario, tus oraciones y tus favoritos.</p>
        <Borrar que="todo" alConfirmar={() => { programar(false, e.recordatorio.hora); cambiar(estadoInicial); ir('inicio') }} /></section>
    </div>
  )
}

const FOTOS: [string, string, string][] = [
  ['Camino al amanecer', 'kcpru', 'CC BY-SA'], ['Valle al amanecer y campo', 'arman1992', 'CC BY-SA'], ['Flor de cerezo', 'elenastravoravdi', 'CC BY-SA'],
  ['Río (More Kamikochi)', 'mendhak', 'CC BY-SA'], ['Fiordo (Voss)', 'fortuneblues', 'CC BY-SA'], ['Playa', 'Luca Ciavatta', 'CC BY-SA'], ['Pared con luz y cumbres', 'Matthias Niess', 'CC BY-SA'],
  ['Piscina de mar', 'Chris Carignan', 'CC BY-SA'], ['Lago rosa', 'Vlad Drobinin', 'CC BY-SA'], ['Sendero', 'Mattias Andersson', 'CC BY-SA'], ['Jardín de té y lago nevado', 'colección Budgie', 'CC0'],
]
export function Creditos() {
  return (
    <div className="dia">
      <Arriba titulo="Sobre esta app" a="espacio" />
      <p className="lectura-larga">365 días con Dios es un encuentro diario para tu espíritu, tu mente, tu belleza y tu abundancia, en ese orden.</p>
      <p>Soy Sandra Isabel, tu coach de mentalidad, abundancia y reconexión interna. <a href="#creadora">Conóceme un poco más</a>.</p>
      <h2>La Biblia</h2><p>Los textos son de la Reina-Valera 1909, de dominio público. Les pusimos la ortografía al día. Las palabras son las de esa versión.</p>
      <h2>Las reflexiones</h2><p>Los mensajes, las oraciones y los ejercicios son reflexiones humanas inspiradas en cada pasaje. La palabra de Dios es la que está en la Biblia.</p>
      <h2>Tu salud</h2><p>Esta app te acompaña y no reemplaza a un médico ni a un psicólogo. Si tu vida o la de alguien corre peligro, llama ahora a la línea de emergencias de tu país.</p>
      <h2>Tu privacidad</h2><p>Tu diario, tus respuestas y tus oraciones se guardan en tu dispositivo. La app no los envía a ninguna parte.</p>{hayInscripcion && <p>Si te inscribes, tu nombre y tu correo le llegan a Sandra Isabel para que pueda escribirte. Quedan guardados en Netlify, el servicio donde está esta página.</p>}
      <h2>Las fotos</h2><p>Suavizamos los colores de todas. Las que dicen CC BY-SA se comparten con la <a href="https://creativecommons.org/licenses/by-sa/3.0/deed.es" target="_blank" rel="noreferrer">licencia Creative Commons Atribución-CompartirIgual</a>.</p>
      <ul className="creditos">{FOTOS.map(([t, a, l]) => <li key={t}>{t}, de {a} ({l})</li>)}</ul>
      <h2>Las letras</h2><p>Alegreya y Alegreya Sans, de Juan Pablo del Peral, con licencia abierta SIL.</p>
    </div>
  )
}
