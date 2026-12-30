import { useMemo } from 'react'
import { foto, fotoPilar, useApp } from '../contexto'
import { cuantos, diaActual, diaDeHoy, DIAS_POR_PILAR, porPilar, situacion, TOTAL } from '../lib/estado'
import { PILARES, type Dia, type Pilar } from '../lib/tipos'
import { Icono, IconoPilar, Mesa } from '../componentes/Dibujos'
import { Arriba, Corazon, FilaDia, Foto, nombrePilar, Pasaje, SelloPilar } from '../componentes/Piezas'
import { MediaDelDia } from '../componentes/Media'

export function DiaCompleto({ n }: { n: number }) {
  const { e, hoy, dia, c } = useApp()
  const d = dia(n)
  const s = situacion(e, n, hoy)
  const r = e.respuestas[n]?.texto
  return (
    <div className="dia">
      <Arriba titulo={d.titulo} a="recorrido"><Corazon dia={n} tipo="versiculo" /></Arriba>
      <Foto src={foto(n)} />
      <p className="orden">Día {n}, semana «{c.semanas[d.semana].tema}»</p>
      <SelloPilar pilar={d.pilar} />
      <blockquote className="grande">{d.versiculo}<cite>{d.cita}</cite></blockquote>
      {s === 'disponible' && <a className="principal" href={`#encuentro-${n}`}>Vivir este encuentro</a>}
      {s === 'manana' && <p className="aviso">Este es tu próximo día. Lo completas mañana.</p>}
      {s === 'futuro' && <p className="aviso">Este día está más adelante. Puedes leerlo, y lo completas cuando llegues a él.</p>}
      <MediaDelDia n={n} />
      <Pasaje dia={d} />
      <div className="con-corazon"><h2>Reflexión</h2><Corazon dia={n} tipo="reflexion" /></div><p>{d.reflexion}</p>
      <h2>Mensaje para tu vida</h2><p>{d.mensaje}</p>
      <div className="con-corazon"><h2>Enseñanza</h2><Corazon dia={n} tipo="ensenanza" /></div><p>{d.ensenanza}</p>
      <h2>Pregunta</h2><p>{d.pregunta}</p>{r && <p className="respuesta">{r}</p>}
      <h2>Ejercicio</h2><p>{d.ejercicio}</p>
      <h2>Oración</h2><p className="oracion">{d.oracion}</p>
      <h2>Afirmación</h2><p>{d.afirmacion}</p>
      <h2>Reto del día</h2><p>{d.reto}</p>
      <nav className="vecinos" aria-label="Días vecinos">
        {n > 1 ? <a className="texto" href={`#dia-${n - 1}`}>Día {n - 1}</a> : <span />}
        {n < TOTAL && <a className="texto" href={`#dia-${n + 1}`}>Día {n + 1}</a>}
      </nav>
    </div>
  )
}

export function Lectura() {
  const { e, hoy, dia, c } = useApp()
  const d = dia(diaDeHoy(e, hoy) ?? diaActual(e))
  const libros = useMemo(() => {
    const m = new Map<string, Dia[]>()
    for (const x of c.dias) { const l = x.pasajeCita.replace(/\s+\d.*$/, ''); m.set(l, [...(m.get(l) ?? []), x]) }
    return [...m]
  }, [c])
  return (
    <div className="dia">
      <Arriba titulo="Mi lectura bíblica" a="inicio" />
      <p className="orden">Hoy, día {d.n}</p>
      <h2 className="pasaje-titulo">{d.pasajeCita}</h2>
      <Pasaje dia={d} />
      <h2>Todas las lecturas por libro</h2>
      <p className="nota">Reina-Valera 1909, con la ortografía puesta al día.</p>
      <div className="lista">
        {libros.map(([l, dias]) => (
          <details key={l}><summary>{l}<small>{dias.length === 1 ? '1 lectura' : `${dias.length} lecturas`}</small></summary>
            {dias.map(x => <a key={x.n} className="fila" href={`#dia-${x.n}`}><span className="num">{x.n}</span><span className="cuerpo"><b>{x.pasajeCita}</b><small>{x.titulo}</small></span></a>)}
          </details>
        ))}
      </div>
    </div>
  )
}

