import * as T from 'three'

// Tileable density field shared by both stacks. Precompute the octaves once
// so that the translucent layers only need two texture lookups per fragment.
function vapourNoise() {
  const size = 128,
    bytes = new Uint8Array(size * size)
  let seed = 2512
  for (const n of [4, 8, 16, 32, 64]) {
    const grid = Float32Array.from({ length: n * n }, () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
      return seed / 4294967296
    })
    const sample = (x: number, y: number) => grid[(y % n) * n + (x % n)]
    const smooth = (u: number) => u * u * (3 - 2 * u)
    for (let j = 0; j < size * size; j++) {
      const u = ((j % size) * n) / size,
        v = (Math.floor(j / size) * n) / size
      const x = Math.floor(u),
        y = Math.floor(v)
      const row = (k: number) => T.MathUtils.lerp(sample(x, k), sample(x + 1, k), smooth(u - x))
      bytes[j] += Math.round((510 / n) * T.MathUtils.lerp(row(y), row(y + 1), smooth(v - y)))
    }
  }
  const map = new T.DataTexture(bytes, size, size, T.RedFormat)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.magFilter = map.minFilter = T.LinearFilter
  map.needsUpdate = true
  return map
}
export function chimneySmoke(house: T.Group) {
  const count = 30
  const origins = [],
    seeds = []
  for (const [id, origin] of [
    [0.976, 4.49, -0.786],
    [-0.699, 4.24, -1.142],
  ].entries()) {
    for (let i = 0; i < count; i++) {
      origins.push(...origin)
      seeds.push(i / count, id, i * 2.39996 + id * 1.8)
    }
  }
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(origins, 3))
  geo.setAttribute('seed', new T.Float32BufferAttribute(seeds, 3))
  const clock = { value: 0 },
    scale = { value: 1 }
  const material = new T.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { cloud: { value: vapourNoise() }, clock, scale },
    vertexShader: `
      uniform float clock,scale;
      attribute vec3 seed;
      varying vec4 flow;
      void main(){
        float id=seed.y;
        float u=fract(seed.x+clock*(.168+.016*id));
        float pulse=clock*1.36-u*7.4+id*2.7;
        float wind=.86+.18*sin(clock*.59-2.8*u);
        float radius=.024+.34*u*u+.118*u;
        vec3 p=position;
        p.y+=.032+u*(2.68-.23*id)+.09*u*sin(seed.z+pulse);
        p.xz-=vec2(1.34,.66)*pow(u,1.56)*wind;
        p.xz+=radius*vec2(sin(seed.z+pulse*.43),cos(seed.z-pulse*.42));
        p.x+=u*(.23*sin(pulse)+.094*cos(1.97*pulse));
        float width=.235+u*(1.18+.28*sin(seed.z+u*4.))+.52*u*u;
        vec4 eye=modelViewMatrix*vec4(p,1.);
        gl_Position=projectionMatrix*eye;
        gl_PointSize=clamp(width*scale/max(.1,-eye.z),1.,300.);
        flow=vec4(seed.z+clock*.21+u*1.76, u, .19*smoothstep(.0,.083,u)*pow(1.-u,1.35)*(.92+.24*sin(pulse)),seed.z);
      }`,
    fragmentShader: `
      uniform sampler2D cloud;
      uniform float clock;
      varying vec4 flow;
      void main(){
        vec2 uv=gl_PointCoord-.5;
        float c=cos(flow.x), s=sin(flow.x);
        vec2 q=mat2(c,s,-s,c)*uv+vec2(flow.w,.038*clock);
        float n=texture2D(cloud,q).r;
        float f=texture2D(cloud,q*1.9+vec2(n*.33,-clock*.055)).r;
        float d=length(uv)+.22*(n-.5)+.14*(f-.5);
        float a=flow.z*(1.-smoothstep(.045,.47,d))*(.54+f)* (1.-smoothstep(.40,.5,length(uv)));
        gl_FragColor=vec4(mix(vec3(.48,.46,.51),vec3(.59,.69,.89),smoothstep(.0,.45,flow.y)),a);
      }`,
  })
  material.addEventListener('dispose', () => material.uniforms.cloud.value.dispose())
  const plume = new T.Points(geo, material)
  plume.frustumCulled = false
  house.add(plume)
  return (t: number, pixels: number) => {
    clock.value = t
    scale.value = pixels
  }
}
