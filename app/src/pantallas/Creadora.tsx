import { useApp } from '../contexto'
import { hayInscripcion } from '../lib/inscripcion'
import { Icono } from '../componentes/Dibujos'
import { Inscripcion } from '../componentes/Inscripcion'
import { Arriba } from '../componentes/Piezas'

// TikTok va sin enlace hasta tener la dirección exacta del perfil.
const REDES: [string, string, string?][] = [
  ['Instagram', '@soy.sandraisabel', 'https://www.instagram.com/soy.sandraisabel'],
  ['Facebook', 'Soy.sandraisabel', 'https://www.facebook.com/Soy.sandraisabel'],
  ['TikTok', 'El Ser Completo'],
  ['YouTube', '@soy.sandraisabel', 'https://www.youtube.com/@soy.sandraisabel'],
  ['Website', 'elsercompleto.com', 'https://elsercompleto.com'],
]

export const Presentacion = () => (
  <>
    <div className="arco retrato"><img src={`${import.meta.env.BASE_URL}fotos/sandra-isabel.jpg`} alt="Sandra Isabel, con blusa roja, mira a la cámara" /></div>
    <div className="lectura-larga carta">
      <p>Soy Sandra Isabel, colombiana, autora, conferencista e inversionista. Coach de mentalidad, abundancia y reconexión interna, y creadora del método <strong>El Ser Completo</strong>.</p>
      <p>Creo en las segundas oportunidades. Creo que nadie está incompleto: a veces solo estamos desconectados.</p>
      <p>Creé <strong>365 días con Dios</strong> como un regalo de gratitud para mi comunidad: cada día, un mensaje para caminar con Él. Una lectura, una pregunta para ti y una oración. Un día a la vez, con Dios primero. 🙏</p>
      <p>No estás incompleta. Estás desconectada. Y la reconexión también se vive un día a la vez.</p>
    </div>
  </>
)

export function Creadora() {
  const { e } = useApp()
  return (
    <div className="dia">
      <Arriba titulo="Conoce a Sandra Isabel" a="espacio" />
      <Presentacion />
      <h2 className="juntas">Caminemos juntas</h2>
      <nav className="lista" aria-label="Caminemos juntas">
        {REDES.map(([t, d, u]) => {
          const cuerpo = <span className="cuerpo"><b>{t}</b><small>{d}</small></span>
          return u ? <a key={t} className="fila" href={u} target="_blank" rel="noreferrer">{cuerpo}<Icono de="seguir" /></a> : <div key={t} className="fila">{cuerpo}</div>
        })}
      </nav>
      {hayInscripcion && <section className="invitacion"><h2>¿Te escribo de vez en cuando?</h2>{e.inscripcion === 'inscrita' ? <p role="status">Ya estás inscrita. Gracias por dejarme llegar a tu correo.</p> : <Inscripcion />}</section>}
    </div>
  )
}
