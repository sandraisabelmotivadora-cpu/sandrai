import { useState } from 'react'
import { ir, useApp } from '../contexto'
import { cuantos, diaActual, diaDeHoy, puedeSeguir, racha, seguirAlSiguiente, situacion, TOTAL } from '../lib/estado'
import { saludo } from '../lib/fechas'
import { Ventana } from '../componentes/Ventana'
import { Icono } from '../componentes/Dibujos'
import { SelloPilar } from '../componentes/Piezas'

export function Tramos() {
  const { e, c } = useApp()
  const total = cuantos(e)
  return (
    <div className="tramos" role="img" aria-label={`${total} de ${TOTAL} días vividos`}>
      {c.ciclos.slice(0, 13).map((_, i) => {
        const hechos = c.dias.slice(i * 28, i * 28 + 28).filter(d => d.n in e.completados).length
        return <i key={i}><b style={{ width: `${(hechos / 28) * 100}%` }} /></i>
      })}
    </div>
  )
}

export function Inicio() {
  const { e, hoy, dia, cambiar } = useApp()
  const [abriendo, setAbriendo] = useState(false)
  const total = cuantos(e)
  const vividoHoy = diaDeHoy(e, hoy)
  const actual = diaActual(e)
  const fin = total === TOTAL
  const d = dia(vividoHoy ?? actual)
  const pendiente = situacion(e, d.n, hoy) === 'disponible'
  const retoma = e.paso?.dia === d.n && e.paso.paso > 0
  const seguidos = racha(e, hoy)

  function comenzar() {
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (quieto) return ir(`encuentro-${d.n}`)
    setAbriendo(true)
    setTimeout(() => ir(`encuentro-${d.n}`), 1100)
  }

  return (
    <div className={`inicio ${abriendo ? 'abriendo' : ''}`}>
      <p className="saludo">{saludo(new Date().getHours())}{e.nombre && `, ${e.nombre}`}</p>
      <Ventana vividos={total} hojas={abriendo ? 'de-par-en-par' : pendiente ? 'entornadas' : 'abiertas'} />
      <section className="hoy">
        <p className="orden">Día {d.n} de {TOTAL}</p>
        <h1 tabIndex={-1}>{d.titulo}</h1>
        <SelloPilar pilar={d.pilar} />
        {pendiente ? (
          <>
            <blockquote>{d.versiculo}<cite>{d.cita}</cite></blockquote>
            {retoma && <p className="a-medias">Tu día {d.n} quedó a medias. {puedeSeguir(e, hoy) ? `Puedes terminarlo o seguir con el día ${d.n + 1}. Lo que escribiste queda guardado.` : `Llega hasta el final y toca «Completar mi día»${d.n < TOTAL ? `. Mañana se abre el día ${d.n + 1}` : ''}.`}</p>}
            <button className="principal" onClick={comenzar} disabled={abriendo}>{retoma ? 'Continuar mi encuentro' : 'Comenzar mi encuentro'}</button>
            {retoma && puedeSeguir(e, hoy) && <button className="secundario" onClick={() => cambiar(x => seguirAlSiguiente(x, hoy))} disabled={abriendo}>Seguir con el día {d.n + 1}</button>}
          </>
        ) : (
          <>
            <blockquote>{d.afirmacion}<cite>Tu afirmación de hoy</cite></blockquote>
            <p className="reto"><b>Tu reto de hoy.</b> {d.reto}</p>
            <a className="secundario" href={`#dia-${d.n}`}>Volver a leer el día {d.n}</a>
          </>
        )}
      </section>
      <section className="abajo">
        <a className="lectura" href="#lectura">
          <span><small>Tu lectura bíblica</small><b>{d.pasajeCita}</b></span><Icono de="seguir" />
        </a>
        <div className="avance">
          <Tramos />
          <p>{fin ? 'Recorriste los 365 días. La mesa está servida y puedes volver a cualquiera de ellos.'
            : total === 0 ? 'Hoy es tu primer día. No hay prisa, este año camina a tu paso.'
            : <>{total === 1 ? 'Llevas 1 día vivido' : `Llevas ${total} días vividos`}{seguidos > 1 && `, ${seguidos} de ellos seguidos`}. {vividoHoy !== null && <>Mañana te espera «{dia(actual).titulo}».</>}</>}</p>
        </div>
        <figure className="mensaje">
          <figcaption>Un mensaje para tu día</figcaption>
          <p>{d.mensaje}</p>
        </figure>
      </section>
    </div>
  )
}
