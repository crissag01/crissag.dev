// Puts the rendered page inside #root so search engines and link previews
// see real content before JavaScript runs.
import { readFile, rm, writeFile } from 'node:fs/promises'
import { render } from '../dist-ssr/entry-server.js'

const pages = [
  ['dist/index.html', 'es'],
  ['dist/en/index.html', 'en'],
]

for (const [file, language] of pages) {
  const html = await readFile(file, 'utf8')
  const marker = '<div id="root"></div>'
  if (!html.includes(marker)) throw new Error(`${file}: #root not found`)
  await writeFile(file, html.replace(marker, () => `<div id="root">${render(language)}</div>`))
}

await rm('dist-ssr', { recursive: true, force: true })
