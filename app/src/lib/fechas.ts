/** Fecha local en formato AAAA-MM-DD. Nunca UTC: el día de la persona cambia a su medianoche. */
export function fechaLocal(d: Date = new Date()): string {
  const dos = (x: number) => String(x).padStart(2, '0')
  return `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`
}

export function sumarDias(fecha: string, cuantos: number): string {
  const [a, m, d] = fecha.split('-').map(Number)
  return fechaLocal(new Date(a, m - 1, d + cuantos, 12))
}

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

export function fechaLegible(fecha: string, hoy = fechaLocal()): string {
  if (fecha === hoy) return 'Hoy'
  if (fecha === sumarDias(hoy, -1)) return 'Ayer'
  const [a, m, d] = fecha.split('-').map(Number)
  return `${d} de ${MESES[m - 1]}${a === Number(hoy.slice(0, 4)) ? '' : ` de ${a}`}`
}

export function saludo(hora: number): string {
  if (hora >= 5 && hora < 12) return 'Buenos días'
  if (hora >= 12 && hora < 19) return 'Buenas tardes'
  return 'Buenas noches'
}
