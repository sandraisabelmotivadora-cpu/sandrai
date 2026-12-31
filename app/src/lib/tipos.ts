export type Pilar = 'espiritualidad' | 'mentalidad' | 'belleza' | 'abundancia'

export interface Dia {
  n: number
  titulo: string
  /** posición en `semanas`, desde 0. Igual que `ciclo` en `ciclos`. */
  semana: number
  pilar: Pilar | 'todos'
  cita: string
  versiculo: string
  pasajeCita: string
  pasaje: [number, string][]
  reflexion: string
  mensaje: string
  ensenanza: string
  pregunta: string
  ejercicio: string
  oracion: string
  afirmacion: string
  reto: string
}

export interface Contenido {
  ciclos: string[]
  semanas: { tema: string; pilar: string; ciclo: number }[]
  dias: Dia[]
}

export type TipoEntrada = 'pensamiento' | 'gratitud' | 'oracion' | 'aprendizaje' | 'experiencia'
export type TipoOracion = 'peticion' | 'agradecimiento' | 'oracion'
export type TipoFavorito = 'versiculo' | 'reflexion' | 'ensenanza'

export interface Entrada { id: string; fecha: string; tipo: TipoEntrada; texto: string }
export interface OracionPropia { id: string; fecha: string; tipo: TipoOracion; texto: string; respondida?: string }
export interface Favorito { dia: number; tipo: TipoFavorito; fecha: string }
export interface Medida { fecha: string; valores: Record<Pilar, number> }

export interface Estado {
  version: 1
  bienvenida: boolean
  nombre: string
  recordatorio: { activo: boolean; hora: string }
  letraGrande: boolean
  /** `recordada`: ya se le ofreció la segunda y última vez */
  inscripcion: 'pendiente' | 'recordada' | 'inscrita'
  /** número de día → fecha local (AAAA-MM-DD) en que se completó */
  completados: Record<string, string>
  /** momento en que quedó un encuentro sin terminar */
  /** Encuentro empezado sin completar. La fecha es la del comienzo; falta en los datos de las primeras versiones. */
  paso: { dia: number; paso: number; fecha?: string } | null
  respuestas: Record<string, { texto: string; fecha: string }>
  diario: Entrada[]
  oraciones: OracionPropia[]
  favoritos: Favorito[]
  mesa: Medida[]
}

export const PILARES: { id: Pilar; nombre: string; frase: string }[] = [
  { id: 'espiritualidad', nombre: 'Espiritualidad', frase: 'Dios primero, dicho con sencillez.' },
  { id: 'mentalidad', nombre: 'Mentalidad', frase: 'Pensar con verdad y con calma.' },
  { id: 'belleza', nombre: 'Belleza', frase: 'Mirarte como Dios te mira.' },
  { id: 'abundancia', nombre: 'Abundancia', frase: 'Recibir, cuidar y compartir.' },
]
