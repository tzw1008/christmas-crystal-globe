import * as T from 'three'
import { paint, V } from './craft'
import { stand } from './base'
const vs = `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`
const sky = `
uniform sampler2D alps;
uniform float outside;
varying vec3 dir;
void main(){
 vec3 d=normalize(dir);
 float u=.506+atan(d.x,-d.z)*.318;
 float v=.263+asin(d.y)*mix(.795,1.66,outside)+outside*.32;
 vec3 c=texture2D(alps,vec2(u,v)).rgb;
 gl_FragColor=vec4(c*vec3(.51,.44,.46)+vec3(.003,.006,.012),1.);
}`
const blur = `
varying vec2 v;
uniform sampler2D src;
uniform vec2 delta;
uniform float first;
vec3 sampleLight(vec2 uv){
 vec3 c=texture2D(src,uv).rgb;
 return c*mix(1.,smoothstep(.69,1.45,max(c.r,max(c.g,c.b))),first);
}
void main(){
 vec3 c=sampleLight(v)*.227;
 for(int i=1;i<=3;i++){
  float k=float(i);
  vec2 p=delta*(k*1.56-.2);
  c+=(sampleLight(v+p)+sampleLight(v-p))*(i==1?.25:i==2?.111:.0255);
 }
 gl_FragColor=vec4(c,1.);
}`
const compose = `
varying vec2 v;
uniform sampler2D world,depth,base,room,bloom;
uniform float threshold;
uniform float time,aspect,radius,outer,flash,zoom,focus,aperture;
uniform vec2 px;
float sat(float x){return clamp(x,0.,1.);}
vec3 tonemap(vec3 c){
 c=max(vec3(0.),c);
 return clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
}
vec3 village(vec2 uv,vec2 disp){
 vec3 c=texture2D(world,uv).rgb;
 float d=.035/(1.-texture2D(depth,uv).r*(1.-.035/100.));
 float coc=sat(abs(1.-focus/d)*aperture);
 if(coc>.05){
  vec2 s=px*coc*2.4;
  for(int i=0;i<6;i++){
   float a=float(i)*1.047;
   c+=texture2D(world,uv+s*vec2(cos(a),sin(a))).rgb;
  }
  c/=7.;
 }
 if(outer>0.||flash>0.){
  c.r=mix(c.r,texture2D(world,uv+disp).r,.72);
  c.b=mix(c.b,texture2D(world,uv-disp).b,.72);
 }
 if(flash>.001){
  vec3 rays=vec3(0.);
  for(int i=0;i<8;i++)rays+=texture2D(world,uv+(uv-.5)*float(i)*flash*.018).rgb;
  c=mix(c,rays*.125,flash*smoothstep(.04,.52,length(uv-.5)));
 }
 return c+texture2D(bloom,uv).rgb*.326;
}
float streak(vec2 p,float angle,float len,float width){
 float a=atan(p.y,p.x)-angle;
 float t=a/len;
 float r=length(p)-.872+.038*t*t;
 return exp(-pow(abs(t),4.)-pow(abs(r/width),2.));
}
void main(){
 vec2 loc=v-vec2(0.,.044*outer*(1.-smoothstep(.38,.5,radius)));
 vec2 q=(loc-.5)*vec2(aspect,1.);
 vec2 p=q/radius;
 float r=length(p),r2=min(r*r,1.);
 vec3 c;
 if(outer>0.){
  vec2 tableUV=(v-.5)*vec2(min(1.,aspect/1.777),min(1.,1.777/aspect))/zoom+.5;
  tableUV.y+=min(0.,radius-.39)*.53;
  vec3 desk=texture2D(room,tableUV).rgb*.78;
  // Sparse drifting points of reflected candlelight in the foreground.
  vec2 cell=q*8.+vec2(.25*sin(time*.22+q.y*5.),-time*.078);
  vec2 id=floor(cell);
  float seed=fract(sin(dot(id,vec2(12.98,71.2)))*8151.51);
  float d=length(fract(cell)-vec2(.23+.58*seed,.5+.29*sin(seed*61.)));
  desk+=vec3(1.,.61,.26)*step(.53,seed)*(.54+.45*sin(time*1.24+seed*87.))*(.56*exp(-d*d*1660.)+.08*exp(-d*d*106.));
  vec2 floorP=(p-vec2(0.,-1.124))*vec2(1.,6.9);
  desk*=.97-.91*(1.-smoothstep(.68,1.27,length(floorP)));
  desk+=vec3(.12,.057,.015)*exp(-18.*p.x*p.x-140.*pow(abs(p.y+1.15),2.));
  desk+=vec3(.043,.057,.096)*exp(-19.*abs(r-1.));
  float nz=sqrt(max(0.,1.-r2));
  vec3 normal=normalize(vec3(p,nz));
  float fresnel=.025+.975*pow(1.-nz,3.);
  float bend=.074+.065*pow(r2,3.);
  vec2 uv=.5+(loc-.5)*(1.-bend*outer);
  c=village(uv,(v-.5)*(.012*pow(r2,4.)+.032*flash));
  vec3 refl=reflect(vec3(0.,0.,-1.),normal);
  vec2 offset=vec2(.035*sin(time*.232),0.);
  vec3 env=texture2D(room,.5+refl.xy*.46+offset).rgb;
  float rim=exp(-abs(1.-r)*85.)+.45*exp(-abs(.974-r)*185.);
  vec2 k=p+offset*.24;
  vec3 highlights=vec3(.45,.72,1.)*(streak(k,2.32,.32,.033)*2.1+streak(k,2.32,.58,.14)*.224+streak(k,1.56,.46,.014)*.54);
  highlights+=vec3(1.,.71,.46)*(streak(k,.61,.244,.026)*2.45+streak(k,.61,.36,.129)*.32+streak(k,-.03,.12,.019)*1.28);
  highlights+=vec3(.45,.62,1.)*streak(k,-2.93,.26,.024)*.92;
  c=mix(c,env*1.45+vec3(.08,.13,.22),fresnel*.82*outer);
  c+=outer*(highlights+rim*(mix(vec3(1.,.58,.3),vec3(.41,.644,1.),sat(p.y+.46))+.51*env)+env*.056);
  vec4 b=texture2D(base,loc);
  c=mix(desk,c,1.-smoothstep(.997,1.004,r));
  c=mix(c,b.rgb,b.a);
 }else c=village(v,(v-.5)*.018*flash);
 c+=vec3(.49,.66,1.)*flash*(.112+dot(q,q)*1.7);
 c*=1.-.34*smoothstep(.2,.795,length(v-.5));
 gl_FragColor=vec4(mix(tonemap(c*.88),vec3(1.,.765,.42),threshold),1.);
 #include <colorspace_fragment>
}`
async function texture(path: string, color: string) {
  try {
    const tex = await new T.TextureLoader().loadAsync(path)
    tex.colorSpace = T.SRGBColorSpace
    return tex
  } catch {
    return paint(8, 8, (c) => {
      c.fillStyle = color
      c.fillRect(0, 0, 8, 8)
    })
  }
}
export async function lens(
  renderer: T.WebGLRenderer,
  world: T.Scene,
  camera: T.PerspectiveCamera,
  small: boolean,
) {
  const [room, alps] = await Promise.all([
    texture('december.jpg', '#261a24'),
    texture('alps.jpg', '#192b50'),
    document.fonts.load('64px "Great Vibes"').catch(() => {}),
  ])
  alps.wrapS = T.MirroredRepeatWrapping
  const pedestal = stand(),
    outside = { value: 1 }
  const skyMat = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { alps: { value: alps }, outside },
    fragmentShader: sky,
    vertexShader: `
 varying vec3 dir;
 void main(){dir=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}`,
  })
  const dome = new T.Mesh(new T.SphereGeometry(74, 40, 20), skyMat)
  dome.frustumCulled = false
  dome.renderOrder = -1
  world.add(dome)
  const hdr = renderer.extensions.has('EXT_color_buffer_float')
  const target = (depth = true) =>
    new T.WebGLRenderTarget(1, 1, { type: hdr ? T.HalfFloatType : T.UnsignedByteType, depthBuffer: depth })
  const image = target(),
    base = target(),
    ping = target(false),
    pong = target(false)
  image.depthTexture = new T.DepthTexture(1, 1)
  const uniforms = {
    threshold: { value: 0 },
    room: { value: room },
    world: { value: image.texture },
    depth: { value: image.depthTexture },
    base: { value: base.texture },
    bloom: { value: pong.texture },
    aspect: { value: 1 },
    time: { value: 0 },
    radius: { value: 1 },
    flash: { value: 0 },
    outer: outside,
    zoom: { value: 1 },
    px: { value: new T.Vector2() },
    focus: { value: 6 },
    aperture: { value: 0 },
  }
  const scene = new T.Scene(),
    ortho = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const composite = new T.ShaderMaterial({ uniforms, vertexShader: vs, fragmentShader: compose })
  const taps = { src: { value: image.texture }, delta: { value: new T.Vector2() }, first: { value: 1 } }
  const diffuse = new T.ShaderMaterial({ uniforms: taps, vertexShader: vs, fragmentShader: blur })
  const screen = new T.Mesh(new T.PlaneGeometry(2, 2), composite)
  screen.frustumCulled = false
  scene.add(screen)
  let cached = ''
  return {
    pedestal,
    dome,
    resize(w: number, h: number) {
      cached = ''
      image.setSize(w, h)
      base.setSize(w, h)
      const factor = small ? 5 : 4
      ping.setSize(Math.ceil(w / factor), Math.ceil(h / factor))
      pong.setSize(ping.width, ping.height)
      uniforms.aspect.value = w / h
      uniforms.px.value.set(1 / w, 1 / h)
    },
    render(
      t: number,
      outer: number,
      flash: number,
      zoom: number,
      focus: number,
      aperture: number,
      active = world,
      threshold = 0,
    ) {
      const u = uniforms
      outside.value = outer
      u.time.value = t
      u.threshold.value = threshold
      u.flash.value = flash
      u.zoom.value = zoom
      u.focus.value = focus
      u.aperture.value = aperture
      const d = camera.position.distanceTo(V(0, 3.16, 0))
      u.radius.value =
        (7 / Math.sqrt(Math.max(0.0001, d * d - 49))) * 0.5 * camera.projectionMatrix.elements[5]
      if (outer > 0) {
        const key = d.toFixed(4) + '/' + camera.fov
        if (key !== cached) {
          const copy = camera.clone()
          copy.position.set(0, 3.16 + d * Math.sin(0.146), d * Math.cos(0.146))
          copy.lookAt(0, 3.16, 0)
          renderer.setRenderTarget(base)
          renderer.render(pedestal, copy)
          cached = key
        }
      }
      renderer.setRenderTarget(image)
      renderer.render(active, camera)
      screen.material = diffuse
      taps.src.value = image.texture
      taps.delta.value.set(1 / ping.width, 0)
      taps.first.value = 1
      renderer.setRenderTarget(ping)
      renderer.render(scene, ortho)
      taps.src.value = ping.texture
      taps.delta.value.set(0, 1 / ping.height)
      taps.first.value = 0
      renderer.setRenderTarget(pong)
      renderer.render(scene, ortho)
      screen.material = composite
      renderer.setRenderTarget(null)
      renderer.render(scene, ortho)
    },
    dispose() {
      for (const a of [image, base, ping, pong, room, alps, screen.geometry, composite, diffuse]) a.dispose()
      return pedestal
    },
  }
}
