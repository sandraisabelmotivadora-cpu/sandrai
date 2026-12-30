import { StrictMode, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/alegreya/wght.css'
import '@fontsource-variable/alegreya/wght-italic.css'
import '@fontsource/alegreya-sans/400.css'
import '@fontsource/alegreya-sans/500.css'
import '@fontsource/alegreya-sans/700.css'
import './estilos.css'
import urlDias from './datos/dias.json?url'
import type { Contenido, Estado, Pilar } from './lib/tipos'
import { cargar, guardar } from './lib/almacen'
import { diaActual } from './lib/estado'
import { fechaLocal } from './lib/fechas'
import { leerRuta } from './lib/ruta'
import { Contexto } from './contexto'
import { Icono } from './componentes/Dibujos'
import { Bienvenida } from './pantallas/Bienvenida'
import { Inicio } from './pantallas/Inicio'
import { Encuentro } from './pantallas/Encuentro'
import { DiaCompleto, Dimensiones, Lectura, PantallaPilar, Recorrido } from './pantallas/Lecturas'
import { Diario, Favoritos, Oraciones } from './pantallas/Escritos'
import { Creadora } from './pantallas/Creadora'
import { Instalar } from './pantallas/Instalar'
import { Ajustes, Creditos, Espacio, Progreso } from './pantallas/Espacio'

const NAV: [string, string, string[]][] = [
  ['inicio', 'Inicio', ['inicio', 'lectura']],
  ['recorrido', 'Recorrido', ['recorrido', 'dia']],
  ['dimensiones', 'Dimensiones', ['dimensiones', 'pilar']],
  ['diario', 'Diario', ['diario', 'oraciones']],
  ['espacio', 'Mi espacio', ['espacio', 'favoritos', 'progreso', 'ajustes', 'creditos', 'creadora', 'instalar']],
]

function App({ inicial, c }: { inicial: Estado; c: Contenido }) {
  const [e, setE] = useState(inicial)
  const [hoy, setHoy] = useState(fechaLocal)
  const [hash, setHash] = useState(location.hash)
  const [falla, setFalla] = useState(false)
  const ultimo = useRef(e)
  const sucio = useRef(false)

  const escribir = useCallback(async () => {
    if (!sucio.current) return
    sucio.current = false
    setFalla(!(await guardar(ultimo.current)))
  }, [])

  // Autoguardado: poco después de cada cambio, y al instante si la app pasa a segundo plano.
  useEffect(() => {
    if (ultimo.current === e) return
    ultimo.current = e
    sucio.current = true
    const t = setTimeout(escribir, 250)
    return () => clearTimeout(t)
  }, [e, escribir])

  useEffect(() => {
    const ancla = () => setHash(location.hash)
    const visible = () => { if (document.hidden) escribir(); else setHoy(fechaLocal()) }
    const reloj = setInterval(() => setHoy(fechaLocal()), 30_000)
    addEventListener('hashchange', ancla); addEventListener('pagehide', escribir); document.addEventListener('visibilitychange', visible)
    return () => { clearInterval(reloj); removeEventListener('hashchange', ancla); removeEventListener('pagehide', escribir); document.removeEventListener('visibilitychange', visible) }
  }, [escribir])

  useEffect(() => { document.documentElement.classList.toggle('letra-grande', e.letraGrande) }, [e.letraGrande])

  const r = leerRuta(hash, diaActual(e))
  const primera = useRef(true)
  useEffect(() => {
    if (primera.current) { primera.current = false; return }
    if (!hash.startsWith('#recorrido')) scrollTo(0, 0)
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true })
  }, [hash])

  const app = useMemo(() => ({ e, c, hoy, cambiar: setE, dia: (n: number) => c.dias[n - 1] }), [e, c, hoy])

  const pantalla = () => {
    if (!e.bienvenida) return <Bienvenida />
    if (r.pagina === 'encuentro') return <Encuentro key={r.dia} n={r.dia} />
    const dentro = () => {
      switch (r.pagina) {
        case 'dia': return <DiaCompleto key={r.dia} n={r.dia} />
        case 'pilar': return <PantallaPilar key={r.pilar} pilar={r.pilar as Pilar} />
        case 'lectura': return <Lectura />
        case 'recorrido': return <Recorrido />
        case 'dimensiones': return <Dimensiones />
        case 'diario': return <Diario />
        case 'oraciones': return <Oraciones />
        case 'espacio': return <Espacio />
        case 'favoritos': return <Favoritos />
        case 'progreso': return <Progreso />
        case 'ajustes': return <Ajustes />
        case 'creadora': return <Creadora />
        case 'instalar': return <Instalar />
        case 'creditos': return <Creditos />
        default: return <Inicio />
      }
    }
    return (
      <div className="marco">
        <main className={`pag-${r.pagina}`}>{dentro()}</main>
        <nav className="menu" aria-label="Secciones">
          {NAV.map(([a, t, dentroDe]) => <a key={a} href={`#${a}`} aria-current={dentroDe.includes(r.pagina) ? 'page' : undefined}><Icono de={a} />{t}</a>)}
        </nav>
      </div>
    )
  }
  return (
    <Contexto.Provider value={app}>
      {falla && <p className="falla" role="alert">Este navegador no está guardando tus cambios. Haz una copia en <a href="#ajustes">Ajustes</a> antes de cerrar.</p>}
      {pantalla()}
    </Contexto.Provider>
  )
}

const raiz = createRoot(document.getElementById('raiz')!)
async function abrir() {
  try {
    const [res, inicial] = await Promise.all([fetch(urlDias), cargar()])
    if (!res.ok) throw new Error(String(res.status))
    raiz.render(<StrictMode><App inicial={inicial} c={await res.json()} /></StrictMode>)
  } catch {
    raiz.render(<div className="sin-abrir"><p>No pudimos abrir las lecturas. Revisa tu conexión.</p><button className="principal" onClick={abrir}>Intentar otra vez</button></div>)
  }
}
abrir()
