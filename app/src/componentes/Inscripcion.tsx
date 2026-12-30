import { useState, type FormEvent } from 'react'
import { useApp } from '../contexto'
import { correoValido, inscribir } from '../lib/inscripcion'

/** `nombre` llega aparte en la bienvenida, cuando todavía no se ha guardado. */
export function Inscripcion({ nombre, alTerminar, alSaltar }: { nombre?: string; alTerminar?: () => void; alSaltar?: () => void }) {
  const { e, cambiar } = useApp()
  const [correo, setCorreo] = useState('')
  const [acepta, setAcepta] = useState(false)
  const [error, setError] = useState('')
  const [enviando, setEnviando] = useState(false)
  async function enviar(ev: FormEvent) {
    ev.preventDefault()
    if (!correoValido(correo)) return setError('Revisa tu correo. Se escribe así: nombre@ejemplo.com')
    if (!acepta) return setError('Marca la casilla para que pueda escribirte.')
    setError(''); setEnviando(true)
    const salio = await inscribir(nombre ?? e.nombre, correo)
    setEnviando(false)
    if (!salio) return setError('No pude recibir tu correo. Revisa tu conexión e intenta otra vez, o sigue y lo haces después.')
    cambiar(x => ({ ...x, inscripcion: 'inscrita' }))
    alTerminar?.()
  }
  return (
    <form className="inscripcion" noValidate onSubmit={enviar}>
      <p>Déjame tu correo y te mando una palabra para acompañar tu año con Dios.</p>
      <input type="email" aria-label="Tu correo" aria-describedby="error-correo" autoComplete="email" inputMode="email" maxLength={200} placeholder="tucorreo@ejemplo.com" value={correo} onChange={ev => setCorreo(ev.target.value)} />
      <label className="casilla"><input type="checkbox" checked={acepta} onChange={ev => setAcepta(ev.target.checked)} />Sí, quiero recibir correos de Sandra Isabel</label>
      <p id="error-correo" className="error" role="alert">{error}</p>
      <button className="principal" disabled={enviando}>{enviando ? 'Enviando…' : 'Inscribirme'}</button>
      {alSaltar && <button type="button" className="texto" onClick={alSaltar}>Seguir sin correo</button>}
    </form>
  )
}
