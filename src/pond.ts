import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { ball, batch, between, group, snow, tau } from './craft'

const shader = {
  uniforms: {
    color: { value: null },
    textureMatrix: { value: null },
    tDiffuse: { value: null },
    clock: { value: 0 },
  },
  vertexShader: `
 uniform mat4 textureMatrix;
 varying vec4 reflected;
 varying vec2 st;
 void main(){
  st=position.xy;
  reflected=textureMatrix*vec4(position,1.);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`,
  fragmentShader: `
 uniform sampler2D tDiffuse;
 uniform float clock;
 varying vec4 reflected;
 varying vec2 st;
 void main(){
  vec2 uv=reflected.xy/reflected.w;
  float ripples=sin(st.y*118.+sin(15.*st.x+clock)+clock)*.0028+sin(247.*st.y-7.*st.x+clock)*.0019;
  vec3 image=texture2D(tDiffuse,uv+vec2(ripples*.36,ripples)).rgb;
  vec3 c=mix(vec3(.015,.063,.153),image,.5);
  c+=vec3(.08,.16,.25)*smoothstep(.69,1.,length(st))+.014*vec3(ripples*126.);
  gl_FragColor=vec4(c,1.);
 }`,
}
export function pond(world: T.Scene, hdr: boolean) {
  const shore = group(world, 2.11, 0.015, 4.296)
  const geo = new T.CircleGeometry(1, 70)
  const water = hdr
    ? new Reflector(geo, { textureWidth: 640, textureHeight: 400, multisample: 0, shader, clipBias: 0.002 })
    : new T.Mesh(geo, new T.MeshStandardMaterial({ color: '#385888', metalness: 0.56, roughness: 0.14 }))
  water.rotation.x = -Math.PI / 2
  water.scale.set(1.92, 1.26, 1)
  shore.add(water)
  const bank = group(shore)
  for (let i = 0; i < 56; i++) {
    const a = (tau * i) / 56
    ball(
      bank,
      snow,
      1.89 * Math.sin(a),
      -0.062,
      1.24 * Math.cos(a),
      between(0.23, 0.405),
      between(0.121, 0.225),
      between(0.18, 0.31),
    )
  }
  batch(bank)
  if (water instanceof Reflector) {
    const render = water.onBeforeRender
    let n = 0
    water.onBeforeRender = function (...args) {
      if (n++ % 2 === 0) render.apply(water, args)
    }
  }
  return {
    tick(t: number) {
      if (water.material instanceof T.ShaderMaterial) water.material.uniforms.clock.value = t * 0.86
    },
    dispose() {
      if (water instanceof Reflector) water.getRenderTarget().dispose()
    },
  }
}
