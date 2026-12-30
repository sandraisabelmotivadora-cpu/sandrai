import { useEffect, useState } from 'react'
import { useApp } from '../contexto'
import { alternarFavorito, borrarDiario, borrarOracion, escribirDiario, escribirOracion, marcarRespondida, responder } from '../lib/estado'
import { fechaLegible } from '../lib/fechas'
import type { TipoEntrada, TipoFavorito, TipoOracion } from '../lib/tipos'
import { Arriba, Borrar, Opciones } from '../componentes/Piezas'

const ENTRADAS: [TipoEntrada, string, string][] = [
  ['pensamiento', 'Pensamiento', '¿Qué traes hoy en el corazón?'],
  ['gratitud', 'Gratitud', '¿Qué cosa concreta agradeces hoy?'],
  ['oracion', 'Oración', 'Háblale a Dios con tus palabras.'],
  ['aprendizaje', 'Aprendizaje', '¿Qué aprendiste, aunque sea pequeño?'],
  ['experiencia', 'Experiencia', '¿Dónde sentiste a Dios cerca?'],
]
const ORACIONES: [TipoOracion, string, string][] = [
  ['peticion', 'Petición', '¿Qué le quieres pedir a Dios, y para quién?'],
  ['agradecimiento', 'Agradecimiento', 'Gracias, Señor, por…'],
  ['oracion', 'Oración', 'Escribe tu oración.'],
]

/** Lo que se está escribiendo sobrevive a una recarga. */
function useBorrador(clave: string) {
  const [t, setT] = useState(() => { try { return sessionStorage.getItem(clave) ?? '' } catch { return '' } })
  useEffect(() => { try { if (t) sessionStorage.setItem(clave, t); else sessionStorage.removeItem(clave) } catch { /* sin almacenamiento */ } }, [clave, t])
  return [t, setT] as const
}

function Escribir<T extends string>({ clave, tipos, alGuardar }: { clave: string; tipos: [T, string, string][]; alGuardar: (tipo: T, texto: string) => void }) {
  const [tipo, setTipo] = useState<T>(tipos[0][0])
  const [texto, setTexto] = useBorrador(clave)
  return (
    <form className="escribir" onSubmit={ev => { ev.preventDefault(); if (texto.trim()) { alGuardar(tipo, texto.trim()); setTexto('') } }}>
      <Opciones rotulo="Qué quieres escribir" valor={tipo} opciones={tipos.map(([v, t]) => [v, t])} alCambiar={setTipo} />
      <textarea id={clave} aria-label={tipos.find(t => t[0] === tipo)![1]} rows={4} value={texto} placeholder={tipos.find(t => t[0] === tipo)![2]} onChange={ev => setTexto(ev.target.value)} />
      <button className="principal" disabled={!texto.trim()}>Guardar</button>
    </form>
  )
}

function Nota({ rotulo, fecha, texto, enlace, alEditar, alBorrar, extra, pregunta }: { rotulo: string; fecha: string; texto: string; enlace?: string; pregunta?: string; alEditar: (t: string) => void; alBorrar: () => void; extra?: React.ReactNode }) {
  const { hoy } = useApp()
  const [edita, setEdita] = useState<string | null>(null)
  return (
    <li className="nota-guardada">
      <p className="meta">{enlace ? <a href={enlace}>{rotulo}</a> : <b>{rotulo}</b>}<time dateTime={fecha}>{fechaLegible(fecha, hoy)}</time></p>
      {pregunta && <p className="pregunta">{pregunta}</p>}
      {edita === null ? <p className="escrito">{texto}</p> : <textarea aria-label="Corregir" autoFocus rows={5} value={edita} onChange={ev => setEdita(ev.target.value)} />}
      <div className="acciones">
        {extra}
        {edita === null ? <><button className="texto" onClick={() => setEdita(texto)}>Corregir</button><Borrar que="este escrito" alConfirmar={alBorrar} /></>
          : <><button className="texto" disabled={!edita.trim()} onClick={() => { alEditar(edita.trim()); setEdita(null) }}>Guardar</button><button className="texto" onClick={() => setEdita(null)}>Cancelar</button></>}
      </div>
    </li>
  )
}

const Pestanas = ({ en }: { en: 'diario' | 'oraciones' }) => (
  <nav className="pestanas" aria-label="Mis escritos">
    <a href="#diario" aria-current={en === 'diario' ? 'page' : undefined}>Mi diario con Dios</a>
    <a href="#oraciones" aria-current={en === 'oraciones' ? 'page' : undefined}>Mis oraciones</a>
  </nav>
)

