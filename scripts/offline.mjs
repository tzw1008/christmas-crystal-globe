import { renderLetter } from './letter.mjs'
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto'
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
  const local = readdirSync('private')
  const pin = local.includes('door.pin') ? readFileSync('private/door.pin', 'utf8').trim() : null
  if (pin !== null && !/^\d{4}$/.test(pin)) throw Error('Expected four digits in private/door.pin')
  let family = pin
    ? html
    : html.replace('__PRIVATE_PORTRAIT__', 'data:image/jpeg;base64,' + photo.toString('base64'))
  let cabin = Buffer.alloc(0),
    cabinMime = ''
  if (local.includes('letter.txt')) {
    family = family.replace(/<article id="message">[\s\S]*?<\/article>/, () =>
      renderLetter(readFileSync('private/letter.txt', 'utf8')),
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
    if (pin && stem === 'cabin') {
      cabin = readFileSync('private/' + name)
      cabinMime = mime
      family = family.replace('</body>', '<audio id="cabin-track" preload="none" loop></audio></body>')
      continue
    }
    const src = 'data:' + mime + ';base64,' + readFileSync('private/' + name).toString('base64')
    family = family.replace(
      '</body>',
      () => '<audio id="' + id + '" preload="none" loop src="' + src + '"></audio></body>',
    )
  }
  if (pin) {
    const salt = randomBytes(16),
      iv = randomBytes(12)
    const key = pbkdf2Sync(pin, salt, 600000, 32, 'sha256')
    const cipher = createCipheriv('aes-256-gcm', key, iv)
    const bytes = Buffer.concat([
      cipher.update(photo),
      cipher.update(cabin),
      cipher.final(),
      cipher.getAuthTag(),
    ])
    const contents = {
      salt: salt.toString('base64'),
      iv: iv.toString('base64'),
      bytes: bytes.toString('base64'),
      photoSize: photo.length,
      mime: cabinMime,
    }
    family = family.replace(
      '</body>',
      () =>
        '<script id="door-config" data-mode="offline" type="application/json">' +
        JSON.stringify(contents) +
        '</script></body>',
    )
  }
  writeFileSync('private/JoJos-Winter.html', family, { mode: 0o600 })
} else writeFileSync('JoJos-Winter.html', html)
