import { useApp } from '../contexto'
import { hayInscripcion } from '../lib/inscripcion'
import { Icono } from '../componentes/Dibujos'
import { Inscripcion } from '../componentes/Inscripcion'
import { Arriba } from '../componentes/Piezas'

const ENLACES = [
  ['Mi libro, El Ser Completo', 'https://waseditorial.com/sandra-isabel/'],
  ['Mi canal de YouTube', 'https://www.youtube.com/@soy.sandraisabel'],
  ['Mi Instagram', 'https://www.instagram.com/soy.sandraisabel'],
  ['Mis conferencias', 'https://elsercompleto.com/speaker'],
]

export const Presentacion = () => (
  <>
    <div className="arco retrato"><img src={`${import.meta.env.BASE_URL}fotos/sandra-isabel.jpg`} alt="Sandra Isabel, con blusa roja, mira a la cámara" /></div>
    <div className="lectura-larga carta">
      <p>Hola, soy Sandra Isabel.</p>
      <p>Soy colombiana y llevo más de diez años hablándole a la gente por un micrófono de radio.</p>
      <p>Llegué a este país con todo en contra y me reconstruí desde cero. De ahí nació mi libro, El Ser Completo, y la mesa que vas a encontrar aquí, con sus cuatro patas: Espiritualidad, Mentalidad, Belleza y Abundancia.</p>
      <p>Hoy tengo 50 años y sigo empezando el día igual: Dios primero.</p>
      <p>Hice esta app para que tengas un rato con Él cada mañana, a tu paso. Aquí te acompaño.</p>
    </div>
  </>
)

export function Creadora() {
  const { e } = useApp()
  return (
    <div className="dia">
      <Arriba titulo="Conoce a Sandra Isabel" a="espacio" />
      <Presentacion />
      <nav className="lista" aria-label="Encuéntrame en">
        {ENLACES.map(([t, u]) => <a key={u} className="fila" href={u} target="_blank" rel="noreferrer"><span className="cuerpo"><b>{t}</b></span><Icono de="seguir" /></a>)}
      </nav>
      {hayInscripcion && <section className="invitacion"><h2>¿Te escribo de vez en cuando?</h2>{e.inscripcion === 'inscrita' ? <p role="status">Ya estás inscrita. Gracias por dejarme llegar a tu correo.</p> : <Inscripcion />}</section>}
    </div>
  )
}
