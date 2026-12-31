import { useEffect, useRef, useState } from 'react'
import { foto, ir, useApp } from '../contexto'
import { completar, cuantos, guardarPaso, responder, situacion, tocaInvitar } from '../lib/estado'
import type { TipoFavorito } from '../lib/tipos'
import { Icono } from '../componentes/Dibujos'
import { Corazon, Foto, nombrePilar, Pasaje, SelloPilar } from '../componentes/Piezas'
import { Ventana } from '../componentes/Ventana'
import { hayInscripcion } from '../lib/inscripcion'
import { Inscripcion } from '../componentes/Inscripcion'
import { MediaDelDia } from '../componentes/Media'

const PASOS = ['Palabra', 'Reflexión', 'Mensaje para tu vida', 'Enseñanza', 'Pregunta', 'Ejercicio', 'Oración', 'Afirmación', 'Reto del día']

export function Encuentro({ n }: { n: number }) {
  const { e, hoy, dia, cambiar } = useApp()
  const d = dia(n)
  const [paso, setPaso] = useState(() => (e.paso?.dia === n ? Math.min(e.paso.paso, PASOS.length - 1) : 0))
  const [fin, setFin] = useState(false)
  const [invitar, setInvitar] = useState<'no' | 'si' | 'gracias'>('no')
  const titulo = useRef<HTMLHeadingElement>(null)
  const primera = useRef(true)
  const s = situacion(e, n, hoy)

  useEffect(() => {
    scrollTo(0, 0)
    if (!primera.current) titulo.current?.focus({ preventScroll: true })
    primera.current = false
  }, [paso, fin])

  function mover(a: number) {
    setPaso(a)
    if (s === 'disponible') cambiar(x => guardarPaso(x, n, a, hoy))
  }
  function terminar() {
    const hecho = completar(e, n, hoy)
    const toca = hayInscripcion && tocaInvitar(hecho)
    if (toca) setInvitar('si')
    cambiar(x => ({ ...completar(x, n, hoy), ...(toca && { inscripcion: 'recordada' as const }) }))
    setFin(true)
  }

  if (fin) return (
    <main className="encuentro fin">
      <Ventana vividos={cuantos(e)} hojas="abiertas" />
      <h1 ref={titulo} tabIndex={-1}>{n === 365 ? 'Recorriste los 365 días' : `Día ${n} vivido`}</h1>
      <p>{n === 365 ? 'La mesa está servida y tu puesto sigue ahí. Cada día queda abierto para cuando quieras volver.' : 'Un poco más de luz en tu ventana. Llévate esto contigo:'}</p>
      <blockquote>{d.afirmacion}</blockquote>
      <a className="principal" href="#inicio">Volver a inicio</a>
      <a className="texto" href="#diario">Escribir en mi diario</a>
      {invitar === 'si' && <section className="invitacion"><h2>¿Te escribo de vez en cuando?</h2><Inscripcion alTerminar={() => setInvitar('gracias')} /></section>}
      {invitar === 'gracias' && <p className="aviso" role="status">Ya estás inscrita. Gracias por dejarme llegar a tu correo.</p>}
    </main>
  )

  const favorito: Record<number, TipoFavorito> = { 0: 'versiculo', 1: 'reflexion', 3: 'ensenanza' }
  const cuerpo = () => {
    switch (paso) {
      case 0: return <><Foto src={foto(n)} /><blockquote className="grande">{d.versiculo}<cite>{d.cita}</cite></blockquote><MediaDelDia n={n} /><Pasaje dia={d} /></>
      case 1: return <p className="lectura-larga capital">{d.reflexion}</p>
      case 2: return <p className="lectura-larga">{d.mensaje}</p>
      case 3: return <><SelloPilar pilar={d.pilar} /><p className="lectura-larga">{d.ensenanza}</p></>
      case 4: return <>
        <label className="lectura-larga" htmlFor="respuesta">{d.pregunta}</label>
        <textarea id="respuesta" rows={8} value={e.respuestas[n]?.texto ?? ''} placeholder="Escribe con calma…" onChange={ev => { const t = ev.target.value; cambiar(x => responder(x, n, t, hoy)) }} />
        <p className="nota">Se guarda sola en tu diario, en este dispositivo.</p></>
      case 5: return <p className="lectura-larga">{d.ejercicio}</p>
      case 6: return <p className="lectura-larga oracion">{d.oracion}</p>
      case 7: return <><p className="afirmacion">{d.afirmacion}</p><p className="nota">Dila en voz alta, despacio, tres veces.</p></>
      default: return <><p className="lectura-larga">{d.reto}</p>
        {s === 'manana' && <p className="aviso">Hoy ya tuviste tu encuentro. Este día te espera mañana, puedes leerlo desde ahora si quieres.</p>}
        {s === 'futuro' && <p className="aviso">Este día está más adelante en tu recorrido. Lo completas cuando llegues a él.</p>}</>
    }
  }

  const ultimo = paso === PASOS.length - 1
  return (
    <main className={`encuentro paso-${paso}`}>
      <div className="barra">
        <button className="redondo" aria-label="Salir del encuentro" onClick={() => ir('inicio')}><Icono de="cerrar" /></button>
        <div className="pasos" role="progressbar" aria-valuemin={1} aria-valuemax={PASOS.length} aria-valuenow={paso + 1} aria-label="Avance del encuentro">{PASOS.map((p, i) => <i key={p} className={i <= paso ? 'ya' : ''} />)}</div>
        <span className="lado">{favorito[paso] && <Corazon dia={n} tipo={favorito[paso]} />}</span>
      </div>
      <article key={paso}>
        {paso === 0 && <p className="orden">Día {n}, {nombrePilar(d.pilar).toLowerCase()}</p>}
        <h1 ref={titulo} tabIndex={-1}>{paso === 0 ? d.titulo : PASOS[paso]}</h1>
        {cuerpo()}
      </article>
      <nav className="pie" aria-label="Moverse por el encuentro">
        {paso > 0 ? <button className="secundario" onClick={() => mover(paso - 1)}>Atrás</button> : <span />}
        {!ultimo ? <button className="principal" onClick={() => mover(paso + 1)}>Seguir</button>
          : s === 'disponible' ? <button className="principal" onClick={terminar}>Completar mi día</button>
          : <a className="principal" href="#inicio">Volver a inicio</a>}
      </nav>
    </main>
  )
}
