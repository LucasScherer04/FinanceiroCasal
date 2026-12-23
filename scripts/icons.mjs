// Gera os PNGs do app a partir de public/icon.svg. Rode com: npm run icons
import { readFile } from 'node:fs/promises'
import sharp from 'sharp'

const svg = await readFile('public/icon.svg', 'utf8')

// iPhone e Android recortam o ícone sozinhos: o verde precisa ir até a borda,
// sem cantos arredondados nem margem (senão o sistema mostra uma moldura branca).
const [, head, art] = svg.match(/^([\s\S]*?<rect width="512" height="512") rx="116" fill="url\(#bg\)"\/>\s*<circle[^>]*\/>([\s\S]*)<\/svg>/) ?? []
if (!head) throw new Error('public/icon.svg mudou de formato; ajuste scripts/icons.mjs')
// a casinha ocupa de y=123 a y=418 no desenho; (256, 270) é o centro dela
const fullBleed = (scale) =>
  `${head} fill="url(#bg)"/><g transform="translate(256 256) scale(${scale}) translate(-256 -270)">${art}</g></svg>`

const render = (source, size, file) =>
  sharp(Buffer.from(source), { density: 288 }).resize(size, size).png({ compressionLevel: 9 }).toFile(`public/${file}`)

await Promise.all([
  render(fullBleed(1), 180, 'apple-touch-icon-180x180.png'),
  render(fullBleed(0.84), 512, 'maskable-icon-512x512.png'), // folga para o corte redondo do Android
  ...[64, 192, 512].map((s) => render(svg, s, `pwa-${s}x${s}.png`)),
])
