import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { button } from './button.mjs'

const SITE = 'https://projectexia.com'
const link = (path, page) => `${SITE}/${path}?utm_source=github&utm_medium=listing&utm_campaign=${page}&utm_content=exia-sources`
const COLORS = { u: '#1FD1A5', s: '#F5A623', d: '#E5484D', n: '#8B8B8B' }
const root = new URL('../', import.meta.url)

const sources = JSON.parse(await readFile(new URL('sources.json', root), 'utf8'))
const response = await fetch(`${SITE}/api/find/status`)
if (!response.ok) throw new Error(`Status answered ${response.status}`)
const status = (await response.json()).sources

const listed = await fetch(`${SITE}/find/sources.json`)
if (!listed.ok) throw new Error(`Sources answered ${listed.status}`)
const draw = await button((await listed.json()).sources.length)
for (const theme of ['light', 'dark']) await writeFile(new URL(`assets/all-sources-${theme}.svg`, root), draw(theme === 'dark'))

const themed = (file, alt, height) =>
  `<picture><source media="(prefers-color-scheme: dark)" srcset="assets/${file}-dark.svg"><img src="assets/${file}-light.svg" height="${height}" alt="${alt}"></picture>`

const bars = (days) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="148" height="16" viewBox="0 0 148 16">${days
    .map((day, i) => `<rect x="${i * 5}" width="3" height="16" rx="1.5" fill="${COLORS[day] ?? COLORS.n}"${day === 'n' ? ' opacity=".35"' : ''}/>`)
    .join('')}</svg>\n`

const add = (source) => `https://link.projectexia.com/open/add?url=${encodeURIComponent(source.package)}`

await mkdir(new URL('assets/uptime/', root), { recursive: true })
const row = async (source) => {
  const now = status[source.id]
  await writeFile(new URL(`assets/uptime/${source.id}.svg`, root), bars(now?.days ?? Array(30).fill('n')))
  const percent = now?.up30 == null ? '' : ` ${now.up30}%`
  return `| <img src="assets/icons/${source.id}.webp" width="20" height="20" alt=""> | [**${source.name}**](${source.site}) | <img src="assets/uptime/${source.id}.svg" height="14" alt="Uptime">${percent} | <a href="${add(source)}">${themed('add', `Add ${source.name} to Exia`, 28)}</a> |`
}

const sections = []
for (const group of new Set(sources.map((source) => source.group))) {
  const rows = await Promise.all(sources.filter((source) => source.group === group).map(row))
  sections.push(`## ${group}\n\n| | Source<img src="assets/space.svg" width="370" height="1" alt=""> | Last 30 days<img src="assets/space.svg" width="110" height="1" alt=""> | |\n| :-: | :-- | :-- | :-: |\n${rows.join('\n')}`)
}

const copies = JSON.parse(await readFile(new URL('stremio.json', root), 'utf8'))
const readme = `<p align="center"><a href="${link('', 'home')}"><img src="assets/header.png" alt="Free sources for Project Exia"></a></p>

<p align="center">List of free webcomics, movies, music, radio and Stremio addons you can add to Project Exia</p>

<p align="center">
  <a href="${link('', 'home')}#download">${themed('get-exia', 'Get Exia', 36)}</a>
  <a href="${link('', 'home')}">${themed('website', 'Website', 36)}</a>
  <a href="https://discord.gg/6d5DN9DvUU">${themed('discord', 'Discord', 36)}</a>
</p>

<p align="center"><a href="${link('sources', 'sources')}"><picture><source media="(prefers-color-scheme: dark)" srcset="assets/all-sources-dark.svg"><img src="assets/all-sources-light.svg" width="846" alt="Browse all sources"></picture></a></p>

${sections.join('\n\n')}

## Get Exia

<a href="${link('', 'home')}#download"><img src="assets/exia.jpg" width="846" alt="Project Exia on iPhone, iPad, Mac and Apple TV"></a>

<a href="${link('', 'home')}#download">${themed('try-exia', 'Try Exia free', 88)}</a>

## Stremio addons

${copies.map((source) => `**${source.name}**\n\n\`\`\`\n${source.url}\n\`\`\``).join('\n\n')}

## Contribute

- [Suggest a source](../../issues/new?template=source.yml)
- [Make your own with the Exia Protocol](https://github.com/tronschell/exia-protocol)
- [Install sources in Exia](${link('guides/install-sources/', 'install-sources')})

## What gets listed

Only sources whose owners share their work for free. [Ask for a removal](../../issues/new?template=removal.yml).

## License

[CC0](LICENSE) for the list and scripts. Logos and pictures belong to their owners.
`
await writeFile(new URL('README.md', root), readme)
console.log(`${sources.length} sources`)
