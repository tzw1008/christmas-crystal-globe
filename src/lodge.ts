import * as T from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { V, paint, rand, between, group, mesh, box, lamp, glow, star, ball, cyl, red, snow } from './craft'
import { christmasTree, woods } from './pines'
import { presents } from './village'

async function load(path: string) {
  const result = await fetch(path).catch(() => fetch(path, { cache: 'reload' }))
  if (!result.ok) throw Error('Model unavailable: ' + result.status)
  let bytes = await result.arrayBuffer()
  if (new Uint8Array(bytes)[0] === 31) {
    const gz = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
    bytes = await new Response(gz).arrayBuffer()
  }
  return (await new GLTFLoader().parseAsync(bytes, '')).scene
}
function textile(kind: string) {
  const tex = paint(512, 512, (c) => {
    c.fillStyle = '#f6e9de'
    c.fillRect(0, 0, 512, 512)
    if (kind === 'wood') {
      for (let i = 0; i < 1650; i++) {
        const y = rand() * 512
        c.beginPath()
        c.moveTo(0, y)
        c.bezierCurveTo(165, y + between(-6, 8), 321, y + between(-8, 6), 512, y)
        c.strokeStyle = 'rgba(83,24,6,' + rand() * 0.235 + ')'
        c.lineWidth = rand() * 1.9
        c.stroke()
      }
    }
    if (kind === 'Plaid' || kind === 'Carpet') {
      c.fillStyle = '#92282b'
      c.fillRect(0, 0, 512, 512)
      for (let d = 0; d < 2; d++) {
        c.translate(512, 0)
        c.rotate(Math.PI / 2)
        for (let i = 0; i < 512; i += 128) {
          c.fillStyle = '#280e18a2'
          c.fillRect(i, 0, 41, 512)
          c.fillStyle = '#ffe5b589'
          c.fillRect(i + 17, 0, 7, 512)
          c.fillRect(i + 77, 0, 2, 512)
          c.fillRect(i + 82, 0, 2, 512)
        }
      }
      if (kind === 'Carpet') {
        c.fillStyle = '#5b2431'
        c.fillRect(8, 8, 496, 496)
        for (let i = 0; i < 8; i++) {
          c.strokeStyle = i % 2 ? '#d39c70' : '#344253'
          c.lineWidth = i % 2 ? 3 : 5
          c.strokeRect(12 + i * 6, 12 + i * 6, 488 - i * 12, 488 - i * 12)
        }
        for (let y = 0; y < 7; y++)
          for (let x = 0; x < 7; x++) {
            c.save()
            c.translate(79 + x * 59, 79 + y * 59)
            c.rotate(Math.PI / 4)
            for (let j = 0; j < 4; j++) {
              c.strokeStyle = ['#c8835c', '#b95d40', '#e4be81', '#94a384'][j]
              c.lineWidth = 3
              c.strokeRect(-19 + j * 5, -19 + j * 5, 38 - j * 10, 38 - j * 10)
            }
            c.restore()
          }
      }
    }
    for (let j = 0; j < 60000; j++) {
      c.fillStyle = rand() < 0.5 ? '#fff4db22' : '#12071735'
      c.fillRect(rand() * 512, rand() * 512, 1.7, 1.7)
    }
  })
  tex.wrapS = tex.wrapT = T.RepeatWrapping
  return tex
}
function fire(scene: T.Scene) {
  const time = { value: 0 }
  const mat = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { time },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform float time;
 void main(){
  float y=st.y,x=st.x;
  float sum=0.;
  for(int i=0;i<9;i++){
   float f=float(i),k=time*4.+f*16.;
   float h=.32+.24*(1.-abs(f-4.)*.2)+.136*sin(k)+.14*sin(k*1.6);
   float u=y/h;
   float w=.045*(1.+sin(u*3.14))*(1.-smoothstep(.05,.93,u));
   float d=x-.133-.092*f-.047*u*sin(9.*u-k)-.023*sin(4.*u+k);
   sum+=exp(-d*d/(w*w+.00001))*max(0.,1.-u)*smoothstep(0.,.18,y);
  }
  gl_FragColor=vec4(1.7+sum*2.,.27+sum*.86,.03+sum*sum*.32,min(1.,sum*1.9));
 }`,
  })
  mesh(scene, new T.PlaneGeometry(1.18, 1.29), mat, 0, 0.958, -3.11).castShadow = false
  const l = lamp(scene, 0, 0.71, -2.91, 5, 5.8, '#ff822a')
  const halo = glow(scene, 0, 0.697, -3.04, 2.44, 0.47, '#ff8023')
  return (t: number) => {
    time.value = t
    l.intensity = 4.45 + 0.53 * Math.sin(t * 8) + 0.335 * Math.sin(t * 17)
    halo.material.opacity = 0.127 * l.intensity
  }
}
export async function installExterior(world: T.Scene, house: T.Group, pedestal: T.Scene) {
  const models = await load('village.glb.gz')
  for (const item of [...models.children]) {
    if (item.name.startsWith('Pedestal')) pedestal.getObjectByName('Body')!.add(item)
    else if (item.name.startsWith('Chalet')) house.add(item)
    else world.add(item)
  }
}
export async function cabin(exterior: T.Scene, sky: T.Object3D, small: boolean) {
  const room = new T.Scene(),
    asset = await load('lodge.glb.gz')
  room.add(asset, sky.clone())
  room.environment = exterior.environment
  room.environmentIntensity = 0.114
  const wood = textile('wood'),
    plaid = textile('Plaid'),
    rug = textile('Carpet'),
    fabric = textile('weave')
  const keepsake = group(room),
    stone = group(room)
  const materials = new Set<T.MeshStandardMaterial>()
  for (const a of [...asset.children]) {
    if (!(a instanceof T.Mesh)) continue
    if (a.name.startsWith('Keepsake')) keepsake.add(a)
    if (a.name.startsWith('Hearth')) stone.add(a)
    const m = a.material as T.MeshStandardMaterial
    a.receiveShadow = true
    a.castShadow = true
    if (materials.has(m)) continue
    materials.add(m)
    if (['Oak', 'Walnut', 'Bark', 'Honey'].includes(m.name)) {
      m.map = wood
      m.bumpMap = wood
      m.bumpScale = 0.003
    }
    if (m.name.startsWith('Slate') || ['Linen', 'Curtain', 'Velvet'].includes(m.name)) {
      m.map = m.bumpMap = fabric
      m.bumpScale = 0.003
    }
    if (m.name === 'Plaid') {
      m.color.set('#fff7ec')
      m.map = plaid
      m.bumpMap = fabric
      m.bumpScale = 0.003
    }
    if (m.name === 'Carpet') {
      m.map = rug
      m.color.set('#fff6ea')
      m.bumpMap = fabric
      m.bumpScale = 0.003
      const uv = a.geometry.attributes.uv,
        pos = a.geometry.attributes.position
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, 0.5 + pos.getX(i) / 4.65, 0.5 + (pos.getZ(i) - 0.096) / 3.71)
    }
  }
  const frame = group(keepsake, 2.81, 1.102, 0.827)
  frame.rotation.set(-0.065, -0.64, 0, 'YXZ')
  const imageSrc = '__PRIVATE_PORTRAIT__'
  const photo = imageSrc.startsWith('data:')
    ? await new T.TextureLoader().loadAsync(imageSrc)
    : paint(900, 600, (c) => {
        c.fillStyle = '#f3dbb6'
        c.fillRect(0, 0, 900, 600)
        c.textAlign = 'center'
        c.fillStyle = '#602724'
        c.font = '120px "Great Vibes"'
        c.fillText('JoJo’s Winter', 450, 302)
        c.font = '32px Georgia'
        c.fillText('C H R I S T M A S   ·   2 0 2 6', 450, 398)
      })
  if (photo.image.width > 2048) {
    const cv = document.createElement('canvas')
    cv.width = 2048
    cv.height = Math.round((2048 * photo.image.height) / photo.image.width)
    const c = cv.getContext('2d')!
    c.imageSmoothingQuality = 'high'
    c.drawImage(photo.image, 0, 0, cv.width, cv.height)
    photo.image = cv
  }
  photo.colorSpace = T.SRGBColorSpace
  photo.anisotropy = 8
  // Undo the display curve for the print only, preserving the original colours.
  const paper = new T.ShaderMaterial({
    uniforms: { portrait: { value: photo } },
    vertexShader: `varying vec2 st;void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `varying vec2 st;uniform sampler2D portrait;
 void main(){vec3 c=min(texture2D(portrait,st).rgb,vec3(.95));
 vec3 a=2.51-2.43*c,b=.03-.59*c;
 gl_FragColor=vec4((sqrt(b*b+.56*a*c)-b)/(1.76*a),1.);}`,
  })
  mesh(frame, new T.PlaneGeometry(0.634, 0.42267), paper, 0, 0, 0.002)
  const glass = new T.MeshPhysicalMaterial({
    color: '#ffe8c7',
    opacity: 0.048,
    transparent: true,
    depthWrite: false,
    metalness: 0.19,
    roughness: 0.135,
    clearcoat: 1,
  })
  mesh(frame, new T.PlaneGeometry(0.635, 0.424), glass, 0, 0, 0.008)
  const nut = group(frame, 0.337, 0.225, 0.055)
  star(nut, 0, 0, 0, 0.062)
  cyl(nut, red, -0.003, 0.068, 0, 0.04, 0.068, 0.13).rotation.z = 0.285
  ball(nut, snow, -0.015, 0.105, 0, 0.013)
  ball(nut, snow, 0.001, 0.043, 0, 0.043, 0.009, 0.025)
  const tree = christmasTree(room, true)
  tree.g.position.set(2.043, 0, -3.028)
  tree.g.scale.setScalar(0.578)
  const gifts = presents(room)
  gifts.g.position.set(2.006, 0, -2.28)
  gifts.g.scale.setScalar(0.58)
  const outside = group(room),
    trees = new T.Scene()
  woods(trees)
  outside.add(...[...trees.children])
  outside.rotation.y = Math.PI / 2
  outside.position.set(-11.7, -0.17, 0)
  const ground = box(room, snow, -16, -0.28, 0, 24, 0.28, 40)
  ground.receiveShadow = true
  const flakes = new T.BufferGeometry(),
    verts: number[] = []
  for (let i = 0; i < 950; i++) verts.push(between(-12, -4.15), rand() * 5, between(-7, 6))
  flakes.setAttribute('position', new T.Float32BufferAttribute(verts, 3))
  const drift = new T.Points(
    flakes,
    new T.PointsMaterial({ color: '#edf6ff', size: 0.039, opacity: 0.84, transparent: true }),
  )
  room.add(drift)
  room.add(new T.HemisphereLight('#ffc997', '#b67654', 0.55))
  const key = new T.SpotLight('#ffd19a', 42, 13, 1.13, 0.81, 1.7)
  key.position.set(-1.04, 4.39, 1.49)
  key.target.position.set(0, 0.35, -2)
  key.castShadow = true
  key.shadow.mapSize.setScalar(small ? 768 : 1536)
  key.shadow.normalBias = 0.007
  key.shadow.bias = -0.00016
  room.add(key, key.target)
  lamp(room, -3.63, 2.115, -0.26, 6, 6, '#94c5ff')
  lamp(room, -7, 4.21, 0.12, 36, 16, '#88baff')
  lamp(room, 3.18, 1.63, 0.594, 1.54, 4.7, '#ffbf73')
  lamp(room, 1.83, 1.56, -2.12, 1.93, 3.42)
  lamp(room, -0.25, 1.09, 0.18, 0.305, 2.4)
  const shade = paint(128, 128, (c) => {
    const g = c.createRadialGradient(64, 64, 0, 64, 64, 64)
    g.addColorStop(0, '#120708ea')
    g.addColorStop(0.48, '#1d0c08a9')
    g.addColorStop(1, '#2e121000')
    c.fillStyle = g
    c.fillRect(0, 0, 128, 128)
  })
  const ao = new T.MeshBasicMaterial({ map: shade, transparent: true, depthWrite: false })
  for (const [x, z, w, d] of [
    [0.03, 0.12, 3.44, 2.19],
    [-2.87, -1.79, 2.62, 2.51],
    [3.02, -1.43, 2.43, 4.5],
    [2.03, -2.69, 2.96, 2.5],
    [3.02, 0.61, 1.71, 1.28],
    [0, -3.34, 5.4, 1.95],
  ]) {
    const spot = mesh(room, new T.PlaneGeometry(w, d), ao, x, 0.034, z)
    spot.rotation.x = -Math.PI / 2
    spot.castShadow = false
  }
  const flames = fire(room)
  const view = group(room)
  const pane = box(
    view,
    new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.085,
      color: '#9abbea',
      roughness: 0.1,
      clearcoat: 0.6,
      depthWrite: false,
    }),
    -3.958,
    1.894,
    -0.308,
    0.01,
    3.118,
    4.68,
  )
  pane.castShadow = false
  return {
    room,
    keepsake,
    stone,
    view,
    tree: tree.g,
    photo,
    tick(t: number) {
      flames(t)
      tree.tick(t)
      const p = flakes.attributes.position
      for (let i = 0; i < p.count; i++)
        p.setY(i, (verts[i * 3 + 1] + 5 - ((t * (0.19 + (i % 7) * 0.038)) % 5)) % 5)
      p.needsUpdate = true
      if (key.shadow.map) key.shadow.autoUpdate = false
    },
  }
}
