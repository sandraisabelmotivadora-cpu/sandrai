import { afterEach, describe, expect, it, vi } from 'vitest'
import { correoValido } from './inscripcion'
import datos from '../datos/dias.json'
import type { Contenido } from './tipos'
import * as E from './estado'
import { fechaLegible, fechaLocal, saludo, sumarDias } from './fechas'
import { exportar, importar } from './copia'
import { avisosSemanales, calendario, enlaceGoogle, MENSAJES } from './recordatorios'
import { leerRuta } from './ruta'
import { cargar, guardar } from './almacen'

const contenido = datos as unknown as Contenido
describe('contenido', () => {
  it('365 días en semanas de siete, con el pilar de su semana y los pilares en orden', () => {
    expect(contenido.dias.map(d => d.n)).toEqual(Array.from({ length: 365 }, (_, i) => i + 1))
    for (const d of contenido.dias) {
      expect(d.semana).toBe(Math.floor((d.n - 1) / 7))
      expect(contenido.semanas[d.semana].pilar).toBe(d.pilar)
      expect(contenido.semanas[d.semana].ciclo).toBe(Math.floor((d.n - 1) / 28))
    }
    expect(contenido.semanas.slice(0, 4).map(s => s.pilar)).toEqual(['espiritualidad', 'mentalidad', 'belleza', 'abundancia'])
    expect(new Set(contenido.dias.map(d => d.cita)).size).toBe(365)
    expect(contenido.dias.filter(d => JSON.stringify([d.reflexion, d.mensaje, d.ensenanza, d.oracion]).includes('\\"'))).toEqual([])
  })
})

describe('inscripción', () => {
  const con = (n: number, x = {}) => ({ ...E.estadoInicial(), completados: Object.fromEntries(Array.from({ length: n }, (_, i) => [i + 1, '2026-01-01'])), ...x })
  it('se recuerda desde el día 7, una sola vez, y nunca a quien ya se inscribió', () => {
    expect(E.tocaInvitar(con(6))).toBe(false)
    expect(E.tocaInvitar(con(7))).toBe(true)
    expect(E.tocaInvitar(con(30))).toBe(true)
    expect(E.tocaInvitar(con(30, { inscripcion: 'recordada' }))).toBe(false)
    expect(E.tocaInvitar(con(30, { inscripcion: 'inscrita' }))).toBe(false)
  })
  it('los datos guardados antes de esta versión siguen abriendo', () => {
    const { inscripcion, ...viejo } = con(3)
    expect(E.sanear(viejo)).toEqual(con(3))
    expect(E.sanear({ ...viejo, inscripcion: 'x' })?.inscripcion).toBe('pendiente')
  })
  it('revisa el correo', () => {
    expect(correoValido(' ana@correo.co ')).toBe(true)
    for (const x of ['', 'ana', 'ana@', 'ana@correo', 'a na@correo.co']) expect(correoValido(x)).toBe(false)
  })
})

const base = E.estadoInicial()
const vivir = (dias: [number, string][]) => dias.reduce((e, [n, f]) => E.completar(e, n, f), base)

describe('fechas', () => {
  it('usa la fecha local cerca de medianoche', () => {
    expect(fechaLocal(new Date(2027, 0, 1, 23, 59))).toBe('2027-01-01')
    expect(fechaLocal(new Date(2027, 0, 2, 0, 1))).toBe('2027-01-02')
  })
  it('suma días al cruzar mes, año y bisiesto', () => {
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01')
    expect(sumarDias('2028-02-28', 1)).toBe('2028-02-29')
    expect(sumarDias('2027-03-01', -1)).toBe('2027-02-28')
  })
  it('las escribe para leer', () => {
    expect(fechaLegible('2027-05-04', '2027-05-04')).toBe('Hoy')
    expect(fechaLegible('2027-05-03', '2027-05-04')).toBe('Ayer')
    expect(fechaLegible('2026-05-03', '2027-05-04')).toBe('3 de mayo de 2026')
  })
  it('saluda según la hora', () => {
    expect([4, 5, 12, 19].map(saludo)).toEqual(['Buenas noches', 'Buenos días', 'Buenas tardes', 'Buenas noches'])
  })
})

