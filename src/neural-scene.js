import * as T from 'three'
import {iconAtlas} from './neural-icons.js'
import {distance,spread,randomSequence,signal,sprouting,strandTip} from './synapses.js'

export const palette=['#47fbdd','#ffc376','#5abaff','#ff8bb1','#bb95ff','#80ed9d','#ef8aff','#78ffd0','#e5ee71','#ff9983','#76b2ff','#89f1ff']
const color=hex=>new T.Color(hex).convertLinearToSRGB()
const colors=palette.map(color)
const lime=color('#c5fc56')

// Main fibers and their much finer strands share the per-edge timing texture.
// A screen-space ribbon keeps a single inactive fiber readable at any zoom.
function paths(fibers,uniforms,fine){
 const xyz=[],tangents=[],params=[],indices=[],shoots=[]
 const axis=new T.Vector3()
 function ribbon(path,f,k=0){
  const tip=strandTip(k),end=Math.round((path.length-1)*tip)
  const size=f.depth===1?13:Math.min(6,f.parent.point.distanceTo(f.point)*.036)
  for(let i=0;i<=end;i++){
   const p=path[i]
   const base=xyz.length/3
   axis.subVectors(path[Math.min(end,i+1)],path[Math.max(0,i-1)]).normalize()
   for(const sign of [-1,1]){
    xyz.push(p.x,p.y,p.z)
    tangents.push(axis.x,axis.y,axis.z)
    params.push(f.id,i/(path.length-1),sign,f.family)
    if(fine)shoots.push(k,tip,size)
   }
   if(i)indices.push(base-2,base-1,base,base,base-1,base+1)
  }
 }
 for(const f of fibers.slice(1)){
  if(fine)f.strands.forEach((path,k)=>ribbon(path,f,k))
  else ribbon(f.line,f)
 }
 const geo=new T.BufferGeometry()
 geo.setIndex(indices)
 if(fine)geo.setAttribute('shoot',new T.Float32BufferAttribute(shoots,3))
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
 geo.setAttribute('direction',new T.Float32BufferAttribute(tangents,3))
 geo.setAttribute('params',new T.Float32BufferAttribute(params,4))
 const mat=new T.ShaderMaterial({
  uniforms,defines:{FINE:+fine},side:T.DoubleSide,transparent:fine,depthWrite:!fine,
  vertexShader:`
   uniform sampler2D states;
   uniform float count;
   #if FINE
    attribute vec3 shoot;
    uniform float seconds,motion;
    varying float front;
   #endif
   uniform vec2 viewport,depthBand;
   uniform vec3 colors[12];
   attribute vec3 direction;
   attribute vec4 params;
   varying vec4 state;
   varying float t;
   varying vec3 tint;
   varying float nearSide,clarity;
   void main(){
    state=texture2D(states,vec2((params.x+.5)/count,.5));
    t=params.y;
    tint=colors[int(params.w)];
    vec3 point=position;
    #if FINE
     if(state.x<=1.){gl_Position=vec4(2.,2.,2.,1.);return;}
     float group=floor(shoot.x/3.);
     float tip=shoot.y;
     // The front travels back down the stem. Each fork trails its junction.
     float age=state.x-1.;
     float lag=.09*group+(1.-tip)*.31;
     front=1.-(age-lag)/.72-.2*smoothstep(.92,1.,age);
     float wave=params.x*2.39+group*3.14;
     float phase=seconds*(.92+.15*sin(wave))+wave+t*6.;
     float fork=sin(3.14159*t/tip)*(1.-step(.99,tip));
     vec3 sway=vec3(sin(phase),cos(phase*.78+t*3.),sin(phase*.91-9.*t));
     sway*=sin(3.14159*t);
     sway+=fork*vec3(sin(phase+shoot.x),cos(phase+shoot.x),sin(phase*1.2))*.58;
     float recoil=sin(age*8.)*(1.-age);
     point+=shoot.z*(motion*sway+recoil*sin(3.14159*t)*vec3(cos(wave),sin(wave),.38));
     float width=mix(.28,.46,clamp(depthBand.y*.5,0.,1.))+.5*(1.-smoothstep(0.,.17,abs(t-front)));
    #else
     float width=.39+state.z*.59+min(1.,state.x)*.29+min(.25,depthBand.y*.12);
    #endif
    vec4 p=modelViewMatrix*vec4(point,1.);
    float z=p.z+${distance.toFixed(1)};
    nearSide=smoothstep(-1.,1.,z/${(1030*spread).toFixed(1)});
    clarity=1.-smoothstep(.19,1.,abs(z-depthBand.x)*depthBand.y/${(1030*spread).toFixed(1)})*.8;
    vec3 d=mat3(modelViewMatrix)*direction;
    vec2 dir=d.xy-d.z*p.xy/p.z;
    vec2 normal=normalize(vec2(-dir.y,dir.x));
    gl_Position=projectionMatrix*p;
    gl_Position.xy+=normal*params.z*width*2.*gl_Position.w/viewport;
   }`,
  fragmentShader:`
   #if FINE
    varying float front;
   #endif
   varying vec4 state;
   varying float t;
   varying vec3 tint;
   varying float nearSide,clarity;
   void main(){
    float fade=max(clarity,state.z);
    float flare=1.-smoothstep(0.,.22,abs(state.y-t));
    #if FINE
     if(t<front)discard;
     float head=1.-smoothstep(0.,.18,t-front);
     gl_FragColor=vec4(mix(tint,vec3(1.),head*.7),min(1.,.39+flare*.31+head*.52)*fade);
    #else
     vec3 grey=mix(vec3(.12,.16,.22)+nearSide*vec3(.29,.31,.32),vec3(.83,.85,.89),state.z);
     vec3 lit=mix(tint,vec3(1.),flare*.76+state.z*.07);
     gl_FragColor=vec4(state.x>0.&&t<=state.x?lit*(.28+.72*fade):mix(vec3(.038,.071,.12),grey,fade),1.);
    #endif
   }`
 })
 const mesh=new T.Mesh(geo,mat)
 mesh.renderOrder=fine?0:1
 return mesh
}

