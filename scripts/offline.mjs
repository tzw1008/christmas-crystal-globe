import { readFileSync, writeFileSync, readdirSync } from 'node:fs'

const file = (name) => readFileSync('dist/' + name, 'utf8')
const data = (name, type) => 'data:' + type + ';base64,' + readFileSync('dist/' + name).toString('base64')
const assets = readdirSync('dist/assets')
const get = (ext) => file('assets/' + assets.find((name) => name.endsWith(ext)))
let js = get('.js')
for (const image of ['alps.jpg', 'december.jpg']) {
  if (!js.includes(image)) throw new Error('Texture missing: ' + image)
  js = js.replaceAll(image, data(image, 'image/jpeg'))
}
// Inline the two fallback font formats emitted by Vite.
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
if (html.includes('./assets/')) throw Error('External asset remaining')
writeFileSync('Christmas-Crystal-Globe.html', html)