describe('recorrido', () => {
  it('empieza en el día 1 y avanza un encuentro por fecha', () => {
    expect(E.situacion(base, 1, '2027-01-01')).toBe('disponible')
    const e = E.completar(base, 1, '2027-01-01')
    expect(E.diaActual(e)).toBe(2)
    expect(E.situacion(e, 2, '2027-01-01')).toBe('manana')
    expect(E.completar(e, 2, '2027-01-01')).toBe(e)
    expect(E.situacion(e, 2, '2027-01-02')).toBe('disponible')
  })
  it('después de una ausencia sigue donde iba', () => {
    const e = vivir([[1, '2027-01-01'], [2, '2027-01-02']])
    expect(E.diaActual(e)).toBe(3)
    expect(E.situacion(e, 3, '2027-03-15')).toBe('disponible')
  })
  it('no salta a días futuros', () => {
    expect(E.situacion(base, 40, '2027-01-01')).toBe('futuro')
    expect(E.completar(base, 40, '2027-01-01')).toBe(base)
  })
  it('un día a medias de ayer deja seguir con el siguiente; uno de hoy, no', () => {
    const e = E.responder(E.guardarPaso(E.guardarPaso(base, 1, 4, '2027-01-01'), 1, 5, '2027-01-02'), 1, 'Aquí', '2027-01-01')
    expect(E.seguirAlSiguiente(e, '2027-01-01')).toBe(e)
    const f = E.seguirAlSiguiente(e, '2027-01-02')
    expect(f.completados).toEqual({ 1: '2027-01-01' })
    expect(f.respuestas[1].texto).toBe('Aquí')
    expect(E.situacion(f, 2, '2027-01-02')).toBe('disponible')
    expect(E.seguirAlSiguiente(f, '2027-01-02')).toBe(f)
    expect(E.sanear(JSON.parse(JSON.stringify(e)))?.paso).toEqual(e.paso)
    expect(E.seguirAlSiguiente({ ...base, paso: { dia: 1, paso: 4 } }, '2027-01-02').completados).toEqual({ 1: '2027-01-01' })
    const fin = { ...base, completados: Object.fromEntries(Array.from({ length: 364 }, (_, i) => [i + 1, '2026-01-01'])), paso: { dia: 365, paso: 3 } }
    expect(E.puedeSeguir(fin, '2027-01-02')).toBe(false)
  })
  it('quien ya venía caminando sigue en su día', () => {
    const e = E.empezarEn(base, 12, '2027-01-20')
    expect([E.cuantos(e), E.diaActual(e), E.situacion(e, 12, '2027-01-20')]).toEqual([11, 12, 'disponible'])
    expect(E.empezarEn(base, 1, '2027-01-20').completados).toEqual({})
    expect(E.empezarEn(e, 2, '2027-01-20')).toBe(e)
    for (const n of [0, 366, 1.5, NaN]) expect(E.empezarEn(base, n, '2027-01-20')).toBe(base)
    expect(E.situacion(E.empezarEn(base, 365, '2027-01-20'), 365, '2027-01-20')).toBe('disponible')
  })
  it('completar dos veces conserva la primera fecha', () => {
    const e = vivir([[1, '2027-01-01']])
    expect(E.completar(e, 1, '2027-02-01').completados[1]).toBe('2027-01-01')
  })
  it('al terminar los 365 se queda en el último', () => {
    let e = base, f = '2027-01-01'
    for (let n = 1; n <= 365; n++) { e = E.completar(e, n, f); f = sumarDias(f, 1) }
    expect(E.cuantos(e)).toBe(365)
    expect(E.diaActual(e)).toBe(365)
    expect(E.situacion(e, 365, f)).toBe('completado')
    expect(E.mejorRacha(e)).toBe(365)
  })
  it('retoma el paso guardado y lo limpia al completar', () => {
    const e = E.guardarPaso(base, 1, 4, '2027-01-01')
    expect(e.paso).toEqual({ dia: 1, paso: 4, fecha: '2027-01-01' })
    const f = E.completar(e, 1, '2027-01-01')
    expect(f.paso).toBeNull()
    expect(E.guardarPaso(f, 1, 2, '2027-01-02')).toBe(f)
  })
})

