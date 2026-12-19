import * as T from 'three'
import { V, group, glow } from './craft'

// The glass cap is in lodge coordinates. The pedestal uses the same scale,
// tilt and local origin as the outside view, including the engraved ribbon.
export const tableCenter = V(-0.138, 0.89, 0.518)
const scale = 0.031
const front = 0.21
export const approach = V(
  Math.sin(front) * Math.cos(0.146),
  Math.sin(0.146),
  Math.cos(front) * Math.cos(0.146),
).multiplyScalar(scale * 28)

export function tableGlobe(room: T.Scene, asset: T.Group, pedestal: T.Scene, inset: T.Texture) {
  const body = group(room)
  const base = group(body, tableCenter.x, tableCenter.y - 3.16 * scale, tableCenter.z)
  base.rotation.y = front
  base.scale.setScalar(scale)
  base.add(pedestal.getObjectByName('Body')!.clone())

  const time = { value: 0 }
  const glass = new T.ShaderMaterial({
    uniforms: { inset: { value: inset }, center: { value: tableCenter }, time },
    vertexShader: `
      uniform vec3 center;
      varying vec3 eye,origin;
      void main(){
        origin=(modelViewMatrix*vec4(center,1.)).xyz;
        eye=(modelViewMatrix*vec4(position,1.)).xyz;
        gl_Position=projectionMatrix*vec4(eye,1.);
      }`,
    fragmentShader: `
      uniform sampler2D inset;
      uniform float time;
      varying vec3 eye,origin;
      void main(){
        vec3 forward=normalize(origin);
        vec3 right=normalize(cross(forward,vec3(0.,1.,0.)));
        vec3 up=cross(right,forward);
        vec3 ray=normalize(eye);
        vec2 p=vec2(dot(ray,right),dot(ray,up))*length(origin)/.217;
        float r=length(p);
        // Convert spherical ray distance to the main camera’s perspective.
        vec2 uv=.5+.5*p*sqrt(15./(16.-min(r*r,1.)));
        vec3 c=texture2D(inset,uv).rgb;
        // Independent falling snow and shifting window highlights.
        vec2 s=p*9.+vec2(.24*sin(1.7*time+4.*p.y),time*1.18);
        vec2 cell=floor(s);
        float n=fract(sin(dot(cell,vec2(45.27,17.36)))*4199.67);
        vec2 flake=fract(s)-.18-vec2(n,fract(n*7.))*.64;
        c+=vec3(.7,.84,1.)*exp(-dot(flake,flake)*260.)*smoothstep(.2,.8,n);
        vec2 glint=p-vec2(-.55+.07*sin(time),.74);
        c+=vec3(.74,.82,1.)*(.38+.25*sin(time*2.))*exp(-dot(glint,glint)*56.);
        c+=vec3(.52,.66,1.)*smoothstep(.935,1.,r);
        gl_FragColor=vec4(c,1.);
      }`,
  })
  for (const part of [...asset.children]) {
    if (!(part instanceof T.Mesh) || !part.name.startsWith('TableGlobe')) continue
    if (part.material.name === 'Crystal') {
      part.material = glass
      body.add(part)
    } else {
      // Blender's offline preview has its own simplified miniature.
      part.removeFromParent()
      part.geometry.dispose()
    }
  }
  const gleam = glow(
    body,
    tableCenter.x - 0.09,
    tableCenter.y + 0.155,
    tableCenter.z + 0.143,
    0.168,
    0.47,
    '#fff0cb',
  )
  return {
    body,
    tick(t: number) {
      time.value = t
      gleam.material.opacity = 0.13 + 0.63 * Math.pow(0.5 + 0.5 * Math.cos(t * 2.72), 6)
    },
  }
}
