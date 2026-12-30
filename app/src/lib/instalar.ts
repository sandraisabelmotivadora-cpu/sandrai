import { esNativa } from './almacen'

/** Chrome y otros navegadores de Android dejan abrir la instalación desde un botón nuestro. Safari no. */
interface Oferta extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }> }
let oferta: Oferta | null = null
const oyentes = new Set<() => void>()
const avisar = () => oyentes.forEach(f => f())
let recien = false

if (typeof window !== 'undefined') {
  addEventListener('beforeinstallprompt', ev => { ev.preventDefault(); oferta = ev as Oferta; avisar() })
  addEventListener('appinstalled', () => { recien = true; oferta = null; avisar() })
}

export type Forma = 'boton' | 'otro-navegador' | 'iphone' | 'android' | 'computador' | 'lista'

/** Los navegadores de Instagram, Facebook o TikTok no instalan apps. */
export function formaSegun(ua: string, dedos: number, hayOferta: boolean): Exclude<Forma, 'lista'> {
  const apple = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && dedos > 1)
  if (/Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|BytedanceWebview|; wv\)/i.test(ua)) return 'otro-navegador'
  if (hayOferta) return 'boton'
  return apple ? 'iphone' : /Android/.test(ua) ? 'android' : 'computador'
}
export const forma = (): Forma => (recien ? 'lista' : formaSegun(navigator.userAgent, navigator.maxTouchPoints, oferta !== null))
export const alCambiar = (f: () => void) => { oyentes.add(f); return () => { oyentes.delete(f) } }

export async function instalar() {
  const o = oferta
  if (!o) return
  oferta = null // cada oferta sirve una sola vez
  await o.prompt()
  await o.userChoice
  avisar()
}

/** Ya está en la pantalla de inicio, viene de una tienda, o es la vista por enlace de Claude. */
export const sePuedeInstalar = () => !esNativa()
  && !matchMedia('(display-mode: standalone)').matches && !(navigator as { standalone?: boolean }).standalone
  && !/claude/i.test(location.hostname) && !('claude' in window)