describe('constancia', () => {
  const e = vivir([[1, '2027-01-01'], [2, '2027-01-02'], [3, '2027-01-03'], [4, '2027-01-06'], [5, '2027-01-07']])
  it('cuenta la racha y espera hasta el final del día', () => {
    expect(E.racha(e, '2027-01-07')).toBe(2)
    expect(E.racha(e, '2027-01-08')).toBe(2)
    expect(E.racha(e, '2027-01-09')).toBe(0)
    expect(E.mejorRacha(e)).toBe(3)
    expect(E.racha(base, '2027-01-09')).toBe(0)
  })
})

describe('diario, oraciones, favoritos y mesa', () => {
  const hoy = '2027-01-01'
  it('guarda la respuesta, conserva su fecha y la quita si queda vacía', () => {
    let e = E.responder(base, 1, 'Hola', hoy)
    e = E.responder(e, 1, 'Hola, Dios', '2027-01-05')
    expect(e.respuestas[1]).toEqual({ texto: 'Hola, Dios', fecha: hoy })
    expect(E.responder(e, 1, '  ', hoy).respuestas).toEqual({})
  })
  it('escribe, corrige y borra en el diario', () => {
    expect(E.escribirDiario(base, { tipo: 'gratitud', texto: '  ' }, hoy)).toBe(base)
    let e = E.escribirDiario(base, { tipo: 'gratitud', texto: 'El café' }, hoy)
    const { id } = e.diario[0]
    e = E.escribirDiario(e, { id, tipo: 'gratitud', texto: 'El café caliente' }, '2027-02-01')
    expect(e.diario).toEqual([{ id, fecha: hoy, tipo: 'gratitud', texto: 'El café caliente' }])
    expect(E.borrarDiario(e, id).diario).toEqual([])
  })
  it('marca y desmarca una oración respondida', () => {
    let e = E.escribirOracion(base, { tipo: 'peticion', texto: 'Trabajo' }, hoy)
    const { id } = e.oraciones[0]
    e = E.marcarRespondida(e, id, '2027-02-01')
    expect(e.oraciones[0].respondida).toBe('2027-02-01')
    expect(E.marcarRespondida(e, id, hoy).oraciones[0].respondida).toBeUndefined()
  })
  it('alterna favoritos por día y tipo', () => {
    let e = E.alternarFavorito(base, 5, 'versiculo', hoy)
    e = E.alternarFavorito(e, 5, 'reflexion', hoy)
    e = E.alternarFavorito(e, 5, 'versiculo', hoy)
    expect(e.favoritos).toEqual([{ dia: 5, tipo: 'reflexion', fecha: hoy }])
  })
  it('una medida de la mesa por fecha', () => {
    const v = (n: number) => ({ espiritualidad: n, mentalidad: n, belleza: n, abundancia: n })
    let e = E.medirMesa(base, v(2), hoy)
    e = E.medirMesa(e, v(3), hoy)
    e = E.medirMesa(e, v(4), '2027-02-01')
    expect(e.mesa.map(m => m.valores.belleza)).toEqual([3, 4])
  })
})

