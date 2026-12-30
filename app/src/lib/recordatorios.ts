import { esNativa } from './almacen'

export const MENSAJES = [
  'Hoy Dios te invita a detenerte y escuchar.',
  'Tu encuentro con Dios te espera.',
  'Un nuevo día para fortalecer tu fe.',
  'No olvides alimentar tu espíritu.',
  'Respira. Hay una lectura servida para ti.',
  'Abre la ventana un momento. Dios ya está ahí.',
  'Cinco minutos contigo y con Dios.',
]
const TITULO = '365 días con Dios'

/** Siete avisos semanales, uno por cada día, con un mensaje distinto. weekday: 1 = domingo. */
export function avisosSemanales(hora: string) {
  const [hour, minute] = hora.split(':').map(Number)
  return MENSAJES.map((body, i) => ({ id: 3650 + i, title: TITULO, body, schedule: { on: { weekday: i + 1, hour, minute }, allowWhileIdle: true } }))
}

export type Resultado = 'activo' | 'sin-permiso' | 'apagado' | 'web' | 'error'

export async function programar(activo: boolean, hora: string): Promise<Resultado> {
  if (!esNativa()) return 'web'
  try {
    const { LocalNotifications } = await import('@capacitor/local-notifications')
    await LocalNotifications.cancel({ notifications: MENSAJES.map((_, i) => ({ id: 3650 + i })) })
    if (!activo) return 'apagado'
    const p = await LocalNotifications.requestPermissions()
    if (p.display !== 'granted') return 'sin-permiso'
    await LocalNotifications.schedule({ notifications: avisosSemanales(hora) })
    return 'activo'
  } catch { return 'error' }
}

// ─── En la web el aviso confiable es el del calendario del teléfono ───

function marcaLocal(fecha: string, hora: string, mas = 0) {
  const [h, m] = hora.split(':').map(Number)
  const t = Math.min(h * 60 + m + mas, 23 * 60 + 59)
  const dos = (x: number) => String(x).padStart(2, '0')
  return `${fecha.replaceAll('-', '')}T${dos(Math.floor(t / 60))}${dos(t % 60)}00`
}

export function calendario(fecha: string, hora: string): string {
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//365 dias con Dios//ES', 'BEGIN:VEVENT', 'UID:encuentro-diario@365diascondios',
    `DTSTAMP:${marcaLocal(fecha, hora)}Z`, `DTSTART:${marcaLocal(fecha, hora)}`, `DTEND:${marcaLocal(fecha, hora, 15)}`, 'RRULE:FREQ=DAILY',
    `SUMMARY:${MENSAJES[1]}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${MENSAJES[0]}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n')
}

export function enlaceGoogle(fecha: string, hora: string): string {
  const q = new URLSearchParams({ action: 'TEMPLATE', text: MENSAJES[1], details: MENSAJES[0], dates: `${marcaLocal(fecha, hora)}/${marcaLocal(fecha, hora, 15)}`, recur: 'RRULE:FREQ=DAILY' })
  return `https://calendar.google.com/calendar/render?${q}`
}
