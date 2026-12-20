import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'

export async function load(path: string) {
  // Keep the table geometry and its local lighting in sync across Pages updates.
  if (path.endsWith('.glb.gz') && path.startsWith('lodge.')) path += '?table=3'
  const result = await fetch(path).catch(() => fetch(path, { cache: 'reload' }))
  if (!result.ok) throw Error('Model unavailable: ' + result.status)
  let bytes = await result.arrayBuffer()
  if (new Uint8Array(bytes)[0] === 31) {
    const gz = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    bytes = await new Response(gz).arrayBuffer()
  }
  return (await new GLTFLoader().parseAsync(bytes, '')).scene
}