export function Recorrido() {
  const { e, hoy, c } = useApp()
  const actual = diaActual(e)
  const cicloActual = c.semanas[c.dias[actual - 1].semana].ciclo
  return (
    <div className="recorrido">
      <Arriba titulo="Mi recorrido" />
      <p className="entrada">{cuantos(e)} de {TOTAL} días vividos. Si un día no pudiste venir, aquí te espera el mismo lugar.</p>
      <ul className="leyenda">{PILARES.map(p => <li key={p.id}><IconoPilar pilar={p.id} />{p.nombre}</li>)}</ul>
      {c.ciclos.map((nombre, i) => {
        const semanas = c.semanas.map((s, k) => ({ ...s, k })).filter(s => s.ciclo === i)
        const dias = c.dias.filter(d => semanas.some(s => s.k === d.semana))
        const hechos = dias.filter(d => d.n in e.completados).length
        return (
          <section key={nombre} className="ciclo" ref={el => { if (el && i === cicloActual && i > 0 && !el.dataset.visto) { el.dataset.visto = '1'; el.scrollIntoView({ block: 'start' }) } }}>
            <header><h2>{nombre}</h2><small>{hechos === dias.length ? 'Completo' : `${hechos} de ${dias.length}`}</small></header>
            {semanas.map(s => (
              <div key={s.k} className="semana">
                <p><IconoPilar pilar={s.pilar} />{s.tema}</p>
                <ol>
                  {c.dias.filter(d => d.semana === s.k).map(d => {
                    const x = situacion(e, d.n, hoy)
                    return <li key={d.n}><a href={`#dia-${d.n}`} className={`punto ${d.n === actual && x !== 'completado' ? 'actual' : x}`} aria-current={d.n === actual ? 'step' : undefined} aria-label={`Día ${d.n}, ${d.titulo}${x === 'completado' ? ', vivido' : ''}`}>{d.n}</a></li>
                  })}
                </ol>
              </div>
            ))}
          </section>
        )
      })}
    </div>
  )
}

export function Dimensiones() {
  const { e, c } = useApp()
  const por = porPilar(e, c.dias)
  return (
    <div>
      <Arriba titulo="Mis cuatro dimensiones" />
      <Mesa por={por} />
      <p className="entrada">La mesa es tu vida, la que sostiene los pesos de la vida. Cada día que vives le da firmeza a una de sus patas.</p>
      <div className="pilares">
        {PILARES.map(p => (
          <a key={p.id} className="pilar" href={`#pilar-${p.id}`}>
            <img src={fotoPilar[p.id]} alt="" />
            <span><b>{p.nombre}</b><small>{p.frase}</small><em>{por[p.id]} de {DIAS_POR_PILAR} días</em></span>
          </a>
        ))}
      </div>
    </div>
  )
}

const SOBRE: Record<Pilar, string> = {
  espiritualidad: 'Aquí se sostiene todo lo demás. Estas semanas son para hablar con Dios, escucharlo y descansar en él, con lo que traes hoy.',
  mentalidad: 'Lo que piensas en la mañana llega hasta la noche. En estas semanas revisas tus pensamientos a la luz de la Biblia y practicas otros nuevos.',
  belleza: 'Belleza es cómo te miras, cómo te hablas y cómo habitas tu cuerpo. Estas semanas te devuelven al espejo con ternura.',
  abundancia: 'Trabajo, dinero, tiempo, gratitud y generosidad. Estas semanas hablan de recibir con merecimiento y de cuidar bien lo que llega.',
}

export function PantallaPilar({ pilar }: { pilar: Pilar }) {
  const { e, c } = useApp()
  const semanas = c.semanas.map((s, k) => ({ ...s, k })).filter(s => s.pilar === pilar)
  const actual = c.dias[diaActual(e) - 1].semana
  const abierta = semanas.find(s => s.k >= actual)?.k
  return (
    <div className="dia">
      <Arriba titulo={nombrePilar(pilar)} a="dimensiones" />
      <Foto src={fotoPilar[pilar]} />
      <p className="lectura-larga">{SOBRE[pilar]}</p>
      <p className="orden">{porPilar(e, c.dias)[pilar]} de {DIAS_POR_PILAR} días vividos</p>
      <div className="lista">
        {semanas.map(s => {
          const dias = c.dias.filter(d => d.semana === s.k)
          const h = dias.filter(d => d.n in e.completados).length
          return <details key={s.k} open={s.k === abierta}><summary>{s.tema}<small>{h === 7 ? <Icono de="visto" /> : `${h} de 7`}</small></summary>{dias.map(d => <FilaDia key={d.n} d={d} />)}</details>
        })}
      </div>
    </div>
  )
}
