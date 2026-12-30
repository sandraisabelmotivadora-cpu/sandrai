import { Capacitor } from '@capacitor/core'
import { Preferences } from '@capacitor/preferences'
import type { Estado } from './tipos'
import { estadoInicial, sanear } from './estado'

const CLAVE = 'dias-con-dios'
export const esNativa = () => Capacitor.isNativePlatform()

async function leer(clave: string): Promise<string | null> {
  if (esNativa()) return (await Preferences.get({ key: clave })).value
  return localStorage.getItem(clave)
}
async function escribir(clave: string, valor: string): Promise<void> {
  if (esNativa()) await Preferences.set({ key: clave, value: valor })
  else localStorage.setItem(clave, valor)
}

/** Lee lo guardado. Si está dañado, lo aparta en otra clave antes de empezar de nuevo, para no perderlo. */
export async function cargar(): Promise<Estado> {
  try {
    const crudo = await leer(CLAVE)
    if (!crudo) return estadoInicial()
    let e: Estado | null = null
    try { e = sanear(JSON.parse(crudo)) } catch { /* dañado */ }
    if (e) return e
    await escribir(`${CLAVE}-recuperar`, crudo)
  } catch { /* sin acceso al almacenamiento */ }
  return estadoInicial()
}

/** Devuelve false si el dispositivo no dejó guardar. */
export async function guardar(e: Estado): Promise<boolean> {
  try { await escribir(CLAVE, JSON.stringify(e)); return true } catch { return false }
}
