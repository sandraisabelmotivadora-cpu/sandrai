import { esDia } from './estado'

const FIJAS = ['inicio', 'lectura', 'recorrido', 'dimensiones', 'diario', 'oraciones', 'espacio', 'favoritos', 'progreso', 'ajustes', 'creditos', 'creadora', 'instalar'] as const
export type Fija = (typeof FIJAS)[number]
export type Ruta = { pagina: Fija } | { pagina: 'dia' | 'encuentro'; dia: number } | { pagina: 'pilar'; pilar: string }

/** Lee el #ancla. Lo desconocido va a inicio; un día fuera de rango, al día actual. */
export function leerRuta(hash: string, actual: number): Ruta {
  const h = hash.replace(/^#/, '')
  const m = h.match(/^(dia|encuentro)-(\d+)$/)
  if (m) return { pagina: m[1] as 'dia' | 'encuentro', dia: esDia(Number(m[2])) ? Number(m[2]) : actual }
  const p = h.match(/^pilar-(espiritualidad|mentalidad|belleza|abundancia)$/)
  if (p) return { pagina: 'pilar', pilar: p[1] }
  return { pagina: (FIJAS as readonly string[]).includes(h) ? (h as Fija) : 'inicio' }
}
