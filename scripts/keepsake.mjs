// Run locally only. Republish a display copy, never the camera original.
import { readFileSync, writeFileSync } from 'node:fs'
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto'
import assert from 'node:assert/strict'
const src = readFileSync('private/phone/portrait.jpg')
const pin = readFileSync('private/door.pin', 'utf8').trim()
assert.match(pin, /^\d{4}$/)
assert.equal(src.readUInt16BE(0), 0xffd8)
let i = 2
const chunks = [src.subarray(0, 2)]
while (i < src.length) {
  assert.equal(src[i], 255)
  const type = src[i + 1]
  if (type === 218) break
  const length = src.readUInt16BE(i + 2)
  assert.ok(length >= 2 && length + i + 2 <= src.length)
  // Permit JFIF and the colour profile, strip EXIF/GPS, IPTC, XMP, comments.
  if (
    type < 224 ||
    (type === 224 && src.toString('ascii', i + 4, i + 8) === 'JFIF') ||
    (type === 226 && src.toString('ascii', i + 4, i + 15) === 'ICC_PROFILE')
  )
    chunks.push(src.subarray(i, i + 2 + length))
  i += length + 2
}
assert.equal(src[i + 1], 218)
const photo = Buffer.concat([...chunks, src.subarray(i)])
for (const mark of ['Exif', 'Photoshop 3.0', 'GPSLatitude', 'GPSLongitude', 'ns.adobe.com/'])
  assert.ok(!photo.includes(mark))
const salt = randomBytes(16),
  iv = randomBytes(12)
const cipher = createCipheriv('aes-256-gcm', pbkdf2Sync(pin, salt, 600000, 32, 'sha256'), iv)
const content = Buffer.concat([cipher.update(photo), cipher.final(), cipher.getAuthTag()])
writeFileSync(
  'release/keepsake.json',
  JSON.stringify({
    salt: salt.toString('base64'),
    iv: iv.toString('base64'),
    bytes: content.toString('base64'),
    photoSize: photo.length,
    mime: '',
  }),
)
console.log('Stripped JPEG metadata, image bytes', photo.length)
