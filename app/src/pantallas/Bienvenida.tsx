import { useEffect, useRef, useState } from 'react'
import { ir, useApp } from '../contexto'
import { esNativa } from '../lib/almacen'
import { programar } from '../lib/recordatorios'
import { Ventana } from '../componentes/Ventana'
import { IconoPilar } from '../componentes/Dibujos'
import { hayInscripcion } from '../lib/inscripcion'
import { Inscripcion } from '../componentes/Inscripcion'
import { sePuedeInstalar } from '../lib/instalar'
import { ComoInstalar } from './Instalar'
import { Presentacion } from './Creadora'
import { PILARES } from '../lib/tipos'

export function Bienvenida() {
  const { cambiar } = useApp()
  // 0 entrada, 1 nombre, 2 correo (si hay formulario), 3 hora
  const [paso, setPaso] = useState(0)
  // El enlace …/365diascondios/#instalar abre de una vez los pasos para ponerla en el teléfono.
  const [vista, setVista] = useState<'' | 'conocer' | 'instalar'>(() => (location.hash === '#instalar' && sePuedeInstalar() ? 'instalar' : ''))
  const [nombre, setNombre] = useState('')
  const [hora, setHora] = useState('06:30')
  const titulo = useRef<HTMLHeadingElement>(null)
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    scrollTo(0, 0)
    titulo.current?.focus({ preventScroll: true })
  }, [paso, vista])
  async function entrar(avisar: boolean) {
    const r = avisar ? await programar(true, hora) : 'apagado'
    cambiar(x => ({ ...x, bienvenida: true, nombre: nombre.trim(), recordatorio: { activo: r === 'activo', hora } }))
  }
  if (vista) return (
    <main className="bienvenida conocer">
      <h1 ref={titulo} tabIndex={-1}>{vista === 'conocer' ? 'Conoce a Sandra Isabel' : 'Ponla en tu teléfono'}</h1>
      {vista === 'conocer' ? <Presentacion /> : <ComoInstalar />}
      <button className="secundario" onClick={() => { ir('inicio'); setVista('') }}>Volver</button>
    </main>
  )
  return (
    <main className="bienvenida">
      <Ventana vividos={[0, 10, 25, 40][paso]} hojas={paso === 0 ? 'entornadas' : 'abiertas'} />
      {paso === 0 && <section>
        <h1 ref={titulo} tabIndex={-1}>365 días con Dios</h1>
        <p>Qué bueno que llegaste. Aquí hay una ventana, una lectura y un rato para ti, cada día, durante un año.</p>
        <ul className="leyenda">{PILARES.map(p => <li key={p.id}><IconoPilar pilar={p.id} />{p.nombre}</li>)}</ul>
        <button className="principal" onClick={() => setPaso(1)}>Entrar</button>
        {sePuedeInstalar() && <button className="secundario" onClick={() => setVista('instalar')}>Ponla en tu teléfono</button>}
        <button className="texto" onClick={() => setVista('conocer')}>Conoce a Sandra Isabel</button>
      </section>}
      {paso === 1 && <form onSubmit={ev => { ev.preventDefault(); setPaso(hayInscripcion ? 2 : 3) }}>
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
        <button className="principal">Empezar mi primer día</button>
        {esNativa() && <button type="button" className="texto" onClick={() => entrar(false)}>Empezar sin recordatorio</button>}
      </form>}
    </main>
  )
}
