import { useState, type ReactNode } from 'react'
import { useApp } from '../contexto'
import { alternarFavorito, esFavorito, situacion } from '../lib/estado'
import type { Dia, TipoFavorito } from '../lib/tipos'
import { PILARES } from '../lib/tipos'
import { Icono, IconoPilar } from './Dibujos'

export const nombrePilar = (p: string) => PILARES.find(x => x.id === p)?.nombre ?? 'Tu ser completo'

export function Arriba({ titulo, a, children }: { titulo: string; a?: string; children?: ReactNode }) {
  return (
    <header className="arriba">
      {a && <a className="redondo" href={`#${a}`} aria-label="Volver"><Icono de="volver" /></a>}
      <h1 tabIndex={-1}>{titulo}</h1>
      {children}
    </header>
  )
}

export const SelloPilar = ({ pilar }: { pilar: string }) => <span className="sello"><IconoPilar pilar={pilar} />{nombrePilar(pilar)}</span>

const NOMBRE_FAV: Record<TipoFavorito, string> = { versiculo: 'el versículo', reflexion: 'la reflexión', ensenanza: 'la enseñanza' }
export function Corazon({ dia, tipo }: { dia: number; tipo: TipoFavorito }) {
  const { e, cambiar, hoy } = useApp()
  const si = esFavorito(e, dia, tipo)
  return (
    <button className={`redondo corazon ${si ? 'si' : ''}`} aria-pressed={si} aria-label={`Guardar ${NOMBRE_FAV[tipo]} en favoritos`} onClick={() => cambiar(x => alternarFavorito(x, dia, tipo, hoy))}>
      <Icono de="espacio" lleno={si} />
    </button>
  )
}

export const Pasaje = ({ dia }: { dia: Dia }) => (
  <div className="pasaje">
    {dia.pasaje.map(([n, t]) => <p key={n}><sup>{n}</sup>{t}</p>)}
    <p className="cita">{dia.pasajeCita}</p>
  </div>
)

export const Foto = ({ src }: { src: string }) => <div className="arco"><img src={src} alt="" loading="lazy" /></div>

/** Pide confirmación en el mismo lugar, sin ventanas del navegador. */
export function Borrar({ que, alConfirmar }: { que: string; alConfirmar: () => void }) {
  const [seguro, setSeguro] = useState(false)
  if (!seguro) return <button className="texto" onClick={() => setSeguro(true)}>Borrar</button>
  return <span className="confirmar" role="group" aria-label={`¿Borrar ${que}?`}>¿Borrar {que}? <button className="texto peligro" onClick={alConfirmar}>Sí, borrar</button><button className="texto" autoFocus onClick={() => setSeguro(false)}>Conservar</button></span>
}

export function Opciones<T extends string>({ rotulo, valor, opciones, alCambiar }: { rotulo: string; valor: T; opciones: [T, string][]; alCambiar: (v: T) => void }) {
  return (
    <div className="opciones" role="group" aria-label={rotulo}>
      {opciones.map(([v, t]) => <button key={v} aria-pressed={v === valor} onClick={() => alCambiar(v)}>{t}</button>)}
    </div>
  )
}

/** Fila que lleva a un día y muestra si ya se vivió. */
export function FilaDia({ d }: { d: Dia }) {
  const { e, hoy } = useApp()
  const s = situacion(e, d.n, hoy)
  return (
    <a className={`fila ${s}`} href={`#dia-${d.n}`}>
      <span className="num">{d.n}</span>
      <span className="cuerpo"><b>{d.titulo}</b><small>{d.cita}</small></span>
      {s === 'completado' && <span className="hecho"><Icono de="visto" /><span className="oculto">vivido</span></span>}
    </a>
  )
}
