import type { Estado, Favorito, Medida, Pilar, TipoEntrada, TipoFavorito, TipoOracion } from './tipos'
import { sumarDias } from './fechas'

export const TOTAL = 365
export const DIAS_POR_PILAR = 91

export function estadoInicial(): Estado {
  return {
    version: 1, bienvenida: false, nombre: '', recordatorio: { activo: false, hora: '06:30' }, letraGrande: false, inscripcion: 'pendiente',
    completados: {}, paso: null, respuestas: {}, diario: [], oraciones: [], favoritos: [], mesa: [],
  }
}

// ─── Lectura segura de datos guardados o importados ───

type Obj = Record<string, unknown>
const esObj = (x: unknown): x is Obj => typeof x === 'object' && x !== null && !Array.isArray(x)
const esTexto = (x: unknown): x is string => typeof x === 'string'
const esFecha = (x: unknown): x is string => esTexto(x) && /^\d{4}-\d{2}-\d{2}$/.test(x)
export const esDia = (n: number) => Number.isInteger(n) && n >= 1 && n <= TOTAL
const uno = <T extends string>(x: unknown, opciones: readonly T[]): x is T => opciones.includes(x as T)

const T_ENTRADA = ['pensamiento', 'gratitud', 'oracion', 'aprendizaje', 'experiencia'] as const
const T_ORACION = ['peticion', 'agradecimiento', 'oracion'] as const
const T_FAVORITO = ['versiculo', 'reflexion', 'ensenanza'] as const
const PIL = ['espiritualidad', 'mentalidad', 'belleza', 'abundancia'] as const

/** Convierte cualquier dato en un estado válido y conserva todo lo que se pueda salvar. Devuelve null si no es nuestro. */
export function sanear(x: unknown): Estado | null {
  if (!esObj(x) || x.version !== 1) return null
  const e = estadoInicial()
  e.bienvenida = x.bienvenida === true
  if (esTexto(x.nombre)) e.nombre = x.nombre.slice(0, 60)
  e.letraGrande = x.letraGrande === true
  if (uno(x.inscripcion, ['pendiente', 'recordada', 'inscrita'] as const)) e.inscripcion = x.inscripcion
  if (esObj(x.recordatorio)) {
    e.recordatorio.activo = x.recordatorio.activo === true
    if (esTexto(x.recordatorio.hora) && /^([01]\d|2[0-3]):[0-5]\d$/.test(x.recordatorio.hora)) e.recordatorio.hora = x.recordatorio.hora
  }
  if (esObj(x.completados)) for (const [k, v] of Object.entries(x.completados)) if (esDia(Number(k)) && esFecha(v)) e.completados[Number(k)] = v
  if (esObj(x.paso) && esDia(Number(x.paso.dia)) && Number.isInteger(x.paso.paso) && Number(x.paso.paso) >= 0) e.paso = { dia: Number(x.paso.dia), paso: Number(x.paso.paso), ...(esFecha(x.paso.fecha) ? { fecha: x.paso.fecha } : {}) }
  if (esObj(x.respuestas)) for (const [k, v] of Object.entries(x.respuestas))
    if (esDia(Number(k)) && esObj(v) && esTexto(v.texto) && esFecha(v.fecha)) e.respuestas[Number(k)] = { texto: v.texto, fecha: v.fecha }
  const lista = (v: unknown) => (Array.isArray(v) ? v.filter(esObj) : [])
  for (const v of lista(x.diario)) if (esTexto(v.id) && esFecha(v.fecha) && esTexto(v.texto) && uno(v.tipo, T_ENTRADA)) e.diario.push({ id: v.id, fecha: v.fecha, tipo: v.tipo, texto: v.texto })
  for (const v of lista(x.oraciones)) if (esTexto(v.id) && esFecha(v.fecha) && esTexto(v.texto) && uno(v.tipo, T_ORACION))
    e.oraciones.push({ id: v.id, fecha: v.fecha, tipo: v.tipo, texto: v.texto, ...(esFecha(v.respondida) ? { respondida: v.respondida } : {}) })
  for (const v of lista(x.favoritos)) if (esDia(Number(v.dia)) && uno(v.tipo, T_FAVORITO) && esFecha(v.fecha)) e.favoritos.push({ dia: Number(v.dia), tipo: v.tipo, fecha: v.fecha })
  for (const v of lista(x.mesa)) {
    const val = v.valores
    if (esFecha(v.fecha) && esObj(val) && PIL.every(p => Number.isInteger(val[p]) && Number(val[p]) >= 1 && Number(val[p]) <= 5))
      e.mesa.push({ fecha: v.fecha, valores: Object.fromEntries(PIL.map(p => [p, Number(val[p])])) as Record<Pilar, number> })
  }
  return e
}

