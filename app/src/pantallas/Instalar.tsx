import { useSyncExternalStore, type ReactNode } from 'react'
import { useApp } from '../contexto'
import { cuantos } from '../lib/estado'
import { alCambiar, forma, instalar } from '../lib/instalar'
import { Icono } from '../componentes/Dibujos'
import { Arriba } from '../componentes/Piezas'

const Pasos = ({ children }: { children: ReactNode[] }) => <ol className="instrucciones">{children.map((x, i) => <li key={i}><span>{x}</span></li>)}</ol>

export function ComoInstalar() {
  const { e } = useApp()
  const f = useSyncExternalStore(alCambiar, forma)
  const conDatos = cuantos(e) + e.diario.length + e.oraciones.length + Object.keys(e.respuestas).length > 0
  return (
    <div className="instalar">
      <img className="icono-app" src={`${import.meta.env.BASE_URL}icono-192.png`} alt="" />
      {f === 'lista' && <p className="lectura-larga" role="status">Listo. Busca la ventana entre tus aplicaciones y entra por ahí cada mañana.</p>}
      {f === 'boton' && <><p className="lectura-larga">Queda con su icono, junto a tus otras aplicaciones, y abre hasta sin internet.</p><button className="principal" onClick={instalar}>Instalar la app</button></>}
      {f === 'iphone' && <><p className="lectura-larga">En tu iPhone o iPad son tres toques:</p>
        <Pasos>{[<>Toca <b>Compartir</b> <Icono de="compartir" />. Si no lo ves, toca primero los tres puntos <Icono de="puntos" />.</>, <>Baja y escoge <b>Agregar a inicio</b>. Puede estar dentro de «Ver más».</>, <>Toca <b>Agregar</b>. La ventana queda entre tus aplicaciones.</>]}</Pasos>
        {conDatos && <p className="aviso">Antes de hacerlo, guarda lo que ya escribiste. En iPhone, la app del inicio empieza con la memoria en blanco. Ve a <a href="#ajustes">Ajustes</a>, toca «Copiar mis datos» y luego, dentro de la app nueva, usa «Recuperar una copia».</p>}</>}
      {f === 'android' && <><p className="lectura-larga">En tu teléfono son tres toques:</p>
        <Pasos>{[<>Toca el menú del navegador <Icono de="puntos-pie" />, casi siempre arriba a la derecha.</>, <>Escoge <b>Instalar app</b> o <b>Agregar a pantalla principal</b>.</>, <>Confirma. La ventana queda entre tus aplicaciones.</>]}</Pasos></>}
      {f === 'otro-navegador' && <><p className="lectura-larga">Abriste este enlace dentro de otra aplicación, y desde ahí no se puede instalar.</p>
        <Pasos>{[<>Toca los tres puntos <Icono de="puntos" /> de esta pantalla.</>, <>Escoge <b>Abrir en el navegador</b>.</>, <>Cuando abra en Safari o en Chrome, vuelve a tocar «Ponla en tu teléfono».</>]}</Pasos></>}
      {f === 'computador' && <p className="lectura-larga">Abre <b>elsercompleto.com/365diascondios</b> en tu teléfono y toca «Ponla en tu teléfono». Ahí te digo cómo, paso a paso.</p>}
    </div>
  )
}

export const Instalar = () => <div className="dia"><Arriba titulo="Ponla en tu teléfono" a="espacio" /><ComoInstalar /></div>
