import { useEffect, useRef, useState } from 'react'
import { useApp } from '../contexto'
import { empezarEn, esDia } from '../lib/estado'
import { esNativa } from '../lib/almacen'
import { programar } from '../lib/recordatorios'
import { Ventana } from '../componentes/Ventana'
import { IconoPilar } from '../componentes/Dibujos'
import { hayInscripcion } from '../lib/inscripcion'
import { Inscripcion } from '../componentes/Inscripcion'
import { Presentacion } from './Creadora'
import { PILARES } from '../lib/tipos'

export function Bienvenida() {
  const { cambiar, hoy } = useApp()
  // 0 entrada, 1 nombre, 2 correo (si hay formulario), 3 hora, 4 en qué día va quien ya empezó en otro lado
  const [paso, setPaso] = useState(0)
  const [conocer, setConocer] = useState(false)
  const [dia, setDia] = useState('')
  const [desde, setDesde] = useState(1)
  const [mal, setMal] = useState(false)
  const [nombre, setNombre] = useState('')
  const [hora, setHora] = useState('06:30')
  const titulo = useRef<HTMLHeadingElement>(null)
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    scrollTo(0, 0)
    titulo.current?.focus({ preventScroll: true })
  }, [paso, conocer])
  async function entrar(avisar: boolean) {
    const r = avisar ? await programar(true, hora) : 'apagado'
    // A quien ya empezó en otro lado se le ofreció el correo allá: no se le insiste.
    cambiar(x => ({ ...empezarEn(x, desde, hoy), bienvenida: true, nombre: nombre.trim(), recordatorio: { activo: r === 'activo', hora }, ...(desde > 1 && { inscripcion: 'recordada' as const }) }))
  }
  if (conocer) return (
    <main className="bienvenida conocer">
      <h1 ref={titulo} tabIndex={-1}>Conoce a Sandra Isabel</h1>
      <Presentacion />
      <button className="secundario" onClick={() => setConocer(false)}>Volver</button>
    </main>
  )
  return (
    <main className="bienvenida">
      <Ventana vividos={[0, 10, 25, 40, 5][paso]} hojas={paso === 0 ? 'entornadas' : 'abiertas'} />
      {paso === 0 && <section>
        <h1 ref={titulo} tabIndex={-1}>365 días con Dios</h1>
        <p>Qué bueno que llegaste. Aquí hay una ventana, una lectura y un rato para ti, cada día, durante un año.</p>
        <ul className="leyenda">{PILARES.map(p => <li key={p.id}><IconoPilar pilar={p.id} />{p.nombre}</li>)}</ul>
        <button className="principal" onClick={() => { setDesde(1); setPaso(1) }}>Entrar</button>
        <button className="texto" onClick={() => setPaso(4)}>Ya venía caminando</button>
        <button className="secundario conoce" onClick={() => setConocer(true)}><img src={`${import.meta.env.BASE_URL}fotos/sandra-isabel.jpg`} alt="" />Conoce a Sandra Isabel</button>
      </section>}
      {paso === 4 && <form noValidate onSubmit={ev => { ev.preventDefault(); const n = Number(dia); if (!esDia(n)) return setMal(true); setDesde(n); setPaso(1) }}>
        <h1 ref={titulo} tabIndex={-1}>¿En qué día vas?</h1>
        <p>Escribe el día que te toca hoy y sigues desde ahí. Si no te acuerdas, pon el que creas.</p>
        <input id="tu-dia" aria-label="El día que te toca hoy" aria-invalid={mal} aria-describedby={mal ? 'tu-dia-mal' : undefined} inputMode="numeric" maxLength={3} value={dia} onChange={ev => { setDia(ev.target.value.replace(/\D/g, '')); setMal(false) }} placeholder="Por ejemplo, 2" />
        {mal && <p id="tu-dia-mal" role="alert">Escribe un número del 1 al 365.</p>}
        <button className="principal">Seguir</button>
        <button type="button" className="texto" onClick={() => setPaso(0)}>Volver</button>
        <p className="nota">Lo que escribiste en el otro navegador o teléfono se queda guardado allá.</p>
      </form>}
      {paso === 1 && <form onSubmit={ev => { ev.preventDefault(); setPaso(hayInscripcion && desde === 1 ? 2 : 3) }}>
        <h1 ref={titulo} tabIndex={-1}>¿Cómo te llamas?</h1>
        <p>Para saludarte por tu nombre cada mañana.</p>
        <input id="tu-nombre" aria-label="Tu nombre" autoComplete="given-name" maxLength={60} value={nombre} onChange={ev => setNombre(ev.target.value)} placeholder="Tu nombre" />
        <button className="principal">{nombre.trim() ? 'Seguir' : 'Seguir sin nombre'}</button>
      </form>}
      {paso === 2 && <section>
        <h1 ref={titulo} tabIndex={-1}>¿Te escribo de vez en cuando?</h1>
        <Inscripcion nombre={nombre} alTerminar={() => setPaso(3)} alSaltar={() => setPaso(3)} />
      </section>}
      {paso === 3 && <form onSubmit={ev => { ev.preventDefault(); entrar(true) }}>
        <h1 ref={titulo} tabIndex={-1}>¿A qué hora te encuentras con Dios?</h1>
        <p>{esNativa() ? 'A esa hora te enviamos un recordatorio suave.' : 'Escoge tu hora. Después, en Ajustes, puedes pasarla al calendario de tu teléfono para que te avise.'}</p>
        <input id="tu-hora" aria-label="La hora de tu encuentro" type="time" required value={hora} onChange={ev => setHora(ev.target.value)} />
        <button className="principal">{desde > 1 ? `Seguir con el día ${desde}` : 'Empezar mi primer día'}</button>
        {esNativa() && <button type="button" className="texto" onClick={() => entrar(false)}>Empezar sin recordatorio</button>}
      </form>}
    </main>
  )
}
