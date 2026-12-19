import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs'
const file = (name) => readFileSync('dist/' + name, 'utf8')
const data = (name, type) => 'data:' + type + ';base64,' + readFileSync('dist/' + name).toString('base64')
const assets = readdirSync('dist/assets')
const get = (ext) => file('assets/' + assets.find((f) => f.endsWith(ext)))
let js = get('.js')
for (const path of ['alps.jpg', 'december.jpg', 'spruce.glb.gz', 'lodge.glb.gz', 'village.glb.gz']) {
  if (!js.includes(path)) throw Error('Missing ' + path)
  js = js.replaceAll(path, data(path, path.endsWith('.jpg') ? 'image/jpeg' : 'application/octet-stream'))
}
const css = get('.css').replace(
  /url\((?:\.\/)?([^()]+?\.woff2?)\)/g,
  (_, name) => 'url(' + data('assets/' + name, 'font/' + name.split('.').pop()) + ')',
)
const html = file('index.html')
  .replace(
    /<script type="module"[^>]*><\/script>/,
    () => '<script type="module">' + js.replaceAll('</script', '<\\/script') + '</script>',
  )
  .replace(/<link rel="stylesheet"[^>]*>/, () => '<style>' + css + '</style>')
  .replace('</body>', () => '<!--\n' + file('NOTICE.txt').replaceAll('--', '–') + '\n-->\n</body>')
if (html.includes('./assets/') || !html.includes('__PRIVATE_PORTRAIT__'))
  throw Error('Offline bundle validation failed')
if (process.argv.includes('--family')) {
  mkdirSync('private', { recursive: true, mode: 0o700 })
  const photo = readFileSync('private/family.jpg')
  let family = html.replace('__PRIVATE_PORTRAIT__', 'data:image/jpeg;base64,' + photo.toString('base64'))
  const local = readdirSync('private')
  if (local.includes('letter.txt')) {
    const paragraphs = readFileSync('private/letter.txt', 'utf8')
      .trim()
      .replaceAll('\r', '')
      .split(/\n\s*\n/)
    if (paragraphs.length < 3) throw Error('Letter needs a greeting, body and closing')
    const markup = paragraphs
      .map((part, i) => {
        const tag = i === 0 ? 'strong' : i === paragraphs.length - 1 ? 'em' : 'p'
        const lines = part
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replace(/[^，\n]+，?/g, (phrase) => (tag === 'p' ? '<span>' + phrase + '</span>' : phrase))
          .replaceAll('\n', '<br>')
        return '<' + tag + '>' + lines + '</' + tag + '>'
      })
      .join('\n')
    family = family.replace(
      /<article id="message">[\s\S]*?<\/article>/,
      () => '<article id="message" class="personal">' + markup + '</article>',
    )
  }
  for (const [stem, id] of [
    ['music', 'family-track'],
    ['cabin', 'cabin-track'],
  ]) {
    const tracks = local.filter((n) => n.toLowerCase() === stem + '.mp3' || n.toLowerCase() === stem + '.m4a')
    if (tracks.length > 1) throw Error('Keep only one recording for ' + stem)
    if (!tracks.length) continue
    const name = tracks[0]
    const mime = name.toLowerCase().endsWith('.mp3') ? 'audio/mpeg' : 'audio/mp4'
    const src = 'data:' + mime + ';base64,' + readFileSync('private/' + name).toString('base64')
    family = family.replace(
      '</body>',
      () => '<audio id="' + id + '" preload="none" loop src="' + src + '"></audio></body>',
    )
  }
  writeFileSync('private/JoJos-Winter.html', family, { mode: 0o600 })
} else writeFileSync('JoJos-Winter.html', html)
