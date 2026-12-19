import * as T from 'three'
import { rand, tau, group, star, between, lamp } from './craft'
const vertex = `
uniform float time,scale,burst;
attribute vec3 seed;
varying float alpha;
varying vec3 tint;
void main(){
 vec3 p=position;
 float phase=seed.y*6.283, size=seed.x;
 #ifdef BODY
 // The draft's cool base, green core and candlelit crown interleave at
 // varying heights. Each seed moves in a volume, even between the coils.
 float h=position.x;
 float angle=position.y+time*(.105+.063*h)+.09*sin(time*.73+phase);
 float shimmer=.5+.5*sin(phase*3.+time*(1.4+seed.z*2.));
 float shell=position.z;
 float r=(1.-h)*(.955+.071*sin(h*32.+angle*.8))*shell;
 r*=1.+.038*sin(time*1.65)+.055*cos(7.*angle+h*14.);
 r+=burst*(.34+seed.y*.94);
 p=vec3(r*cos(angle),.15+3.37*h+.029*sin(time+phase)+burst*(seed.z-.5)*.94,r*sin(angle));
 float u=h+.12*(seed.y-.5)+.038*sin(4.*angle+h*10.);
 vec3 blue=mix(vec3(.015,.051,.22),vec3(.33,.185,.64),seed.z*seed.z);
 vec3 fir=mix(vec3(.006,.103,.065),vec3(.084,.59,.36),seed.z*seed.z);
 tint=mix(blue,fir,smoothstep(.08,.37,u));
 tint=mix(tint,mix(vec3(.99,.48,.11),vec3(1.7,1.29,.74),seed.z),smoothstep(.64,.94,u));
 tint*=.66+.58*shimmer;
 alpha=.84;
 #ifdef JEWELS
 tint=seed.z<.17?vec3(1.4,.08,.23):seed.z<.32?vec3(.8,.3,1.65):
     seed.z<.57?vec3(1.9,1.14,.4):tint*2.7+vec3(.12,.18,.14);
 alpha=.21+.78*pow(shimmer,3.);
 #endif
 #elif defined(RIBBON)
 // Adapted from christmas-tree's baseR, jitR, baseY, jitY and animated theta.
 float u=position.x;
 float angle=u*6.283*4.17+time*.32;
 float k=sin(phase+time*1.4);
 float spread=pow(max(0.,sin(time*.58+u*2.)),5.)*.21+burst*1.4;
 float r=(1.-u)*1.04*(1.+.045*sin(time*1.65))+position.y*(1.+spread*3.)+spread*seed.y;
 p=vec3(r*cos(angle),u*3.38+.17+position.z+.033*k,r*sin(angle));
 alpha=(.58+.22*sin(phase*4.+time*3.))*seed.z;
 tint=mix(vec3(1.75,.54,.08),vec3(1.9,1.45,.69),seed.y);
 #else
 p.y=mod(p.y-time*(.265+.4*seed.y),10.);
 p.x+=.224*sin(time*.62+phase+p.y*.76);
 p.z+=.154*cos(time*.44+phase+p.x);
 alpha=(.44+.29*sin(phase+time*1.53))*smoothstep(0.,.21,p.y);
 tint=mix(vec3(.76,.85,1.),vec3(1.56,1.18,.78),seed.z);
 #endif
 vec4 view=modelViewMatrix*vec4(p,1.);
 gl_Position=projectionMatrix*view;
 gl_PointSize=clamp(scale*size/max(.5,-view.z),1.25,28.);
 alpha*=smoothstep(.26,1.6,-view.z);
}
`
const fragment = `
varying float alpha;
varying vec3 tint;
void main(){
 vec2 p=gl_PointCoord-.5;
 float r=dot(p,p);
 #if defined(BODY) && !defined(JEWELS)
 gl_FragColor=vec4(tint,alpha*(1.-smoothstep(.018,.225,r)));
 #else
 gl_FragColor=vec4(tint,alpha*(.54*exp(-r*15.)+1.4*exp(-r*68.)));
 #endif
}
`
export function magic(world: T.Scene, small: boolean) {
  const g = group(world, 4.16, 0.04, -1.52),
    crown = star(g, 0, 3.715, 0, 0.26)
  const time = { value: 0 },
    scale = { value: 1 },
    burst = { value: 0 }
  let state = 20261225
  const sample = () => (state = (Math.imul(1664525, state) + 1013904223) >>> 0) / 4294967296
  function points(kind: 'snow' | 'ribbon' | 'body' | 'jewels', n: number) {
    const ribbon = kind === 'ribbon',
      jewels = kind === 'jewels',
      body = kind === 'body' || jewels
    const geo = new T.BufferGeometry(),
      pos = [],
      seed = []
    const gaussian = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(rand() * tau)
    for (let i = 0; i < n; i++) {
      if (body) {
        const h = 1 - Math.pow(sample(), 0.56)
        pos.push(h, sample() * tau, jewels ? 0.86 + sample() * 0.28 : Math.sqrt(sample()) * 1.028)
        seed.push(
          (small ? 1.23 : 1) * (jewels ? 0.042 + 0.061 * sample() : 0.026 + 0.036 * sample()),
          sample(),
          sample(),
        )
        continue
      }
      const u = i / (n - 1),
        mist = rand() < 0.32
      if (ribbon) {
        pos.push(
          u,
          gaussian() * (0.03 + 0.05 * (1 - u)) * (mist ? 3.5 : 0.64),
          gaussian() * (0.006 + 0.01 * (1 - u)) * 3.38 * (mist ? 3 : 0.72),
        )
        seed.push(between(0.018, 0.081), rand(), mist ? 0.265 : 0.84)
      } else {
        pos.push(between(-9, 9), rand() * 10, between(-8, 6))
        seed.push(between(0.018, 0.081), rand(), rand())
      }
    }
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
    geo.setAttribute('seed', new T.Float32BufferAttribute(seed, 3))
    const mat = new T.ShaderMaterial({
      vertexShader: vertex,
      fragmentShader: fragment,
      uniforms: { time, scale, burst },
      defines: ribbon ? { RIBBON: 1 } : jewels ? { BODY: 1, JEWELS: 1 } : body ? { BODY: 1 } : {},
      transparent: true,
      depthWrite: false,
      blending: kind === 'body' ? T.NormalBlending : T.AdditiveBlending,
    })
    const obj = new T.Points(geo, mat)
    obj.frustumCulled = false
    obj.renderOrder = kind === 'body' ? -2 : jewels ? -1 : 0
    ;(kind === 'snow' ? world : g).add(obj)
  }
  points('body', small ? 6800 : 14200)
  points('jewels', small ? 720 : 1500)
  points('ribbon', small ? 2300 : 4000)
  points('snow', small ? 1450 : 2700)
  const base = lamp(g, 0, 0.68, 0, 1.3, 2.5)
  let start = -10
  return {
    g,
    scatter() {
      start = time.value
    },
    tick(t: number, pixels: number) {
      time.value = t
      scale.value = pixels
      burst.value = Math.sin(Math.min(1, (t - start) / 2.6) * Math.PI) ** 2
      crown.rotation.y = Math.sin(t * 0.59) * 0.58
      base.intensity = 1.4 + 0.42 * Math.sin(t * 1.8) + burst.value
    },
  }
}
