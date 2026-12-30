import { TOTAL } from '../lib/estado'

type RGB = [number, number, number]
const mezcla = (a: RGB, b: RGB, t: number) => `rgb(${a.map((x, i) => Math.round(x + (b[i] - x) * t)).join(' ')})`

/** El paisaje se llena de luz a medida que avanza el recorrido. */
export function Paisaje({ vividos }: { vividos: number }) {
  const t = Math.min(1, vividos / TOTAL)
  const k = Math.sqrt(t) // los primeros días ya se notan
  const y = 246 - 150 * k
  return (
    <svg viewBox="0 0 300 380" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={mezcla([164, 190, 205], [206, 228, 238], k)} />
          <stop offset=".45" stopColor={mezcla([222, 217, 211], [233, 240, 238], k)} />
          <stop offset=".72" stopColor={mezcla([242, 217, 184], [252, 241, 217], k)} />
        </linearGradient>
        <radialGradient id="halo"><stop offset="0" stopColor="#FFF6DD" stopOpacity=".95" /><stop offset=".35" stopColor="#FBE7BB" stopOpacity=".55" /><stop offset="1" stopColor="#FBE7BB" stopOpacity="0" /></radialGradient>
        <linearGradient id="cerca" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={mezcla([137, 156, 132], [163, 184, 150], k)} /><stop offset="1" stopColor={mezcla([94, 115, 95], [122, 146, 116], k)} /></linearGradient>
      </defs>
      <rect width="300" height="380" fill="url(#cielo)" />
      <g fill="#fff" opacity={0.35 + 0.35 * k}><ellipse cx="66" cy="92" rx="46" ry="7" /><ellipse cx="96" cy="101" rx="38" ry="5" /><ellipse cx="236" cy="138" rx="50" ry="6" /></g>
      <circle className="halo" cx="150" cy={y} r={105 + 60 * k} fill="url(#halo)" />
      <circle cx="150" cy={y} r="23" fill="#FFF8E6" />
      <path d="M0 262 48 226 86 250 132 210 176 246 214 222 258 252 300 230V380H0Z" fill={mezcla([172, 186, 193], [196, 211, 215], k)} />
      <path d="M0 284C60 256 118 262 160 276S260 270 300 254V380H0Z" fill={mezcla([143, 163, 145], [175, 194, 168], k)} />
      <path d="M0 318C74 286 150 306 300 292V380H0Z" fill="url(#cerca)" />
      <path d="M126 380C132 350 170 338 158 320 150 307 163 302 168 297L173 297C171 303 163 308 172 320 186 340 172 352 178 380Z" fill="#F5E9CF" opacity=".85" />
    </svg>
  )
}

type Hojas = 'entornadas' | 'abiertas' | 'de-par-en-par'

export function Ventana({ vividos, hojas }: { vividos: number; hojas: Hojas }) {
  return (
    <div className={`ventana ${hojas}`} aria-hidden="true">
      <div className="vano">
        <Paisaje vividos={vividos} />
        <i className="parteluz" />
      </div>
      <i className="hoja izq" />
      <i className="hoja der" />
      <i className="alfeizar" />
    </div>
  )
}