// Use actual sphere geometry for both the depth pass and the glass. The
// glyph is sampled in the front hemisphere's local frame, below its highlights.
// Only the nearest surface shades a pixel, even when the nucleus is behind it.
function glass(fibers,uniforms,atlas,small){
 const geo=small?new T.SphereGeometry(1,14,10):new T.SphereGeometry(1,36,24)
 const info=[]
 const mat=new T.ShaderMaterial({
  uniforms,transparent:true,depthWrite:false,
  vertexShader:`
   uniform sampler2D states;
   uniform float count,scale;
   uniform vec2 depthBand;
   uniform vec3 colors[12],lime;
   attribute vec4 info;
   varying vec3 local,tint;
   varying vec4 glyph;
   void main(){
    mat4 mv=modelViewMatrix*instanceMatrix;
    vec3 eye=normalize(-mv[3].xyz);
    vec3 right=normalize(cross(vec3(0.,1.,0.),eye));
    vec3 n=normalize(mat3(mv)*normal);
    local=vec3(dot(n,right),dot(n,cross(eye,right)),dot(n,eye));
    vec4 state=texture2D(states,vec2((info.x+.5)/count,.5));
    float lit=step(1.,state.x);
    float z=mv[3].z+${distance.toFixed(1)};
    float nearSide=smoothstep(-1.,1.,z/${(1030*spread).toFixed(1)});
    float fade=1.-smoothstep(.19,1.,abs(z-depthBand.x)*depthBand.y/${(1030*spread).toFixed(1)})*.7;
    vec3 grey=mix(vec3(.43,.51,.61)*(.59+nearSide*.85),vec3(.89,.94,1.),state.w);
    tint=mix(grey,info.x==0.?lime:colors[int(info.z)],lit);
    if(info.x!=0.)tint*=max(state.z,.13+.87*fade);
    float radius=info.w*scale/(-mv[3].z);
    glyph=vec4(info.y,smoothstep(4.,9.,radius),state.z,lit);
    float impact=lit*(1.-smoothstep(1.,1.55,state.x));
    gl_Position=projectionMatrix*mv*vec4(position*(1.+impact*.12),1.);
   }`,
  fragmentShader:`
   uniform sampler2D atlas;
   varying vec3 local,tint;
   varying vec4 glyph;
   void main(){
    vec3 n=normalize(local);
    float facing=clamp(n.z,0.,1.);
    float rim=pow(1.-facing,2.1);
    float sun=max(0.,dot(n,vec3(-.42,.68,.6)));
    float glint=pow(sun,72.)+.75*pow(max(0.,dot(n,vec3(-.65,.4,.644))),190.);
    float sky=smoothstep(.15,.9,n.y);
    float bounce=pow(max(0.,dot(n,vec3(.28,-.85,.448))),12.);
    float band=exp(-38.*abs(facing-.32));
    vec3 base=tint*(.16+.21*sky+.22*pow(sun,6.)+.54*bounce+.8*rim+.37*band+glyph.z*.21)
       +vec3(.01,.034,.071)*facing;
    vec2 uv=vec2(n.x,-n.y)*(.8-.10*(1.-facing))+.5;
    vec2 tile=vec2(mod(glyph.x,8.),floor(glyph.x/8.));
    float icon=texture2D(atlas,(tile+clamp(uv,.005,.995))/vec2(8.,16.)).a*glyph.y;
    vec3 ink=mix(tint,vec3(1.),.23+.19*glyph.z);
    vec3 rgb=mix(base,ink,icon)+vec3(glint*.95)+tint*(1.-glyph.y)*.35*facing;
    float alpha=min(1.,.79+.16*rim+.18*glint+icon*.22+glyph.w*.05);
    gl_FragColor=vec4(rgb,alpha);
   }`
 })
 const mesh=new T.InstancedMesh(geo,mat,fibers.length)
 const transform=new T.Matrix4()
 for(const [i,f] of fibers.entries()){
  const r=f.radius
  transform.makeScale(r,r,r).setPosition(f.point)
  mesh.setMatrixAt(i,transform)
  info.push(f.id,atlas.index(f.n),f.family??0,r)
 }
 geo.setAttribute('info',new T.InstancedBufferAttribute(new Float32Array(info),4))
 // Use exactly the same vertex transform in both passes to avoid depth seams.
 const depth=new T.InstancedMesh(geo,new T.ShaderMaterial({
  uniforms,vertexShader:mat.vertexShader,fragmentShader:'void main(){gl_FragColor=vec4(0.);}',colorWrite:false
 }),fibers.length)
 depth.instanceMatrix=mesh.instanceMatrix
 depth.renderOrder=2
 mesh.renderOrder=3
 return [depth,mesh]
}

