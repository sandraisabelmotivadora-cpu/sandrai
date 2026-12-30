const { VITE_FORMULARIO: url, VITE_FORMULARIO_NOMBRE: campoNombre, VITE_FORMULARIO_CORREO: campoCorreo } = import.meta.env

/** Sin formulario conectado, la app no pide correo. */
export const hayInscripcion = Boolean(url && campoNombre && campoCorreo)

export const correoValido = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim())

/**
 * Envía el correo al formulario de Google. Google no deja leer su respuesta desde otra página:
 * `true` quiere decir que el envío salió, y `false` que no hubo conexión.
 */
export async function inscribir(nombre: string, correo: string): Promise<boolean> {
  try {
    await fetch(url, { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ [campoNombre]: nombre.trim() || 'Sin nombre', [campoCorreo]: correo.trim() }) })
    return true
  } catch { return false }
}
