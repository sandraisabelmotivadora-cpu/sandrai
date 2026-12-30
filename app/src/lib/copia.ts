import type { Estado } from './tipos'
import { sanear } from './estado'

const MARCA = '365-dias-con-dios'

export function exportar(e: Estado, hoy: string): string {
  return JSON.stringify({ app: MARCA, fecha: hoy, estado: e })
}

export type Importacion = { ok: true; estado: Estado } | { ok: false; motivo: string }

export function importar(texto: string): Importacion {
  let x: unknown
  try { x = JSON.parse(texto.trim()) } catch { return { ok: false, motivo: 'Ese texto está incompleto o no es una copia de esta app. Tus datos siguen como estaban.' } }
  const o = x as { app?: unknown; estado?: unknown } | null
  if (!o || typeof o !== 'object' || o.app !== MARCA) return { ok: false, motivo: 'Eso no es una copia de esta app. Tus datos siguen como estaban.' }
  const estado = sanear(o.estado)
  return estado ? { ok: true, estado } : { ok: false, motivo: 'La copia está dañada. Tus datos siguen como estaban.' }
}