function lights(capacity){
 const geo=new T.BufferGeometry()
 const pos=new T.BufferAttribute(new Float32Array(capacity*3),3)
 const shades=new T.BufferAttribute(new Float32Array(capacity*3),3)
 const size=new T.BufferAttribute(new Float32Array(capacity),1)
 geo.setAttribute('position',pos)
 geo.setAttribute('tint',shades)
 geo.setAttribute('size',size)
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec3 tint;
   attribute float size;
   varying vec3 glow;
   void main(){
    glow=tint;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    gl_PointSize=size;
   }`,
  fragmentShader:`
   varying vec3 glow;
   void main(){
    float r=length(gl_PointCoord-.5)*2.;
    gl_FragColor=vec4(glow,pow(max(0.,1.-r),3.));
   }`
 })
 const points=new T.Points(geo,mat)
 points.frustumCulled=false
 points.renderOrder=1
 let i=0
 function add(p,c,width,intensity){
  pos.setXYZ(i,p.x,p.y,p.z)
  shades.setXYZ(i,c.r*intensity,c.g*intensity,c.b*intensity)
  size.setX(i++,width)
 }
 function flush(){
  geo.setDrawRange(0,i)
  pos.needsUpdate=shades.needsUpdate=size.needsUpdate=true
  i=0
 }
 return {points,add,flush}
}

export function neuralScene(canvas,fibers){
 const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true})
 const camera=new T.PerspectiveCamera(30,1,50,2*distance),rig=new T.Scene()
 camera.position.z=distance
 camera.updateMatrixWorld()
 const atlas=iconAtlas()
 const data=new Float32Array(4*fibers.length)
 const states=new T.DataTexture(data,fibers.length,1,T.RGBAFormat,T.FloatType)
 const uniforms={seconds:{value:0},motion:{value:1},states:{value:states},count:{value:fibers.length},colors:{value:colors},
  lime:{value:lime},atlas:{value:atlas.texture},scale:{value:1},depthBand:{value:new T.Vector2()},viewport:{value:new T.Vector2()}}
 const light=lights(2*fibers.length),dust=lights(1300)
 const random=randomSequence(98)
 for(let i=0;i<1300;i++)dust.add(new T.Vector3((random()-.5)*6200,(random()-.5)*5400,(random()-.5)*5100),colors[2],2+random()*5,.15+random()*.32)
 dust.flush()
 const strands=paths(fibers,uniforms,true)
 rig.add(paths(fibers,uniforms,false),strands,light.points,dust.points,
  ...glass(fibers.filter(f=>!f.n.tool),uniforms,atlas,false),
  ...glass(fibers.filter(f=>f.n.tool),uniforms,atlas,true))
 const tmp=new T.Vector3()
 function resize(w,h,unit){
  renderer.setPixelRatio(Math.min(devicePixelRatio,2))
  renderer.setSize(w,h,false)
  uniforms.viewport.value.set(w,h)
  camera.fov=2*Math.atan(h/(2*distance*unit))*180/Math.PI
 }
 function project(w,h,scale,zoom,rotation,x,y,selected){
  rig.quaternion.copy(rotation)
  camera.zoom=zoom
  camera.setViewOffset(w,h,-x,-y,w,h)
  uniforms.scale.value=scale*distance
  for(const f of fibers){
   tmp.copy(f.point).applyQuaternion(rotation)
   const k=scale*distance/(distance-tmp.z)
   f.position.set(w/2+x+tmp.x*k,h/2+y-tmp.y*k,tmp.z)
   f.r=k*f.radius
  }
  uniforms.depthBand.value.set(selected?.position.z||0,Math.max(0,(zoom-1)*.6))
 }
 function render(time,reduce){
  const ratio=renderer.getPixelRatio()
  uniforms.seconds.value=time*.001
  uniforms.motion.value=reduce?0:1
  strands.visible=false
  for(const f of fibers){
   const {id,family,line}=f
   const {progress,spark}=id?signal(f,time):{progress:1,spark:-1}
   const flash=reduce?-1:spark
   // First unit of x carries the impulse, second unit the growth behind it.
   const growth=id?sprouting(f,time):1
   data[4*id]=progress+growth
   data[4*id+1]=flash
   data[4*id+2]=+f.highlight
   data[4*id+3]=Number(!!f.parent?.lit)
   if(!progress)continue
   if(id&&growth)strands.visible=true
   const c=id?colors[family]:lime
   if(progress===1){
    const impact=(1-growth)**3
    light.add(f.point,c,ratio*(f.r*6+impact*(2*f.r+48)),.58+impact*1.58)
   }
   if(flash>=0){
    const t=flash*(line.length-1),i=Math.floor(t)
    tmp.copy(line[i]).lerp(line[i+1],t-i)
    // Ease the glow at junctions where several pulses can overlap.
    light.add(tmp,c,ratio*35,1.18+.42*Math.sin(Math.PI*flash))
   }
  }
  light.flush()
  states.needsUpdate=true
  renderer.render(rig,camera)
 }
 function dispose(){
  for(const obj of rig.children){
   obj.geometry.dispose()
   obj.material.dispose()
   obj.dispose?.()
  }
  states.dispose()
  atlas.texture.dispose()
  renderer.dispose()
  // Leave the last frame intact through the closing animation.
  setTimeout(()=>renderer.forceContextLoss(),320)
 }
 return {resize,project,render,dispose,camera}
}