// ─── Recorrido ───

export const cuantos = (e: Estado) => Object.keys(e.completados).length
export const completado = (e: Estado, n: number) => String(n) in e.completados

/** El primer día sin completar. Con todo completo, el 365. */
export function diaActual(e: Estado): number {
  for (let n = 1; n <= TOTAL; n++) if (!completado(e, n)) return n
  return TOTAL
}

/** El día que se vivió hoy, si ya hubo encuentro. */
export function diaDeHoy(e: Estado, hoy: string): number | null {
  const dias = Object.entries(e.completados).filter(([, f]) => f === hoy).map(([k]) => Number(k))
  return dias.length ? Math.max(...dias) : null
}

export type Situacion = 'completado' | 'disponible' | 'manana' | 'futuro'

/** Un encuentro por fecha. Quien falta un tiempo sigue exactamente donde iba. */
export function situacion(e: Estado, n: number, hoy: string): Situacion {
  if (completado(e, n)) return 'completado'
  if (n !== diaActual(e)) return 'futuro'
  return diaDeHoy(e, hoy) === null ? 'disponible' : 'manana'
}

export function completar(e: Estado, n: number, hoy: string): Estado {
  if (situacion(e, n, hoy) !== 'disponible') return e
  return { ...e, completados: { ...e.completados, [n]: hoy }, paso: null }
}

/** Quien ya venía caminando en otro navegador o teléfono: los días anteriores quedan vividos con la fecha de ayer. */
export function empezarEn(e: Estado, n: number, hoy: string): Estado {
  if (!esDia(n) || cuantos(e)) return e
  const ayer = sumarDias(hoy, -1)
  return { ...e, completados: Object.fromEntries(Array.from({ length: n - 1 }, (_, i) => [i + 1, ayer])) }
}

export function guardarPaso(e: Estado, dia: number, paso: number, hoy: string): Estado {
  if (completado(e, dia)) return e
  const fecha = e.paso?.dia === dia ? e.paso.fecha : hoy
  return { ...e, paso: { dia, paso, ...(fecha && { fecha }) } }
}

/** Un día que quedó a medias en una fecha anterior: se puede terminar o seguir con el siguiente. */
export const puedeSeguir = (e: Estado, hoy: string) =>
  !!e.paso && e.paso.paso > 0 && e.paso.dia < TOTAL && (!e.paso.fecha || e.paso.fecha < hoy) && situacion(e, e.paso.dia, hoy) === 'disponible'

/** Da por vivido el día a medias, con la fecha en que empezó, y deja disponible el siguiente hoy mismo. */
export function seguirAlSiguiente(e: Estado, hoy: string): Estado {
  if (!e.paso || !puedeSeguir(e, hoy)) return e
  return { ...e, completados: { ...e.completados, [e.paso.dia]: e.paso.fecha ?? sumarDias(hoy, -1) }, paso: null }
}

/** El correo se ofrece una vez más, desde el día 7 vivido. Después no se insiste. */
export const tocaInvitar = (e: Estado) => e.inscripcion === 'pendiente' && cuantos(e) >= 7

// ─── Constancia ───

