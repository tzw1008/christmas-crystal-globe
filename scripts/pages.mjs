// Pages is populated only from the known public build outputs. Never copy
// arbitrary files, local previews, or the offline family edition into docs.
import { copyFileSync, mkdirSync, readFileSync, readdirSync, unlinkSync } from 'node:fs'
const assets = /^(?:index|great-vibes-latin-400-normal)-[\w-]{8}\.(js|css|woff2?)$/
const top = [
  '.nojekyll',
  'NOTICE.txt',
  'alps.jpg',
  'december.jpg',
  'spruce.glb.gz',
  'lodge.glb.gz',
  'village.glb.gz',
  'index.html',
]
const hashed = readdirSync('dist/assets').filter((n) => assets.test(n))
if (!hashed.some((n) => n.endsWith('.js')) || !hashed.some((n) => n.endsWith('.css')))
  throw Error('Build first')
const copy = [...top, ...hashed.map((f) => 'assets/' + f)]
for (const name of copy) {
  const buf = readFileSync('dist/' + name)
  if (
    buf.includes('data:audio/') ||
    buf.includes('data:image/jpeg;base64,') ||
    buf.includes('IMG_') ||
    buf.includes('private/JoJos')
  )
    throw Error('Private asset check failed')
  if (name.endsWith('.js') && !buf.includes('__PRIVATE_PORTRAIT__'))
    throw Error('Expected empty public frame')
  if (
    !name.endsWith('index.html') &&
    !name.startsWith('assets/') &&
    !buf.equals(readFileSync('public/' + name))
  )
    throw Error('Unexpected static asset')
}
mkdirSync('docs/assets', { recursive: true })
for (const name of readdirSync('docs/assets')) {
  if (assets.test(name) && !hashed.includes(name)) unlinkSync('docs/assets/' + name)
}
for (const name of copy) copyFileSync('dist/' + name, 'docs/' + name)
