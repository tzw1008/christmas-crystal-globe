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
 #ifdef RIBBON
 // Adapted from christmas-tree's baseR, jitR, baseY, jitY and animated theta.
 float u=position.x;
 float angle=u*6.283*4.17+time*.32;
 float k=sin(phase+time*1.4);
 float spread=pow(max(0.,sin(time*.58+u*2.)),5.)*.21+burst*1.4;
 float r=(1.-u)*1.04*(1.+.045*sin(time*1.65))+position.y*(1.+spread*3.)+spread*seed.y;
 p=vec3(r*cos(angle),u*3.38+.17+position.z+.033*k,r*sin(angle));
 alpha=(.77+.27*sin(phase*4.+time*3.))*seed.z;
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
 gl_FragColor=vec4(tint,alpha*(.54*exp(-r*15.)+1.4*exp(-r*68.)));
}
`
export function magic(world: T.Scene, small: boolean) {
  const g = group(world, 4.16, 0.04, -1.52),
    crown = star(g, 0, 3.715, 0, 0.26)
  const time = { value: 0 },
    scale = { value: 1 },
    burst = { value: 0 }
  function points(ribbon: boolean, n: number) {
    const geo = new T.BufferGeometry(),
      pos = [],
      seed = []
    const gaussian = () => Math.sqrt(-2 * Math.log(1 - rand())) * Math.cos(rand() * tau)
    for (let i = 0; i < n; i++) {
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
      defines: ribbon ? { RIBBON: 1 } : {},
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    })
    const obj = new T.Points(geo, mat)
    obj.frustumCulled = false
    ;(ribbon ? g : world).add(obj)
  }
  points(true, small ? 2300 : 4000)
  points(false, small ? 1450 : 2700)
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
