import { readFileSync, writeFileSync, readdirSync, copyFileSync } from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { renderLetter } from './letter.mjs'

// Preserve the GLB layout and 32-bit accessors. Rounding positions to a
// fraction of a millimetre gives gzip more repeated bytes on the wire.
function pack(name) {
  const original = readFileSync('public/' + name)
  const glb = gunzipSync(original)
  assert.equal(glb.toString('ascii', 0, 4), 'glTF', name)
  assert.equal(glb.readUInt32LE(8), glb.length, name)
  const end = 20 + glb.readUInt32LE(12)
  const doc = JSON.parse(glb.toString('utf8', 20, end))
  assert.ok(!doc.images && doc.buffers.length === 1 && !doc.buffers[0].uri, name)
  const done = new Set()
  for (const mesh of doc.meshes)
    for (const { attributes } of mesh.primitives) {
      for (const [key, id] of Object.entries(attributes)) {
        const acc = doc.accessors[id],
          view = doc.bufferViews[acc.bufferView]
        if (done.has(id) || acc.componentType !== 5126 || acc.sparse || view.byteStride) continue
        const size = { VEC2: 2, VEC3: 3 }[acc.type]
        if (!size || !['POSITION', 'NORMAL', 'TEXCOORD_0'].includes(key)) continue
        const values = new Float32Array(
          glb.buffer,
          glb.byteOffset + end + 8 + (view.byteOffset || 0) + (acc.byteOffset || 0),
          acc.count * size,
        )
        const scale = key === 'POSITION' ? 8192 : 4096
        for (let k = 0; k < values.length; k++) {
          const axis = k % size
          // Keep accessor bounds exact and avoid moving vertices past the bounds.
          const min = acc.min?.[axis] ?? -Infinity,
            max = acc.max?.[axis] ?? Infinity
          if (values[k] !== Math.fround(min) && values[k] !== Math.fround(max)) {
            values[k] = Math.min(max, Math.max(min, Math.round(values[k] * scale) / scale))
          }
        }
        done.add(id)
      }
    }
  const packed = gzipSync(glb, { level: 9 })
  writeFileSync('dist/' + name, packed.length < original.length ? packed : original)
  console.log(name, original.length, '->', Math.min(original.length, packed.length))
}
for (const file of ['lodge.glb.gz', 'village.glb.gz', 'spruce.glb.gz']) pack(file)
const release = ['snow.mp3', 'hearth.mp3', 'keepsake.json']
for (const name of release) copyFileSync('release/' + name, 'dist/' + name)
const sealed = JSON.parse(readFileSync('dist/keepsake.json', 'utf8'))
assert.equal(sealed.mime, '')
assert.equal(Buffer.from(sealed.bytes, 'base64').length, sealed.photoSize + 16)
const article = renderLetter(readFileSync('release/letter.txt', 'utf8'))
const revision = process.env.GITHUB_SHA || 'local'
const page = readFileSync('dist/index.html', 'utf8')
  .replace(/<article id="message">[\s\S]*?<\/article>/, () => article)
  .replace('</head>', '<link rel="preload" href="./village.glb.gz" as="fetch" crossorigin></head>')
  .replace('</head>', '<meta name="revision" content="' + revision + '"></head>')
  .replace(
    '</body>',
    `<script type="application/json" id="door-config" data-mode="pages" data-src="./keepsake.json"></script>
    <audio id="family-track" loop preload="none" src="./snow.mp3"></audio>
    <audio id="cabin-track" loop preload="none" src="./hearth.mp3"></audio></body>`,
  )
assert.ok(page.includes(article) && page.includes('id="door-config"') && !/(?:src|href)="\//.test(page))
writeFileSync('dist/index.html', page)
const whitelist = new Set([
  '.nojekyll',
  'index.html',
  'NOTICE.txt',
  'alps.jpg',
  'december.jpg',
  'spruce.glb.gz',
  'village.glb.gz',
  'lodge.glb.gz',
  ...release,
])
for (const name of readdirSync('dist/assets')) {
  assert.match(name, /^(?:index|great-vibes-latin-400-normal)-[\w-]{8}\.(js|css|woff2?)$/)
  whitelist.add('assets/' + name)
}
let total = 0
for (const name of readdirSync('dist', { recursive: true })) {
  if (name === 'assets') continue
  assert.ok(whitelist.delete(name), 'Unapproved path ' + name)
  const bytes = readFileSync('dist/' + name)
  assert.ok(bytes.length < 25 * 1024 ** 2, name + ' exceeds project file budget')
  if (/\.(html|js|css)$/.test(name)) {
    for (const signature of [
      'data:audio/',
      'data:image/jpeg;base64,',
      'private/family',
      'IMG_7138',
      'door.pin',
      '126.net/',
    ]) {
      assert.ok(!bytes.includes(signature), 'Private source found in ' + name)
    }
  }
  total += bytes.length
}
assert.equal(whitelist.size, 0, 'Missing files ' + [...whitelist].join(', '))
console.log('Pages bundle verified', total, 'bytes', revision)
