/**
 * Lugar para lo que viene. Para encender un módulo: pon `activo: true` y crea su pantalla.
 * Audio, narración y video por día se agregan en `src/datos/media.json`, por ejemplo:
 *   { "1": { "narracion": "https://…/dia-001.mp3", "video": "https://…/dia-001.mp4" } }
 * El encuentro muestra el reproductor en cuanto el día tiene un archivo.
 */
export const MODULOS = {
  musica: { nombre: 'Música instrumental', activo: false },
  comunidad: { nombre: 'Comunidad', activo: false },
  videos: { nombre: 'Videos de enseñanza', activo: false },
  cursos: { nombre: 'Cursos', activo: false },
}
export interface MediaDia { audio?: string; narracion?: string; video?: string }
