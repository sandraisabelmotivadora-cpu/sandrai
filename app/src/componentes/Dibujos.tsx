import type { ReactNode } from 'react'
import { DIAS_POR_PILAR } from '../lib/estado'
import { PILARES, type Pilar } from '../lib/tipos'

const Trazo = ({ children, className }: { children: ReactNode; className?: string }) => (
  <svg viewBox="0 0 24 24" className={`icono ${className ?? ''}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{children}</svg>
)

const DE_PILAR: Record<string, ReactNode> = {
  espiritualidad: <><path d="M12 9.5c2-1.900 2-3.700 0-6-2 2.300-2 4.100 0 6Z" /><path d="M8.500 12.500h7V20h-7zM5.500 20.500h13" /></>,
  mentalidad: <><path d="m3 19 6.500-11 4 6.500L16 11l5 8Z" /><circle cx="17" cy="5.500" r="1.800" /></>,
  belleza: <><circle cx="12" cy="8.500" r="1.700" />{[0, 72, 144, 216, 288].map(g => <ellipse key={g} cx="12" cy="4.300" rx="2.100" ry="2.500" transform={`rotate(${g} 12 8.500)`} />)}<path d="M12 15v6.500m0-2c1-2 2.500-2.800 4.500-2.800" /></>,
  abundancia: <><path d="M12 21.500V9" /><path d="M12 8c-1.800-1.700-1.800-3.600 0-5.500 1.800 1.900 1.800 3.800 0 5.500ZM12 13.500c-3 .1-4.600-1.300-5-4.200 3-.1 4.600 1.300 5 4.200Zm0 0c3 .1 4.600-1.300 5-4.200-3-.1-4.600 1.300-5 4.200Zm0 5.500c-3 .1-4.600-1.300-5-4.200 3-.1 4.600 1.300 5 4.200Zm0 0c3 .1 4.600-1.300 5-4.200-3-.1-4.600 1.300-5 4.200Z" /></>,
  todos: <path d="M3 9h18M5.500 9v11M18.500 9v11M9.500 9v7M14.500 9v7" />,
}
export const IconoPilar = ({ pilar }: { pilar: string }) => <Trazo className={`p-${pilar}`}>{DE_PILAR[pilar]}</Trazo>

const VARIOS: Record<string, ReactNode> = {
  inicio: <path d="M5 21V11a7 7 0 0 1 14 0v10ZM12 4v17M5 13h14" />,
  recorrido: <path d="M7 21c0-4 9-4 9-8.500S8 9 8 5.500 11 3 13 3M4.500 21h15" />,
  dimensiones: DE_PILAR.todos,
  diario: <path d="M12 6.500C10 5 7 4.500 3.500 5v13.500c3.500-.5 6.500 0 8.500 1.500 2-1.500 5-2 8.500-1.500V5C17 4.500 14 5 12 6.500Zm0 0V20" />,
  espacio: <path d="M12 20s-7.500-4.600-7.500-10A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 19.500 10c0 5.400-7.500 10-7.500 10Z" />,
  volver: <path d="m14.500 5-7 7 7 7" />,
  cerrar: <path d="m6 6 12 12M18 6 6 18" />,
  visto: <path d="m5 12.500 4.500 4.500L19 7.500" />,
  compartir: <path d="M12 15V3.500m-3.500 3L12 3l3.500 3.500M8 10H6v11h12V10h-2" />,
  puntos: <path strokeWidth="2.600" d="M5.500 12h.01M12 12h.01M18.500 12h.01" />,
  'puntos-pie': <path strokeWidth="2.600" d="M12 5.500v.01M12 12v.01M12 18.500v.01" />,
  seguir: <path d="m9.500 5 7 7-7 7" />,
}
export const Icono = ({ de, lleno }: { de: string; lleno?: boolean }) => <Trazo className={lleno ? 'lleno' : ''}>{VARIOS[de]}</Trazo>

/** La mesa: la vida que sostiene los pesos de la vida. Cada pata se llena con los días vividos de su pilar. */
export function Mesa({ por }: { por: Record<Pilar, number> }) {
  const x = [44, 116, 190, 262]
  return (
    <svg className="mesa" viewBox="0 0 320 190" role="img" aria-label={`Tu mesa. ${PILARES.map(p => `${p.nombre}: ${por[p.id]} de ${DIAS_POR_PILAR} días`).join('. ')}.`}>
      <ellipse cx="160" cy="180" rx="138" ry="6" fill="#E9DFCC" />
      <path d="M150 38c-4 0-7-4-6-10h32c1 6-2 10-6 10Z" fill="#fff" stroke="#C9AE78" />
      <path d="M143 27c2-11 32-11 34 0Z" fill="#D9BF8C" /><path d="M151 22l3 4m4-7 2 5m6-4 1 5" stroke="#FBF9F4" strokeWidth="1.500" />
      <path d="M212 38V23c0-2 12-2 12 0v15Z" fill="#D5E4EA" stroke="#A9C3CE" />
      <path d="M96 38h14l-2-10H98Z" fill="#fff" stroke="#C9AE78" /><path d="M103 28V13m0 6c-4 0-6-2-6-5m6 1c4 0 6-2 6-6" fill="none" stroke="#8FA38B" strokeWidth="1.600" strokeLinecap="round" />
      <rect x="18" y="38" width="284" height="13" rx="4" fill="#CDB48A" /><rect x="18" y="38" width="284" height="4" rx="2" fill="#E3D0AC" />
      {PILARES.map((p, i) => {
        const alto = 126 * Math.min(1, por[p.id] / DIAS_POR_PILAR)
        return <g key={p.id}><rect x={x[i]} y="51" width="14" height="128" rx="3" fill="#EFE6D5" /><rect className={`f-${p.id}`} x={x[i]} y={51 + 128 - alto} width="14" height={alto} rx="3" /></g>
      })}
    </svg>
  )
}
