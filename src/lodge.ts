import { tableGlobe } from './tableGlobe'
import * as T from 'three'
import { snowfield } from './field'
import { load } from './models'
import {
  batch,
  V,
  paint,
  rand,
  between,
  group,
  mesh,
  box,
  lamp,
  glow,
  star,
  ball,
  cyl,
  red,
  snow,
} from './craft'
import { christmasTree, woods, garland } from './pines'
import { presents } from './village'

function textile(kind: string) {
  const tex = paint(512, 512, (c) => {
    c.fillStyle = '#f6e9de'
    c.fillRect(0, 0, 512, 512)
    if (kind === 'stone') {
      for (let layer = 0; layer < 6; layer++) {
        const r = 64 / 2 ** layer
        for (let i = 0; i < 2.4e5 / (r * r); i++) {
          const x = rand() * 512,
            y = rand() * 512
          const grad = c.createRadialGradient(x, y, 0, x, y, r)
          grad.addColorStop(0, rand() < 0.5 ? '#302c3570' : '#ffeab738')
          grad.addColorStop(1, '#44424400')
          c.fillStyle = grad
          c.fillRect(x - r, y - r, r * 2, r * 2)
        }
      }
    }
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
    if (kind === 'weave') {
      for (let i = 0; i < 512; i += 4) {
        c.fillStyle = '#9c5d3628'
        c.fillRect(i, 0, 1, 512)
        c.fillRect(0, i, 512, 1)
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
        c.fillStyle = '#7a3836'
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
            for (let k = 0; k < 8; k++) {
              c.rotate(Math.PI / 4)
              c.fillStyle = (y + x) % 2 ? '#dea96c' : '#8d9b90'
              c.beginPath()
              c.ellipse(0, 17, 4.2, 9, 0, 0, Math.PI * 2)
              c.fill()
            }
            for (let j = 0; j < 4; j++) {
              c.strokeStyle = ['#c8835c', '#b95d40', '#e4be81', '#94a384'][j]
              c.lineWidth = 1.65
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
// A pair of woodcuts, painted from a shared mountain silhouette.
function prints(room: T.Scene) {
  for (const [j, x] of [-2.46, 2.85].entries()) {
    const map = paint(192, 288, (c) => {
      const sky = c.createLinearGradient(0, 0, 0, 238)
      sky.addColorStop(0, ['#485571', '#677082', '#8f7773', '#51647c'][j])
      sky.addColorStop(1, '#ffcd92')
      c.fillStyle = sky
      c.fillRect(0, 0, 192, 288)
      c.fillStyle = '#fff1c3'
      c.beginPath()
      c.arc(129 - 22 * j, 52 + 17 * j, 21, 0, Math.PI * 2)
      c.fill()
      for (let k = 0; k < 4; k++) {
        c.fillStyle = ['#bf9a85', '#77616a', '#474557', '#182e38'][k]
        c.beginPath()
        c.moveTo(0, 288)
        for (let i = 0; i <= 192; i++) {
          const u = (i + 192 * j) * 0.018 + k
          const h = 124 + k * 35 + 29 * Math.sin(u) + 15 * Math.cos(2 * u) + 5 * Math.sin(7 * u) + 3 * rand()
          c.lineTo(i, h)
          if (k > 1 && rand() < 0.16) {
            const size = between(12, 48) * (k - 1)
            c.lineTo(i + size * 0.14, h)
            for (let r = 0; r < 7; r++) {
              c.lineTo(i + size * (0.125 - r * 0.019), h - (r * size) / 7)
              c.lineTo(i + size * (0.057 - r * 0.009), h - ((r + 1) * size) / 7)
            }
            c.lineTo(i - size * 0.13, h)
          }
        }
        c.lineTo(192, 288)
        c.fill()
      }
      for (let i = 0; i < 185; i++) {
        c.fillStyle = '#ffe9cbb0'
        c.fillRect(192 * rand(), 288 * rand(), 1.85, 1.85)
      }
    })
    mesh(room, new T.PlaneGeometry(0.584, 0.909), new T.MeshStandardMaterial({ map }), x, 2.56, -4.336)
  }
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
  mesh(scene, new T.PlaneGeometry(1.18, 1.38), mat, 0, 1.008, -3.15).castShadow = false
  // Keep the convection effects on the GPU. Both streams share the fire clock.
  const steam = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    uniforms: { time },
    vertexShader: `varying vec2 st;
      void main(){
        st=uv;
        vec4 center=modelViewMatrix*vec4(0.,0.,0.,1.);
        center.xy+=position.xy;
        gl_Position=projectionMatrix*center;
      }`,
    fragmentShader: `uniform float time;varying vec2 st;
    void main(){
      float x=st.x-.5,y=st.y;
      float phase=time*1.32-9.*y;
      float swirl=x-(.025+.065*y)*sin(phase)-.062*cos(y*5.-time);
      float steam=exp(-swirl*swirl/(.001+y*.009))*(.67+.33*sin(phase*1.7));
      gl_FragColor=vec4(.91,.83,.76,.115*steam*smoothstep(.0,.11,y)*(1.-y));
    }`,
  })
  for (const s of [-1, 1]) {
    const wisp = mesh(
      scene,
      new T.PlaneGeometry(0.39, s === 1 ? 0.31 : 0.375),
      steam,
      s * 0.835 - 0.394,
      s === 1 ? 0.938 : 0.966,
      0.758 + s * 0.182,
    )
    wisp.castShadow = false
  }
  const motes = new T.BufferGeometry()
  const sparks = []
  for (let i = 0; i < 22; i++) sparks.push(between(-0.4, 0.4), rand(), rand())
  motes.setAttribute('position', new T.Float32BufferAttribute(sparks, 3))
  const ember = new T.ShaderMaterial({
    uniforms: { time },
    blending: T.AdditiveBlending,
    transparent: true,
    depthWrite: false,
    vertexShader: `uniform float time;varying float opacity;
    void main(){
      float t=fract(position.y+time*(.21+.27*position.z));
      vec3 p=vec3(position.x+.037*sin(position.y*25.+t*9.),.424+t*(.44+.42*position.z),-3.05);
      vec4 a=modelViewMatrix*vec4(p,1.);
      gl_Position=projectionMatrix*a;
      gl_PointSize=clamp(11./max(.1,-a.z),1.25,6.);
      opacity=(1.-t)*smoothstep(0.,.18,t);
    }`,
    fragmentShader: `varying float opacity;
    void main(){
      vec2 uv=gl_PointCoord-.5;
      gl_FragColor=vec4(3.,1.58,.34,opacity*exp(-12.*dot(uv,uv)));
    }`,
  })
  const embers = new T.Points(motes, ember)
  embers.frustumCulled = false
  scene.add(embers)
  const l = lamp(scene, 0, 0.71, -2.91, 5, 5.8, '#ff822a')
  const halo = glow(scene, 0, 0.697, -3.04, 2.44, 0.47, '#ff8023')
  return (t: number) => {
    time.value = t
    l.intensity = 5.05 + 0.53 * Math.sin(t * 8) + 0.335 * Math.sin(t * 17)
    halo.material.opacity = 0.095 * l.intensity
  }
}
export async function installExterior(world: T.Scene, house: T.Group, pedestal: T.Scene) {
  const models = await load('village.glb.gz')
  const timber = textile('wood'),
    stone = textile('stone')
  for (const item of [...models.children]) {
    if (item instanceof T.Mesh) {
      item.receiveShadow = true
      const m = item.material as T.MeshStandardMaterial
      if (m.name === 'Silk') {
        item.material = new T.MeshPhysicalMaterial({
          color: '#790f20',
          roughness: 0.64,
          sheen: 1,
          sheenColor: '#ec8159',
          sheenRoughness: 0.53,
          side: T.DoubleSide,
        })
      }
      if (m.name === 'Melt') {
        m.roughness = 0.105
        m.transparent = true
        m.opacity = 0.58
      }
      if (m.name === 'Glass') {
        m.emissive.set('#ffb557')
        m.emissiveIntensity = 1.16
      }
      if (['Oak', 'Cedar', 'Walnut', 'Honey', 'Sash'].includes(m.name)) {
        m.map = m.bumpMap = timber
        m.bumpScale = 0.011
      }
      if (m.name.startsWith('Slate') || m.name === 'Stucco') {
        m.map = m.bumpMap = stone
        m.bumpScale = 0.012
        m.color.multiplyScalar(m.name === 'Stucco' ? 1.52 : 1.17)
      }
      if (m.name === 'Field') snowfield(item)
      if (m.name === 'Basalt' || m.name === 'Granite') {
        m.map = m.bumpMap = stone
        m.bumpScale = 0.023
        m.roughness = 0.39
      }
      if (item.name.startsWith('Chalet')) item.castShadow = true
    }
    if (item.name.startsWith('Pedestal')) pedestal.getObjectByName('Body')!.add(item)
    else if (item.name.startsWith('Chalet')) house.add(item)
    else if (item.name.startsWith('Portal')) house.getObjectByName('Portal')!.add(item)
    else world.add(item)
  }
}
export async function cabin(
  exterior: T.Scene,
  sky: T.Object3D,
  small: boolean,
  pedestal: T.Scene,
  inset: T.Texture,
) {
  const room = new T.Scene(),
    asset = await load('lodge.glb.gz')
  room.add(asset, sky.clone())
  const globe = tableGlobe(room, asset, pedestal, inset)
  room.environment = exterior.environment
  room.environmentIntensity = 0.155
  const wood = textile('wood'),
    slate = textile('stone'),
    plaid = textile('Plaid'),
    rug = textile('Carpet'),
    fabric = textile('weave')
  const keepsake = group(room),
    cradle = group(room),
    mobile = group(cradle, 1.923, 1.952, 0.099),
    stone = group(room)
  const materials = new Set<T.MeshStandardMaterial>()
  for (const a of [...asset.children]) {
    if (!(a instanceof T.Mesh)) continue
    if (a.name.startsWith('Keepsake')) keepsake.add(a)
    if (a.name.startsWith('Hearth')) stone.add(a)
    if (a.name.startsWith('Cradle')) cradle.add(a)
    if (a.name.startsWith('Mobile')) mobile.attach(a)
    const m = a.material as T.MeshStandardMaterial
    a.receiveShadow = true
    a.castShadow = true
    if (materials.has(m)) continue
    materials.add(m)
    if (['Oak', 'Walnut', 'Bark', 'Honey', 'Maple'].includes(m.name)) {
      m.map = wood
      m.bumpMap = wood
      m.bumpScale = 0.006
      m.color.multiplyScalar(1.24)
      m.roughness = 0.73
    }
    if (m.name.startsWith('Slate')) {
      m.map = m.bumpMap = slate
      m.bumpScale = 0.017
      m.color.multiplyScalar(1.93)
    }
    if (['Linen', 'Curtain', 'Velvet', 'Wool', 'Plush', 'Flax'].includes(m.name)) {
      m.map = m.bumpMap = fabric
      m.bumpScale = 0.003
    }
    if (m.name === 'Holly') {
      m.roughness = 0.23
      m.metalness = 0.085
    }
    if (m.name === 'Rime') {
      m.roughness = 0.91
      m.emissive.set('#26232a')
    }
    if (m.name === 'Kraft') {
      m.color.set('#bd8052')
      m.map = m.bumpMap = paint(256, 256, (c) => {
        c.fillStyle = '#eeddd1'
        c.fillRect(0, 0, 256, 256)
        // Use a local grain pattern so the rest of the room keeps its random seed.
        for (let i = 0; i < 18500; i++) {
          c.fillStyle = i % 2 ? '#773c2535' : '#fff9de47'
          c.fillRect(
            ((i * 0.754877666) % 1) * 256,
            ((i * 0.569840296) % 1) * 256,
            1.3 + 1.1 * Math.cos(i),
            1.3,
          )
        }
      })
      m.map.wrapS = m.map.wrapT = T.RepeatWrapping
      m.roughness = 0.78
      m.bumpScale = 0.00026
      const uv = a.geometry.attributes.uv
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 9, uv.getY(i) * 9)
    }
    if (m.name === 'Satin') {
      m.side = T.DoubleSide
      m.roughness = 0.32
      m.metalness = 0.31
      m.bumpMap = fabric
      m.bumpScale = 0.00065
    }
    if (m.name === 'Rosewood') {
      m.map = m.bumpMap = wood
      m.bumpScale = 0.0022
      m.roughness = 0.37
    }
    if (m.name === 'Beeswax') {
      m.emissive.set('#ff8a1e')
      m.emissiveIntensity = 0.31
    }
    if (m.name === 'Crystal') {
      m.color.set('#ffac53')
      m.transparent = true
      m.opacity = 0.17
      m.depthWrite = false
      m.roughness = 0.17
      m.emissive.set('#ff7615')
      m.emissiveIntensity = 0.72
      if (m instanceof T.MeshPhysicalMaterial) m.transmission = 0
      a.castShadow = false
    }
    if (m.name === 'Maple') m.color.multiplyScalar(1.47)
    if (m.name === 'Wool') m.color.multiplyScalar(1.27)
    if (m.name === 'Shade') m.emissiveIntensity = 0.91
    if (m.name === 'Plaid') {
      m.color.set('#fff7ec')
      m.map = plaid
      m.bumpMap = fabric
      m.bumpScale = 0.003
    }
    if (m.name === 'Carpet') {
      m.roughness = 1
      m.map = rug
      m.color.set('#fff6ea')
      m.bumpMap = fabric
      m.bumpScale = 0.003
      const uv = a.geometry.attributes.uv,
        pos = a.geometry.attributes.position
      for (let i = 0; i < uv.count; i++)
        uv.setXY(i, 0.5 + (pos.getX(i) + 0.35) / 5.32, 0.5 + (pos.getZ(i) - 0.27) / 4.43)
    }
  }
  prints(room)
  garland(group(stone, 0, 3.141, -3.461), 0.576)
  garland(group(stone, 0, 2.043, -3.19), 0.51, true)
  const frame = group(keepsake, 2.81, 1.102, 0.517)
  frame.rotation.set(-0.065, -0.64, 0, 'YXZ')
  const imageSrc = '__PRIVATE_PORTRAIT__'
  let photo = imageSrc.startsWith('data:')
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
  function preparePortrait(photo: T.Texture) {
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
  }
  preparePortrait(photo)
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
  tree.g.position.set(1.974, 0, -3.028)
  tree.g.scale.setScalar(0.684)
  const gifts = presents(room)
  gifts.g.position.set(2.006, 0, -2.28)
  gifts.g.scale.setScalar(0.58)
  const outside = group(room),
    trees = new T.Scene()
  woods(trees)
  outside.add(...[...trees.children])
  outside.rotation.y = Math.PI / 2
  outside.position.set(-11.7, -0.17, 0)
  // Snowy gables beyond the glass, set well behind the foreground flakes.
  const siding = new T.MeshStandardMaterial({ color: '#4c3b3c' })
  const amber = new T.MeshBasicMaterial({ color: new T.Color(2.9, 1.13, 0.3) })
  for (const [x, z, angle] of [
    [-10.52, -10.49, 0.57],
    [-13.8, -3.6, 1.24],
    [-9.4, 3.5, 1.97],
  ]) {
    const hut = group(room, x, -0.34, z)
    hut.rotation.y = angle
    box(hut, siding, 0, 1, 0, 2.92, 2.1, 2.5)
    box(hut, siding, 0, 0.81, 1.28, 0.656, 1.48, 0.11)
    for (const sign of [-1, 1]) {
      box(hut, snow, sign * 0.36, 1.597, 1.52, 0.86, 0.14, 0.83, true).rotation.z = -sign * 0.4
      box(hut, siding, sign * 0.54, 0.8, 1.83, 0.07, 1.6, 0.07)
      box(hut, siding, sign * 0.87, 1.12, 1.29, 0.51, 0.05, 0.037)
      box(hut, snow, sign * 0.87, 0.78, 1.31, 0.626, 0.09, 0.124, true)
      for (let i = 0; i < 8; i++)
        ball(hut, amber, sign * (i * 0.209 + 0.101), 2.861 - i * 0.156, 1.571, 0.027)
    }
    for (const sign of [-1, 1]) {
      box(hut, snow, sign * 0.81, 2.48, 0, 2.12, 0.235, 3.16, true).rotation.z = -sign * 0.637
      for (let k = 0; k < 2; k++) box(hut, amber, sign * (0.76 + k * 0.23), 1.1, 1.256, 0.194, 0.55, 0.04)
      glow(hut, sign * 0.838, 1.12, 1.34, 1.31, 0.58)
    }
    box(hut, siding, 0, 2.04, 0, 1.66, 1.66, 2.48).rotation.z = 0.785
    box(hut, amber, 0, 2.39, 1.26, 0.34, 0.41, 0.04)
    box(hut, siding, 0.94, 2.695, -0.33, 0.325, 1.47, 0.31)
    batch(hut)
  }
  for (const z of [-5.7, 0.9]) glow(room, -6.3, 1.49, z, 1.08, 0.89)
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
  room.add(new T.HemisphereLight('#ffe4ca', '#b67654', 0.49))
  glow(room, 3.31, 2.451, -2.055, 0.99, 0.41, '#ff9a44')
  lamp(room, 3.31, 2.449, -2.055, 2.3, 4.22, '#ffaa58')
  for (let i = 0; i < 11; i++) {
    const x = (i - 5) * 0.31
    glow(room, x, 2.11 - 0.124 * Math.sin(3.7 * x) ** 2, -3.08, 0.32, 0.53, '#ffb252')
  }
  const lantern = glow(room, 0.261, 0.826, 0.429, 0.31, 0.71, '#ff8d24')
  const candle = lamp(room, 0.261, 0.826, 0.388, 0.022, 0.52, '#ff842d')
  for (const x of [-1.339, -1.087, 1.087, 1.339]) {
    glow(room, x, Math.abs(x) > 1.2 ? 2.525 : 2.398, -3.485, 0.74, 0.64, '#ffae50')
  }
  for (const x of [-0.94, 0.94]) glow(room, x, 0.536, -2.953, 0.786, 0.52, '#ffad5b')
  const key = new T.SpotLight('#ffd4a7', 40, 13, 1.13, 0.81, 1.7)
  key.position.set(-1.04, 4.39, 1.15)
  key.target.position.set(0, 0.35, -2)
  key.castShadow = true
  key.shadow.mapSize.setScalar(small ? 768 : 1536)
  key.shadow.normalBias = 0.007
  key.shadow.bias = -0.00016
  room.add(key, key.target)
  lamp(room, -3.68, 2.52, -1.49, 8, 6, '#a4ceff')
  lamp(room, -7, 4.21, -3.12, 95, 19, '#88baff')
  lamp(room, 3.18, 1.63, 0.284, 2.21, 4.7, '#ffbf73')
  lamp(room, 1.76, 1.79, -1.92, 0.77, 3.42)
  lamp(room, -0.276, 1.037, 0.771, 0.139, 0.78, '#ffb475')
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
    [-0.394, 0.545, 3.44, 2.19],
    [-2.87, -1.79, 2.62, 2.51],
    [3.02, -1.43, 2.43, 4.5],
    [2.03, -2.69, 2.96, 2.5],
    [3.02, 0.29, 1.71, 1.28],
    [1.923, 0.099, 1.88, 1.83],
    [0, -3.34, 5.4, 1.95],
  ]) {
    const spot = mesh(room, new T.PlaneGeometry(w, d), ao, x, 0.034, z)
    spot.rotation.x = -Math.PI / 2
    spot.castShadow = false
  }
  // Contact shadows on the serving tray are shorter than the room's shadow texels.
  const tray = group(room, -0.138, 0.696, 0.518)
  tray.rotation.y = 0.21
  for (const [x, z, w, d] of [
    [0, 0, 0.59, 0.55],
    [-0.438, -0.029, 0.26, 0.235],
    [-0.419, 0.106, 0.2, 0.16],
    [0.412, -0.045, 0.24, 0.22],
  ]) {
    const spot = mesh(tray, new T.PlaneGeometry(w, d), ao, x, 0, z)
    spot.rotation.x = -Math.PI / 2
  }
  // Broken reflections along the grain of the polished wood.
  const sheen = paint(128, 256, (c) => {
    const g = c.createRadialGradient(64, 0, 0, 64, 0, 64)
    g.addColorStop(0, '#ffdb85')
    g.addColorStop(0.29, '#ffa234ab')
    g.addColorStop(1, '#ff5c0300')
    c.scale(1, 4)
    c.fillStyle = g
    c.fillRect(0, 0, 128, 64)
    c.resetTransform()
    c.globalCompositeOperation = 'destination-out'
    for (let j = 0; j < 256; j++) {
      c.fillStyle = 'rgba(0,0,0,' + (0.45 + 0.27 * Math.sin(2.17 * j) + 0.17 * Math.cos(j * 0.24)) + ')'
      c.fillRect(0, j, 128, 1)
    }
  })
  const gleam = new T.MeshBasicMaterial({
    map: sheen,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
    opacity: 0.6,
  })
  const reflection = mesh(tray, new T.PlaneGeometry(0.17, 0.222), gleam, 0.412, 0.001, 0.114)
  reflection.rotation.x = -Math.PI / 2
  lamp(room, 0, 2.57, -2.74, 1.32, 3.56, '#ffbd71')
  lamp(room, -1.85, 3.16, -2.72, 3.62, 4.58, '#ffb473')
  const nightlight = lamp(cradle, 1.923, 1.484, 0.099, 0.42, 1.51, '#ffbf74')
  const flames = fire(room)
  const view = group(room)
  const pane = box(
    view,
    new T.MeshPhysicalMaterial({
      transparent: true,
      opacity: 0.058,
      color: '#9abbea',
      roughness: 0.76,
      clearcoat: 0,
      depthWrite: false,
    }),
    -3.958,
    1.894,
    -1.06,
    0.01,
    3.118,
    6.18,
  )
  pane.castShadow = false
  return {
    room,
    keepsake,
    globe: globe.body,
    cradle,
    stone,
    view,
    tree: tree.g,
    get photo() {
      return photo
    },
    async setPortrait(url: string) {
      const next = await new T.TextureLoader().loadAsync(url)
      preparePortrait(next)
      paper.uniforms.portrait.value = next
      photo.dispose()
      photo = next
    },
    tick(t: number) {
      const flutter = 1 + 0.07 * Math.sin(t * 6.7) + 0.03 * Math.sin(t * 13.1)
      lantern.material.opacity = 0.83 * flutter
      candle.intensity = 0.022 * flutter
      gleam.opacity = 0.6 * flutter
      globe.tick(t)
      mobile.rotation.y = 0.208 * Math.sin(t * 0.44)
      mobile.rotation.z = 0.039 * Math.sin(t * 0.68)
      nightlight.intensity = 0.39 + 0.052 * Math.sin(t * 1.2)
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