export function Diario() {
  const { e, hoy, cambiar, dia } = useApp()
  const [ver, setVer] = useState<TipoEntrada | 'todo' | 'encuentro'>('todo')
  const todas = [
    ...e.diario.map(x => ({ ...x, n: 0 })),
    ...Object.entries(e.respuestas).map(([n, r]) => ({ id: `r${n}`, tipo: 'encuentro' as const, fecha: r.fecha, texto: r.texto, n: Number(n) })),
  ].sort((a, b) => b.fecha.localeCompare(a.fecha) || b.n - a.n)
  const lista = todas.filter(x => ver === 'todo' || x.tipo === ver)
  return (
    <div>
      <Arriba titulo="Mi diario con Dios" /><Pestanas en="diario" />
      <Escribir clave="borrador-diario" tipos={ENTRADAS} alGuardar={(tipo, texto) => cambiar(x => escribirDiario(x, { tipo, texto }, hoy))} />
      {todas.length > 0 && <label className="filtro">Ver <select id="ver-diario" value={ver} onChange={ev => setVer(ev.target.value as typeof ver)}><option value="todo">todo</option><option value="encuentro">respuestas de mis encuentros</option>{ENTRADAS.map(([v, t]) => <option key={v} value={v}>{t.toLowerCase()}</option>)}</select></label>}
      {lista.length === 0 && <p className="vacio">{todas.length ? 'Todavía no tienes escritos de este tipo.' : 'Este cuaderno es tuyo y de Dios. Escribe una línea para empezar. Lo que respondas en tus encuentros también llega aquí.'}</p>}
      <ul className="escritos">
        {lista.map(x => x.tipo === 'encuentro'
          ? <Nota key={x.id} rotulo={`Día ${x.n}, ${dia(x.n).titulo}`} enlace={`#dia-${x.n}`} pregunta={dia(x.n).pregunta} fecha={x.fecha} texto={x.texto} alEditar={t => cambiar(s => responder(s, x.n, t, hoy))} alBorrar={() => cambiar(s => responder(s, x.n, '', hoy))} />
          : <Nota key={x.id} rotulo={ENTRADAS.find(t => t[0] === x.tipo)![1]} fecha={x.fecha} texto={x.texto} alEditar={t => cambiar(s => escribirDiario(s, { id: x.id, tipo: x.tipo as TipoEntrada, texto: t }, hoy))} alBorrar={() => cambiar(s => borrarDiario(s, x.id))} />)}
      </ul>
      <p className="nota">Lo que escribes se queda en este dispositivo. Haz una copia de vez en cuando desde <a href="#ajustes">Ajustes</a>.</p>
    </div>
  )
}

export function Oraciones() {
  const { e, hoy, cambiar } = useApp()
  const [ver, setVer] = useState<'todas' | TipoOracion | 'respondidas'>('todas')
  const lista = e.oraciones.filter(o => ver === 'todas' || (ver === 'respondidas' ? o.respondida : o.tipo === ver))
  return (
    <div>
      <Arriba titulo="Mis oraciones" /><Pestanas en="oraciones" />
      <Escribir clave="borrador-oracion" tipos={ORACIONES} alGuardar={(tipo, texto) => cambiar(x => escribirOracion(x, { tipo, texto }, hoy))} />
      {e.oraciones.length > 0 && <label className="filtro">Ver <select id="ver-oraciones" value={ver} onChange={ev => setVer(ev.target.value as typeof ver)}><option value="todas">todas</option><option value="peticion">peticiones</option><option value="agradecimiento">agradecimientos</option><option value="oracion">oraciones</option><option value="respondidas">respondidas</option></select></label>}
      {lista.length === 0 && <p className="vacio">{e.oraciones.length ? 'Todavía no tienes ninguna aquí.' : 'Escribe tu primera oración. Cuando veas la respuesta, márcala. Un día vas a leer esta lista y a dar gracias.'}</p>}
      <ul className="escritos">
        {lista.map(o => <Nota key={o.id} rotulo={ORACIONES.find(t => t[0] === o.tipo)![1]} fecha={o.fecha} texto={o.texto}
          extra={o.tipo === 'peticion' && <button className={`texto ${o.respondida ? 'respondida' : ''}`} aria-pressed={!!o.respondida} onClick={() => cambiar(s => marcarRespondida(s, o.id, hoy))}>{o.respondida ? `Respondida: ${fechaLegible(o.respondida, hoy).toLowerCase()}` : 'Dios respondió'}</button>}
          alEditar={t => cambiar(s => escribirOracion(s, { id: o.id, tipo: o.tipo, texto: t }, hoy))} alBorrar={() => cambiar(s => borrarOracion(s, o.id))} />)}
      </ul>
    </div>
  )
}

export function Favoritos() {
  const { e, hoy, dia, cambiar } = useApp()
  const [ver, setVer] = useState<TipoFavorito | 'todo'>('todo')
  const lista = e.favoritos.filter(f => ver === 'todo' || f.tipo === ver)
  return (
    <div>
      <Arriba titulo="Mis favoritos" a="espacio" />
      <Opciones rotulo="Qué favoritos ver" valor={ver} alCambiar={setVer} opciones={[['todo', 'Todo'], ['versiculo', 'Versículos'], ['reflexion', 'Reflexiones'], ['ensenanza', 'Enseñanzas']]} />
      {lista.length === 0 && <p className="vacio">Toca el corazón en un versículo, una reflexión o una enseñanza y lo encontrarás aquí.</p>}
      <ul className="escritos">
        {lista.map(f => {
          const d = dia(f.dia)
          return <li key={`${f.dia}-${f.tipo}`} className="nota-guardada">
            <p className="meta"><a href={`#dia-${d.n}`}>{f.tipo === 'versiculo' ? d.cita : d.titulo}</a><span>Día {d.n}</span></p>
            <p className="escrito">{f.tipo === 'versiculo' ? d.versiculo : f.tipo === 'reflexion' ? d.reflexion : d.ensenanza}</p>
            <div className="acciones"><button className="texto" onClick={() => cambiar(s => alternarFavorito(s, f.dia, f.tipo, hoy))}>Quitar de favoritos</button></div>
          </li>
        })}
      </ul>
    </div>
  )
}
