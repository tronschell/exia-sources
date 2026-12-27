import { readFile } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const FACES = [['torrentio', 50], ['mangadex', 40], ['comet', 40], ['mangafire', 40], ['shonen-jump-plus', 40]]
const W = 846
const H = 88

export async function button(count) {
  const { em, cap, glyphs } = JSON.parse(await readFile(new URL('scripts/letters.json', root), 'utf8'))
  const faces = await Promise.all(FACES.map(async ([id, size]) => [size, (await readFile(new URL(`assets/popular/${id}.webp`, root))).toString('base64')]))
  const scale = 30 / em
  const label = `Browse all ${count} sources`
  return (dark) => {
    const [fill, ink] = dark ? ['#fff', '#000'] : ['#000', '#fff']
    const teal = dark ? '#12B88F' : '#1FD1A5'
    let x = 0
    const text = [...label].map((letter) => {
      const [advance, path] = glyphs[letter]
      const at = x
      x += advance - em * 0.02
      return path ? `<path transform="translate(${Math.round(at)})" d="${path}"/>` : ''
    }).join('')
    const icons = faces.map(([size, data], i) => `<g transform="translate(${24 + i * 36} 24)"><circle cx="20" cy="20" r="22.5" fill="${fill}"/><circle cx="20" cy="20" r="20" fill="#fff"/><g clip-path="url(#c)"><image x="${20 - size / 2}" y="${20 - size / 2}" width="${size}" height="${size}" href="data:image/webp;base64,${data}"/></g></g>`).join('')
    const bars = Array.from({ length: 24 }, (_, i) => `<rect x="${628 + i * 5.5}" y="32" width="3.5" height="24" rx="1.75" style="animation-delay:${(i * 0.07).toFixed(2)}s"/>`).join('')
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${label}"><title>${label}</title><style>rect{transform-box:fill-box;transform-origin:center}.b rect{animation:w 2.6s ease-in-out infinite}@keyframes w{0%,45%,100%{transform:scaleY(1)}20%{transform:scaleY(1.6)}}@media(prefers-reduced-motion:reduce){.b rect{animation:none}}</style><clipPath id="c"><circle cx="20" cy="20" r="20"/></clipPath><rect width="${W}" height="${H}" rx="44" fill="${fill}"/>${icons}<g fill="${ink}" transform="translate(238 ${H / 2 + (cap * scale) / 2}) scale(${scale} ${-scale})">${text}</g><g class="b" fill="${teal}">${bars}</g><path d="M787 44h26m-10-10 10 10-10 10" fill="none" stroke="${ink}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>\n`
  }
}
