const { VITE_FORMULARIO: url, VITE_FORMULARIO_NOMBRE: campoNombre, VITE_FORMULARIO_CORREO: campoCorreo, VITE_FORMULARIO_FORMA: forma } = import.meta.env

/** Sin formulario conectado, la app no pide correo. */
export const hayInscripcion = Boolean(url && campoNombre && campoCorreo)

export const correoValido = (x: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(x.trim())

/**
 * Envía la inscripción. En nuestro propio sitio se lee la respuesta. Desde otro origen (la app de las tiendas,
 * o un formulario de Google) el navegador no deja leerla, y `true` solo quiere decir que el envío salió.
 */
export async function inscribir(nombre: string, correo: string): Promise<boolean> {
  const propio = new URL(url).origin === location.origin
  const body = new URLSearchParams({ ...(forma && { 'form-name': forma }), [campoNombre]: nombre.trim() || 'Sin nombre', [campoCorreo]: correo.trim() })
  try {
    const r = await fetch(url, { method: 'POST', mode: propio ? 'same-origin' : 'no-cors', body })
    return propio ? r.ok : true
  } catch { return false }
}
