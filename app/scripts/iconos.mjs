// Genera los iconos de la app a partir del dibujo de la ventana.
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024"><defs><linearGradient id="c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#BFD7E1"/><stop offset=".5" stop-color="#EDEBE2"/><stop offset=".75" stop-color="#F8E3BC"/></linearGradient><radialGradient id="h"><stop offset="0" stop-color="#FFF3D2"/><stop offset="1" stop-color="#FBE7BB" stop-opacity="0"/></radialGradient><clipPath id="v"><path d="M292 800V462a220 220 0 0 1 440 0v338Z"/></clipPath></defs>
<rect width="1024" height="1024" fill="#F4EDE0"/><path d="M262 818V462a250 250 0 0 1 500 0v356Z" fill="#fff"/><g clip-path="url(#v)"><rect x="280" y="230" width="460" height="580" fill="url(#c)"/><circle cx="512" cy="540" r="210" fill="url(#h)"/><circle cx="512" cy="540" r="58" fill="#FFFAEC"/><path d="M280 640l80-62 70 44 90-70 90 64 60-38 80 50v190H280Z" fill="#A9BDC4"/><path d="M280 690c150-60 260-10 460-50v170H280Z" fill="#8FA38B"/><path d="M280 742c170-40 300 0 460-28v96H280Z" fill="#6C8269"/></g><path d="M502 236h20v570h-20zM284 508h456v20H284z" fill="#fff"/><rect x="226" y="806" width="572" height="34" rx="6" fill="#C9AE78"/></svg>`
mkdirSync('assets', { recursive: true })
for (const n of [192, 512]) await sharp(Buffer.from(svg)).resize(n, n).png().toFile(`public/icono-${n}.png`)
await sharp(Buffer.from(svg)).png().toFile('assets/icon.png')