describe('datos guardados y copia', () => {
  it('va y vuelve completa', () => {
    let e = vivir([[1, '2027-01-01']])
    e = E.responder(e, 1, 'Sí', '2027-01-01')
    e = E.escribirOracion(e, { tipo: 'peticion', texto: 'Paz' }, '2027-01-01')
    const r = importar(exportar(e, '2027-01-02'))
    expect(r).toEqual({ ok: true, estado: e })
  })
  it('rechaza lo que no es una copia', () => {
    for (const malo of ['', 'hola', '{}', 'null', '[]', '{"app":"otra","estado":{}}', '{"app":"365-dias-con-dios","estado":{"version":9}}']) expect(importar(malo).ok).toBe(false)
  })
  it('salva lo bueno y descarta lo dañado', () => {
    const e = E.sanear({ version: 1, nombre: 7, completados: { 1: '2027-01-01', 999: '2027-01-01', 2: 'ayer' }, favoritos: [null, { dia: 3, tipo: 'versiculo', fecha: '2027-01-01' }], mesa: [{ fecha: '2027-01-01', valores: { belleza: 9 } }], recordatorio: { activo: true, hora: '99:00' }, paso: { dia: 0, paso: 1 } })!
    expect(e.completados).toEqual({ 1: '2027-01-01' })
    expect(e.favoritos).toHaveLength(1)
    expect(e.mesa).toEqual([])
    expect(e.nombre).toBe('')
    expect(e.recordatorio.hora).toBe('06:30')
    expect(e.paso).toBeNull()
  })
})

describe('almacén', () => {
  afterEach(() => vi.unstubAllGlobals())
  const falso = (m = new Map<string, string>()) => ({ m, getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) })
  it('guarda y lee', async () => {
    vi.stubGlobal('localStorage', falso())
    const e = vivir([[1, '2027-01-01']])
    expect(await guardar(e)).toBe(true)
    expect(await cargar()).toEqual(e)
  })
  it('si está dañado abre igual y aparta lo que había', async () => {
    const l = falso(new Map([['dias-con-dios', '{mal']]))
    vi.stubGlobal('localStorage', l)
    expect(await cargar()).toEqual(base)
    expect(l.m.get('dias-con-dios-recuperar')).toBe('{mal')
  })
  it('si el navegador lo prohíbe avisa sin caerse', async () => {
    vi.stubGlobal('localStorage', { getItem() { throw new Error('no') }, setItem() { throw new Error('no') } })
    expect(await cargar()).toEqual(base)
    expect(await guardar(base)).toBe(false)
  })
})

describe('recordatorios', () => {
  it('un aviso por día de la semana con mensaje distinto', () => {
    const a = avisosSemanales('06:05')
    expect(a.map(x => x.schedule.on.weekday)).toEqual([1, 2, 3, 4, 5, 6, 7])
    expect(new Set(a.map(x => x.body)).size).toBe(7)
    expect(a[0].schedule.on).toMatchObject({ hour: 6, minute: 5 })
    expect(MENSAJES).toContain('Hoy Dios te invita a detenerte y escuchar.')
  })
  it('calendario diario en hora local, sin pasar de medianoche', () => {
    expect(calendario('2027-01-01', '06:30')).toContain('DTSTART:20270101T063000\r\nDTEND:20270101T064500\r\nRRULE:FREQ=DAILY')
    expect(calendario('2027-01-01', '23:55')).toContain('DTEND:20270101T235900')
    expect(enlaceGoogle('2027-01-01', '06:30')).toContain('20270101T063000%2F20270101T064500')
  })
})

describe('rutas', () => {
  it('reconoce páginas y corrige lo que no existe', () => {
    expect(leerRuta('#dia-12', 3)).toEqual({ pagina: 'dia', dia: 12 })
    expect(leerRuta('#encuentro-900', 3)).toEqual({ pagina: 'encuentro', dia: 3 })
    expect(leerRuta('#dia-0', 3)).toEqual({ pagina: 'dia', dia: 3 })
    expect(leerRuta('#pilar-belleza', 3)).toEqual({ pagina: 'pilar', pilar: 'belleza' })
    expect(leerRuta('#cualquiera', 3)).toEqual({ pagina: 'inicio' })
    expect(leerRuta('', 3)).toEqual({ pagina: 'inicio' })
  })
})
