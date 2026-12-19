import * as T from 'three'
import { Reflector } from 'three/addons/objects/Reflector.js'
import { group } from './craft'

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
 float hash(vec2 p){
  vec3 v=fract(p.xyx*vec3(.1031,.103,.0973));
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
 }
 float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
  vec2 p=st*vec2(2.055,1.361);
  float eddy=noise(p*3.1+clock*.082);
  vec2 flow=p+vec2(.017,.019)*eddy;
  float wave=noise(flow*vec2(6.,28.)-vec2(clock*.19,clock*.65))-.5;
  float fine=noise(flow*vec2(19.,73.)+vec2(clock*.5,clock*.34))-.5;
  vec2 ripple=vec2(.009*wave+.004*fine,.031*wave+.012*fine+.008*(eddy-.5));
  float shore=length(p/vec2(1.919,1.233))+.08*(noise(p*10.)-.5);
  vec3 deep=mix(vec3(.023,.082,.156),vec3(.046,.181,.264),eddy*.69+wave*.17);
  #ifdef STILL
  // Project the reflected rays against actual lights, without rendering
  // the village twice. Angular alignment tracks the eye during an orbit.
  vec3 surface=vec3(2.151+p.x,.029,3.677-p.y);
  vec3 ray=reflect(normalize(surface-cameraPosition),vec3(0.,1.,0.));
  vec3 image=vec3(.037,.07,.124)+.038*noise(p*4.);
  vec3 bulbs[6]=vec3[6](vec3(.36,.198,1.672),vec3(1.653,.163,2.098),vec3(2.636,.207,1.544),
     vec3(1.49,1.86,.18),vec3(4.16,1.97,-1.52),vec3(5.219,1.37,-.363));
  for(int j=0;j<6;j++){
    vec3 light=normalize(bulbs[j]-surface);
    float dx=light.x*ray.z-light.z*ray.x+ripple.x*3.;
    float dy=light.y-ray.y+ripple.y*2.;
    float streak=exp(-abs(dx)*65.-dy*dy*13.)*max(0.,dot(light,ray));
    image+=vec3(2.36,1.19,.36)*streak*(.73+wave+.77*fine);
  }
  #else
  vec2 uv=reflected.xy/reflected.w+ripple;
  vec2 blur=vec2(.0014,.0042+abs(wave)*.015);
  vec3 image=texture2D(tDiffuse,uv).rgb*.4;
  image+=.21*(texture2D(tDiffuse,uv+blur).rgb+texture2D(tDiffuse,uv-blur).rgb);
  image+=.09*(texture2D(tDiffuse,uv+blur*2.).rgb+texture2D(tDiffuse,uv-blur*2.).rgb);
  #endif
  image=image/(1.+.38*image);
  float frost=smoothstep(.695,.95,shore+.07*fine);
  vec3 c=mix(deep,image,.53+.13*wave-.19*frost);
  c+=vec3(.153,.24,.32)*frost*(.54+eddy*.44);
  c+=vec3(.26,.37,.49)*smoothstep(.66,.99,shore)*smoothstep(.67,.91,noise(p*42.));
  gl_FragColor=vec4(c,1.);
 }`,
}
export function pond(world: T.Scene, hdr: boolean) {
  const shore = group(world, 2.151, 0.029, 3.677)
  const geo = new T.CircleGeometry(1, 70)
  const water = hdr
    ? new Reflector(geo, { textureWidth: 640, textureHeight: 400, multisample: 0, shader, clipBias: 0.002 })
    : new T.Mesh(
        geo,
        new T.ShaderMaterial({
          ...shader,
          defines: { STILL: 1 },
          uniforms: { clock: { value: 0 }, textureMatrix: { value: new T.Matrix4() } },
        }),
      )
  water.rotation.x = -Math.PI / 2
  water.scale.set(2.055, 1.361, 1)
  shore.add(water)
  if (water instanceof Reflector) {
    const render = water.onBeforeRender
    let n = 0
    water.onBeforeRender = function (...args) {
      if (n++ % 2 === 0) render.apply(water, args)
    }
  }
  return {
    shore,
    tick(t: number) {
      if (water.material instanceof T.ShaderMaterial) water.material.uniforms.clock.value = t * 0.86
    },
    dispose() {
      if (water instanceof Reflector) water.getRenderTarget().dispose()
    },
  }
}