/** Días seguidos hasta hoy. Si hoy falta el encuentro, la cuenta de ayer sigue viva. */
export function racha(e: Estado, hoy: string): number {
  const fechas = new Set(Object.values(e.completados))
  let f = fechas.has(hoy) ? hoy : sumarDias(hoy, -1)
  let n = 0
  while (fechas.has(f)) { n++; f = sumarDias(f, -1) }
  return n
}

export function mejorRacha(e: Estado): number {
  const fechas = [...new Set(Object.values(e.completados))].sort()
  let mejor = 0, n = 0, previa = ''
  for (const f of fechas) { n = previa && sumarDias(previa, 1) === f ? n + 1 : 1; mejor = Math.max(mejor, n); previa = f }
  return mejor
}

export function porPilar(e: Estado, dias: { n: number; pilar: string }[]): Record<Pilar, number> {
  const r = { espiritualidad: 0, mentalidad: 0, belleza: 0, abundancia: 0 }
  for (const d of dias) if (completado(e, d.n) && d.pilar !== 'todos') r[d.pilar as Pilar]++
  return r
}

// ─── Diario, oraciones, favoritos, mesa ───

export const nuevoId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`

export function responder(e: Estado, dia: number, texto: string, hoy: string): Estado {
  const respuestas = { ...e.respuestas }
  if (texto.trim()) respuestas[dia] = { texto, fecha: respuestas[dia]?.fecha ?? hoy }
  else delete respuestas[dia]
  return { ...e, respuestas }
}

export function escribirDiario(e: Estado, v: { id?: string; tipo: TipoEntrada; texto: string }, hoy: string): Estado {
  if (!v.texto.trim()) return e
  if (v.id) return { ...e, diario: e.diario.map(x => (x.id === v.id ? { ...x, tipo: v.tipo, texto: v.texto } : x)) }
  return { ...e, diario: [{ id: nuevoId(), fecha: hoy, tipo: v.tipo, texto: v.texto }, ...e.diario] }
}
export const borrarDiario = (e: Estado, id: string): Estado => ({ ...e, diario: e.diario.filter(x => x.id !== id) })

export function escribirOracion(e: Estado, v: { id?: string; tipo: TipoOracion; texto: string }, hoy: string): Estado {
  if (!v.texto.trim()) return e
  if (v.id) return { ...e, oraciones: e.oraciones.map(x => (x.id === v.id ? { ...x, tipo: v.tipo, texto: v.texto } : x)) }
  return { ...e, oraciones: [{ id: nuevoId(), fecha: hoy, tipo: v.tipo, texto: v.texto }, ...e.oraciones] }
}
export const borrarOracion = (e: Estado, id: string): Estado => ({ ...e, oraciones: e.oraciones.filter(x => x.id !== id) })
export const marcarRespondida = (e: Estado, id: string, hoy: string): Estado => ({
  ...e, oraciones: e.oraciones.map(({ respondida, ...x }) => (x.id !== id ? { ...x, ...(respondida && { respondida }) } : respondida ? x : { ...x, respondida: hoy })),
})

export const esFavorito = (e: Estado, dia: number, tipo: TipoFavorito) => e.favoritos.some(f => f.dia === dia && f.tipo === tipo)
export function alternarFavorito(e: Estado, dia: number, tipo: TipoFavorito, hoy: string): Estado {
  if (esFavorito(e, dia, tipo)) return { ...e, favoritos: e.favoritos.filter(f => !(f.dia === dia && f.tipo === tipo)) }
  const nuevo: Favorito = { dia, tipo, fecha: hoy }
  return { ...e, favoritos: [nuevo, ...e.favoritos] }
}

/** Una medida por fecha: repetirla el mismo día la corrige. */
export function medirMesa(e: Estado, valores: Record<Pilar, number>, hoy: string): Estado {
  const m: Medida = { fecha: hoy, valores }
  return { ...e, mesa: [...e.mesa.filter(x => x.fecha !== hoy), m].sort((a, b) => a.fecha.localeCompare(b.fecha)) }
}
