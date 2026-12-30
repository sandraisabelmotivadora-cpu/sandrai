import datos from '../datos/media.json'
import type { MediaDia } from '../modulos'

/** Reproductor del día. Aparece cuando `datos/media.json` tiene un archivo para ese día. */
export function MediaDelDia({ n }: { n: number }) {
  const m = (datos as Record<string, MediaDia>)[n]
  if (!m) return null
  const audio = m.narracion ?? m.audio
  return <div className="media">
    {audio && <audio controls preload="none" src={audio} aria-label="Escuchar la lectura" />}
    {m.video && <video controls preload="none" playsInline src={m.video} aria-label="Ver la enseñanza" />}
  </div>
}
