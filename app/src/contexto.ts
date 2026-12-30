import { createContext, useContext } from 'react'
import type { Contenido, Dia, Estado } from './lib/tipos'

export interface App {
  e: Estado
  c: Contenido
  hoy: string
  cambiar: (f: (e: Estado) => Estado) => void
  dia: (n: number) => Dia
}
export const Contexto = createContext<App | null>(null)
export const useApp = () => useContext(Contexto)!
export const ir = (ancla: string) => { location.hash = ancla }

const FOTOS = ['camino-amanecer', 'lago-nieve', 'cerezo', 'valle-amanecer', 'rio', 'lago-rosa', 'sendero', 'fiordo', 'campo', 'pared-luz', 'cumbres', 'piscina-mar', 'jardin-te', 'playa']
export const foto = (n: number) => `./fotos/${FOTOS[(n - 1) % FOTOS.length]}.jpg`
export const fotoPilar: Record<string, string> = {
  espiritualidad: './fotos/valle-amanecer.jpg', mentalidad: './fotos/fiordo.jpg', belleza: './fotos/cerezo.jpg', abundancia: './fotos/campo.jpg',
}
