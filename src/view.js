import * as T from 'three'
import {bridgeX,bridgeZ} from './river.js'
import {landscapeMix} from './acoustics.js'
import {model,release} from './models.js'
import {marchModel,positionMarch} from './crowd.js'
import {valley} from './valley.js'
import {height as groundHeight} from './terrain.js'
import {catalog,clock,invalid,key} from './game.js'
import {patrols,riverStatus,fishing,cropStress} from './systems.js'
import {cabin,gatePreview} from './entrances.js'
import {gateEdge,pathError,PATH_TOOL,districts,bounds,parcels,forSale,deed} from './land.js'
import {propertyModel} from './architecture.js'
export function view(canvas,api){
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-5,5,5,-5,-180,450)
 const lite=new URLSearchParams(location.search).get('leve')==='1'
 const compact=Math.min(innerWidth,innerHeight)<760
 const renderer=new T.WebGLRenderer({canvas,antialias:!lite,alpha:true,powerPreference:lite?'default':'high-performance'})
 renderer.outputColorSpace=T.SRGBColorSpace
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap
 const sun=new T.DirectionalLight(0xffdfae,3.17),sky=new T.HemisphereLight(0xd1e9ff,0x94a6c5,1.64)
 sun.position.set(-6,7.8,1.15);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-9,right:9,top:9,bottom:-9,near:.5,far:26})
 sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.008;sun.shadow.bias=-.00016
 scene.add(sun,sky,sun.target)
 const rim=new T.DirectionalLight(0xffeecc,.52);rim.position.set(1,3,-6);scene.add(rim)
 scene.fog=new T.Fog(0xd1e0e2,183,236)
 renderer.shadowMap.autoUpdate=false
 scene.background=new T.Color('#b3d9ed')
 const update=valley(scene),start=new T.Vector3(-.72,0,-2.56),center=start.clone()
 let width,height,span,angle=.628,zoom=.81,goal=.81,quality=lite?0:compact?1:2
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
 const planCenter=new T.Vector3(),destination=planCenter.clone()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let overhead=0,planOpen=false,planScale=1,planTarget=1
 const planFit=()=>Math.min(span/106,span*height/width/99)
 function camera(){
 // Follow the broad slope without following every bump as the player pans.
 center.y=10.3*T.MathUtils.smoothstep(center.z,56,96)
  *(1-T.MathUtils.smoothstep(Math.abs(center.x-50),15,34))
 cam.left=-span/2;cam.right=span/2;cam.top=span*height/width/2;cam.bottom=-cam.top
 cam.zoom=zoom**(1-overhead)*(planScale*planFit())**overhead
 const offset=(height>width?.11:.295)/zoom
 const aim=center.clone().add(new T.Vector3(Math.sin(angle)*offset,0,Math.cos(angle)*offset)).lerp(planCenter,overhead)
 const a=Math.atan2(Math.sin(angle),Math.cos(angle))*(1-overhead),radius=96*(1-overhead)
 cam.up.set(0,1-overhead,-overhead)
 cam.position.set(Math.sin(a)*radius,84.48+overhead*43,Math.cos(a)*radius).add(aim);cam.lookAt(aim)
 cam.updateProjectionMatrix();cam.updateMatrixWorld()
 }
 // Keep the original valley pose while surveying. The plan uses the same
 // orthographic lens and ground plane as building placement.
 const survey={
  open(){
   clearHover();planOpen=true
   this.all()
   planCenter.copy(destination);planScale=1
  },
  close(){planOpen=false},
  all(){destination.set((bounds.left+bounds.right)/2,0,(bounds.north+bounds.south)/2);planTarget=1},
  center(x,z,size){
   destination.set(x,0,z)
   planTarget=clamp(Math.min(span/size,span*height/width/size)/planFit(),1.65,12)
  },
  move(dx,dy){
   const unit=span/width/cam.zoom
   destination.set(clamp(destination.x-dx*unit,-12,86),0,clamp(destination.z-dy*unit,-48,45))
   planCenter.copy(destination);camera()
  },
  zoom(factor,x,y){
   const scale=clamp(planTarget*factor,1,14)
   if(scale===1)return this.all()
   const k=span/width/planFit()*(1/planTarget-1/scale)
   destination.x=clamp(destination.x+(x-width/2)*k,-12,86)
   destination.z=clamp(destination.z+(y-height/2)*k,-48,45)
   planTarget=scale
  },
  ground:point,
  get progress(){return overhead}
 }
 function advancePlan(dt){
  if(!planOpen&&!overhead)return
  const delta=reduced.matches?1:Math.min(.09,dt)/.45
  overhead=clamp(overhead+(planOpen?delta:-delta),0,1)
  const f=delta===1?1:1-Math.exp(-11*dt)
  planCenter.lerp(destination,f)
  planScale+=(planTarget-planScale)*f
  if(destination.distanceToSquared(planCenter)<.00001)planCenter.copy(destination)
  if(Math.abs(planScale-planTarget)<.0001)planScale=planTarget
  camera()
 }
 function resize(){
 width=canvas.clientWidth;height=canvas.clientHeight
 renderer.setPixelRatio(Math.min(devicePixelRatio,[1,1.4,1.85][quality]))
 renderer.setSize(width,height,false)
 span=Math.max(width<650?9.05:10.8,Math.min(17.5,8.18*width/Math.max(280,height-(height<=510?88:125))))
 camera()
 }
 function preset(i){
 quality=i;renderer.shadowMap.enabled=i>0;renderer.shadowMap.needsUpdate=true
 sun.shadow.mapSize.setScalar(i===2?2048:1024)
 if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}
 scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})
 resize()
 }
 if(quality!==2)preset(quality)
 window.addEventListener('resize',resize);resize()
 const tiles=new Map(),clouds=new Map(),ghosts={}
 for(const t of catalog){
  const g=ghosts[t]=t===9?cabin(1,true):model(t,true)
  g.visible=false;scene.add(g)
 }
 const cursor=new T.Group(),ink=new T.MeshBasicMaterial({depthTest:false,toneMapped:false,transparent:true,opacity:.94}),line=new T.BoxGeometry()
 for(const j of [-1,1])for(const n of [-1,1]){const o=new T.Mesh(line,ink);o.position.set(j*.48,.048,0);o.scale.set(.041,.025,.995);o.renderOrder=8;if(n<0)o.rotation.y=Math.PI/2,o.position.set(0,.048,j*.48);cursor.add(o)}
 cursor.visible=false;scene.add(cursor)
 const border=new T.Group(),white=new T.MeshBasicMaterial({color:0xffffff,depthTest:true,depthWrite:false,toneMapped:false,transparent:true})
 for(let i=0;i<4;i++){
  const part=new T.Mesh(line,white)
  border.add(part)
 }
 border.visible=false;scene.add(border)
 const scaling=new Set()
 let mouse=null,over=null
 function highlight(s,dt){
  if(!api.canHover()){mouse=null;over=null}
  if(mouse){
   const p=cell(mouse.x,mouse.y,true)
   over=districts[key(p.x,p.z)]
   mouse=null
  }
  const lot=over?.civic||forSale(s,over)?deed(over):null
  const selected=lot&&update.models.get(lot.k)
  border.visible=!!selected?.visible
  if(border.visible){
   scaling.add(selected)
   const stroke=clamp(2.6*span/(width*zoom),.014,.18)
   border.position.set(lot.cx,.055,lot.cz)
   border.children.forEach((part,i)=>{
    const along=i<2,sign=i%2?1:-1
    part.position.set(along?0:sign*lot.w/2,0,along?sign*lot.d/2:0)
    part.scale.set(along?lot.w+stroke:stroke,.004,along?stroke:lot.d+stroke)
   })
  }
  for(const item of scaling){
   const goal=item===selected?1.014:1
   const scale=T.MathUtils.damp(item.scale.x,goal,23,dt)
   if(Math.abs(scale-goal)<.0001){
    item.scale.setScalar(goal)
    if(goal===1)scaling.delete(item)
   }else item.scale.setScalar(scale)
  }
 }
 const puffGeo=new T.IcosahedronGeometry(.57,1),puffMat=new T.MeshLambertMaterial({color:0xe8eeef,transparent:true,opacity:.36,depthWrite:false})
 function sync(s){
 update.sync(s)
 renderer.shadowMap.needsUpdate=true
 for(const [k,v] of tiles)if(v.t!==s.tiles[k]?.t||v.quiet!==s.tiles[k]?.quiet||v.level!==s.tiles[k]?.level){
 release(v.obj);tiles.delete(k)
 if(clouds.has(k)){for(const puff of clouds.get(k))scene.remove(puff);clouds.delete(k)}
 }
 for(const [k,tile] of Object.entries(s.tiles))if(!tiles.has(k)){
 const obj=tile.t===9?cabin(tile.level):model(tile.t,false,tile.quiet,tile.level)
 obj.position.set(tile.x,0,tile.z);obj.rotation.y=(tile.rotation||0)*Math.PI/2;scene.add(obj)
 tiles.set(k,{...tile,obj})
 if([1,3].includes(tile.t)){
 const arr=[]
 for(let i=0;i<10;i++){const m=new T.Mesh(puffGeo,puffMat);scene.add(m);arr.push(m)}
 clouds.set(k,arr)
 }
 }
 }
 const ray=new T.Raycaster(),floor=new T.Plane(new T.Vector3(0,1,0),0)
 let land,revision=-1
 function point(x,y){
 ray.setFromCamera({x:2*x/width-1,y:1-2*y/height},cam)
 return ray.ray.intersectPlane(floor,new T.Vector3())
 }
 function cell(x,y,hit){
 const a=point(x,y)
 if(hit||api.tool()===9||api.tool()===PATH_TOOL){
  const gate=update.pickGate(ray)
  if(gate)return {x:gate.x,z:gate.z}
 }
 if(hit){
 let dist=Infinity,which
 for(const v of tiles.values()){
 if(!v.obj.visible)continue
 const d=ray.intersectObject(v.obj)[0]?.distance
 if(d<dist){dist=d;which=v}
 }
 // A tap on a roof or treetop projects behind its parcel on the ground plane.
 for(const [k,obj] of update.models){
  const lot=districts[k]
  if(!obj.visible||Math.abs(a.x-lot.cx)>lot.w/2+3||Math.abs(a.z-lot.cz)>lot.d/2+3)continue
  const d=ray.intersectObject(obj)[0]?.distance
  if(d<dist){which=lot;dist=d}
 }
 if(which)return {x:which.x,z:which.z}
 }
 return {x:Math.round(a.x),z:Math.round(a.z)}
 }
 function project(x,y,z){
 const p=new T.Vector3(x,y,z).project(cam)
 return [(1+p.x)*width/2,(1-p.y)*height/2]
 }
 const fingers=new Map()
 // The map picks on pointerup. Suppress the follow-up tap on controls opened under that finger.
 canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 let moved=false,prev=null,hover=null,drag=null,hold
 const cancelHold=()=>{clearTimeout(hold);hold=null}
 // Use mousedown for a second button pressed while the primary pointer is captured.
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onmousedown=e=>{
  if(e.button===2&&api.moving()){e.preventDefault();api.rotateBuilding()}
 }
 window.addEventListener('blur',()=>{cancelHold();fingers.clear();drag=null})
 function clearHover(){hover=null;over=null;mouse=null}
 const dist=()=>{const [a,b]=[...fingers.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
 canvas.onpointerdown=e=>{
 if(e.button!==0)return
 cancelHold()
 clearHover()
 canvas.setPointerCapture(e.pointerId)
 fingers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 drag=null
 if(fingers.size===1){
  moved=false
  const move=api.moving()
  if(move){
   const a=point(e.clientX,e.clientY)
   if(ray.intersectObject(tiles.get(move.from).obj).length)drag={x:move.x-a.x,z:move.z-a.z}
  }else if(api.canHover()){
   const {clientX:x,clientY:y,pointerId}=e
   const tile=cell(x,y,true)
   if(tiles.has(key(tile.x,tile.z)))hold=setTimeout(()=>{
    if(!fingers.has(pointerId)||!api.canHover()||!api.holdBuilding(tile))return
    const a=point(x,y)
    drag={x:tile.x-a.x,z:tile.z-a.z}
    moved=true
   },340)
  }
 }else{moved=true;prev=dist()}
 }
 canvas.onpointermove=e=>{
 const x=e.clientX,y=e.clientY,a=fingers.get(e.pointerId)
 if(!a){
  if(api.tool()>=0)hover=cell(x,y,false)
  else if(e.pointerType!=='touch'&&api.canHover())mouse={x,y}
  return
 }
 if(!moved&&Math.hypot(x-a.x,y-a.y)<6)return
 cancelHold();moved=true;hover=null;fingers.set(e.pointerId,{x,y})
 if(drag&&api.moving()){
  const at=point(x,y)
  const dx=at.x+drag.x,dz=at.z+drag.z
  const dest={x:Math.round(dx),z:Math.round(dz)}
  api.place(dest.x,dest.z,true)
  return
 }
 if(fingers.size>1){
 const d=dist()
 if(prev>5)magnify(d/prev)
 prev=d;return
 }
 const delta=point(a.x,a.y).sub(point(x,y))
 center.add(delta);center.x=clamp(center.x,bounds.left-41,bounds.right+22);center.z=clamp(center.z,-90,98);camera()
 }
 canvas.onpointerup=e=>{
 cancelHold()
 if(!moved&&fingers.has(e.pointerId)){
 const c=cell(e.clientX,e.clientY,!api.moving()&&api.tool()<0)
 api.pick(c.x,c.z)
 }
 fingers.delete(e.pointerId);hover=null;drag=null
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(fingers.delete(e.pointerId)){cancelHold();drag=null;moved=true;clearHover()}
 }
 canvas.onpointerleave=clearHover
 canvas.onwheel=e=>{cancelHold();e.preventDefault();magnify(Math.exp(-e.deltaY*.001));clearHover()}
 const overview=()=>Math.min(span/136,span*height/width/94)
 const parkZoom=()=>Math.min(span/28,span*height/width/23)
 function magnify(f){goal=clamp(goal*f,overview(),3.5)}
 function reset(){clearHover();goal=zoom=.81;center.copy(start);angle=.628;camera()}
 function postcard(time){
  const drift=reduced.matches?0:Math.sin(time*.094)
  angle=.61+.06*drift
  const portrait=height>width,extent=portrait?45:Math.max(52,29*width/height)+2*drift
  const dx=extent*(portrait?.04:.191),dz=portrait?8:-.68
  center.set(bridgeX-dx*Math.cos(angle)-dz*Math.sin(angle),0,bridgeZ+dx*Math.sin(angle)-dz*Math.cos(angle))
  zoom=goal=span/extent
  camera()
 }
 const crowd=new Map()
 const dayLight=new T.Color(0xffdfae),sunset=new T.Color(0xffad60),evening=new T.Color(0x91bcff)
 const dayFill=new T.Color(0xd1e9ff),nightFill=new T.Color(0x919de4)
 const hot=new T.Color('#ff6523'),hotWhite=new T.Color('#fff2a3')
 const fx=new T.InstancedMesh(new T.TorusGeometry(.122,.011,5,22).rotateX(-Math.PI/2),new T.MeshBasicMaterial({toneMapped:false}),parcels.length*4)
 fx.frustumCulled=false;fx.count=0;scene.add(fx)
 const hub=new T.Object3D(),led=new T.Color(),tint=new T.Color()
 let lastTime=0,spin=0,shadowState='',workShadow=-1
 function peakLighting(s,t){
 const {hour}=clock(s.time)
 const fade=(a,b)=>T.MathUtils.smoothstep(hour,a,b)
 const dusk=fade(16,18)*(1-fade(20,22))
 const night=1-fade(5,9)+fade(19,23)
 sun.color.copy(dayLight).lerp(sunset,dusk).lerp(evening,night)
 sun.intensity=3.17-1.8*night
 sky.color.copy(dayFill).lerp(nightFill,night)
 sky.intensity=1.64-.005*(100-s.planet)-.28*night
 rim.color.set(0xffeecc).lerp(sunset,dusk).lerp(evening,night)
 rim.intensity=.52+dusk*.96+night*.28
 const pulse=.28+.21*Math.sin(s.time*7)
 tint.copy(hot).lerp(hotWhite,pulse)
 led.set(s.locked?'#49bbff':'#57efff')
 if(s.boost)led.copy(tint)
 if(t<lastTime)spin=0
 spin+=Math.max(0,t-lastTime)*(s.boost?2.5:1)
 lastTime=t
 let count=0
 const moving=api.moving()
 for(const [id,{obj,t:type}] of tiles){
 const pose=moving?.from===id?moving:s.tiles[id],turn=s.tiles[id].t===9?(gateEdge(s,pose.x,pose.z)?.angle||0):(pose.rotation||0)*Math.PI/2
 if(obj.position.x!==pose.x||obj.position.z!==pose.z||obj.rotation.y!==turn){
  obj.position.set(pose.x,0,pose.z);obj.rotation.y=turn
  renderer.shadowMap.needsUpdate=true
 }
 if(type!==0){obj.userData.spin?.(t);continue}
 const online=s.tiles[id].off<=s.time
 if(online)obj.userData.spin?.(spin)
 const mode=!online?'off':s.boost?'on':s.locked?'cold':'normal'
 if(obj.userData.ledMode!==mode){
 obj.userData.ledMode=mode
 for(const m of obj.children)if(m.material.toneMapped===false&&m.instanceColor){
 for(let i=0;i<m.count;i++)m.setColorAt(i,!online?led.set('#344754'):mode==='on'?hot:led.set(mode==='cold'?'#49bbff':'#57efff'))
 m.instanceColor.needsUpdate=true
 }
 }
 if(online&&s.boost)for(const i of [-1,1])for(const j of [-1,1]){
 hub.position.set(-.119+i*.141,.788,-.04+j*.155).applyQuaternion(obj.quaternion).add(obj.position)
 hub.updateMatrix();fx.setMatrixAt(count++,hub.matrix)
 }
 }
 fx.count=count;fx.visible=count>0
 if(count){fx.instanceMatrix.needsUpdate=true;fx.material.color.copy(tint)}
 }
 function frame(s,t,dt){
 advancePlan(dt)
 const workFrame=Object.values(s.land.plots).some(a=>!a.done)||s.lots.some(a=>a.sold&&a.progress<1)?Math.floor(t*7):-1
 if(workFrame!==workShadow){renderer.shadowMap.needsUpdate=true;workShadow=workFrame}
 const footprint=[riverStatus(s).count,fishing(s).stage,...cropStress(s).map(v=>Math.round(v*2))].join()
 if(footprint!==shadowState){
  renderer.shadowMap.needsUpdate=true
  shadowState=footprint
 }
 if(land!==s.land||revision!==s.land.version)sync(s)
 if(land!==s.land||revision!==s.land.version||Math.hypot(sun.target.position.x-center.x,sun.target.position.z-center.z)>3){
  land=s.land;revision=s.land.version
  sun.target.position.copy(center)
  sun.position.set(center.x-6,center.y+7.8,center.z+1.15)
  renderer.shadowMap.needsUpdate=true
 }
 if(Math.abs(goal-zoom)>.0001){zoom+=(goal-zoom)*(1-Math.exp(-14*dt));camera()}
 scene.background.setRGB(.48,.726,.82)
 peakLighting(s,t)
 const moving=api.moving()
 update(t,s,api.tool()>=0||!!moving,cam,renderer.shadowMap.enabled&&renderer.shadowMap.needsUpdate)
 highlight(s,dt)
 const tool=api.tool(),c=moving||(tool>=0?hover:api.selected())
 for(const g of Object.values(ghosts))g.visible=false
 cursor.visible=!!c&&!!districts[key(c.x,c.z)]
 if(cursor.visible){
 cursor.position.set(c.x,0,c.z)
 const bad=tool>=PATH_TOOL?pathError(s,c.x,c.z,tool):tool>=0&&invalid(s,c.x,c.z,tool)
 ink.color.set(bad?'#ff563c':moving?'#72edff':'#e1ff4f')
 if(!bad&&ghosts[tool]){
 const g=ghosts[tool];g.visible=true;g.position.copy(cursor.position)
 if(tool===9)g.rotation.y=gateEdge(s,c.x,c.z).angle
 }
 }
 for(const [k,cloud] of clouds){
 const {obj,t:type}=tiles.get(k)
 cloud.forEach((m,i)=>{
 const u=(t*.43+i*.29)%1
 m.visible=quality!==0||i<5
 m.position.set(type===1?(i%2?.15:-.22):(i%2?.209:-.209),(type===1?1.19:.71)+u*.78,type===1?-.21:-.084)
 m.position.applyQuaternion(obj.quaternion).add(obj.position)
 m.position.x+=u*u*.51;m.position.z+=.056*Math.sin(i+t)
 m.scale.setScalar((.084+Math.sin(Math.PI*u)*.139)*(1-u**5));m.rotation.set(u*.46,i,u)
 })
 }
 for(const [p,m] of crowd)if(!s.march.includes(p)){release(m);crowd.delete(p)}
 for(const team of patrols(s)){
  const {p}=team
  if(!crowd.has(p)){
   const m=marchModel(p)
   crowd.set(p,m);scene.add(m)
  }
  const m=crowd.get(p)
  positionMarch(m,team,s.tiles[p.k],t)
  p.screen=project(m.position.x,.88,m.position.z)
 }
 renderer.render(scene,cam)
 }
 function preview(tile,level){
  const camera=new T.OrthographicCamera(-1.06,1.06,.848,-.848,.1,40)
  camera.position.set(4,4.5,6)
  camera.lookAt(0,tile.t===2?.29:.475,0)
  if(tile.t===9){
   camera.zoom=1.18
   camera.lookAt(0,.204,0)
   camera.updateProjectionMatrix()
   return renderPreview(gatePreview(level),camera,320,256)
  }
  const item=model(tile.t,false,tile.quiet,level)
  return renderPreview(item,camera,320,256)
 }
 let cachedLot,cachedImage
 function lotPreview(p){
  if(cachedLot===p)return cachedImage
  const item=propertyModel(p,true)
  const box=new T.Box3().setFromObject(item),height=box.max.y-box.min.y
  const turn=p.kind==='trees'&&p.d>p.w?1:p.face
  const azimuth=turn*Math.PI/2+.49,elevation=.59
  const sin=Math.sin(azimuth),cos=Math.cos(azimuth)
  const w=Math.abs(cos)*p.w+Math.abs(sin)*p.d
  const d=Math.abs(sin)*p.w+Math.abs(cos)*p.d
  const h=d*Math.sin(elevation)+height*Math.cos(elevation)
  const half=Math.max(h,w/1.8)*.535
  const camera=new T.OrthographicCamera(-half*1.8,half*1.8,half,-half,.1,50)
  const y=(box.max.y+box.min.y)/2
  camera.position.set(sin*17,y+17*Math.tan(elevation),cos*17)
  camera.lookAt(0,y,0)
  cachedImage=renderPreview(item,camera,648,360)
  cachedLot=p
  return cachedImage
 }
 function renderPreview(item,camera,w,h){
  const scene=new T.Scene()
  const light=new T.DirectionalLight(0xfff2df,2.9)
  light.position.set(-3,6,4)
  scene.add(item,light,new T.HemisphereLight(0xecf5ff,0xb8cadd,1.9))
  try{return capture(scene,camera,w,h)}finally{release(item)}
 }
 function photo(s,x,z,size,y=.24,angle=.56,elevation=.63,asCanvas=false){
  const half=size*.5
  const lens=new T.OrthographicCamera(-half,half,half*.51,-half*.51,.1,180)
  lens.position.set(x+Math.sin(angle)*31,y+31*Math.tan(elevation),z+Math.cos(angle)*31)
  lens.lookAt(x,y,z);lens.updateMatrixWorld()
  const tools=[border,cursor,...Object.values(ghosts)].filter(obj=>obj.visible)
  for(const obj of tools)obj.visible=false
  try{
   update(lastTime,s,false,lens,false,true)
   return capture(scene,lens,540,276,true,asCanvas)
  }finally{
   update(lastTime,s,api.tool()>=0||!!api.moving(),cam,false,true)
   for(const obj of tools)obj.visible=true
  }
 }
 function capture(scene,camera,w,h,photo=false,asCanvas=false){
  const target=new T.WebGLRenderTarget(w,h,{samples:photo?0:4,colorSpace:T.SRGBColorSpace})
  const data=new Uint8Array(w*h*4)
  const previous=renderer.getRenderTarget()
  try{
   renderer.setRenderTarget(target)
   renderer.render(scene,camera)
   renderer.readRenderTargetPixels(target,0,0,w,h,data)
  }finally{
   renderer.setRenderTarget(previous)
   target.dispose()
  }
  const image=document.createElement('canvas')
  image.width=w;image.height=h
  const ctx=image.getContext('2d'),pixels=ctx.createImageData(w,h),stride=w*4
  for(let y=0;y<h;y++)pixels.data.set(data.subarray(y*stride,(y+1)*stride),(h-1-y)*stride)
  ctx.putImageData(pixels,0,0)
  if(asCanvas)return image
  return photo?image.toDataURL('image/jpeg',.86):image.toDataURL()
 }
 function focus(x,z,scale=1.6){
 clearHover()
 center.set(x,0,z)
 if(scale===0){
  angle=.628
  goal=overview()
 }else goal=scale
 camera()
 }
 function soundscape(s){
  const listener=point(width*.5,height*.5)
  if(listener.z>54){
   const ground=listener.clone()
   for(let i=0;i<4;i++){
    const y=groundHeight(listener.x,listener.z)
    listener.copy(ground).addScaledVector(ray.ray.direction,y/ray.ray.direction.y)
   }
  }
  const {x,z}=listener
  return landscapeMix(s,{x,z,zoom,angle,span},update.cars,update.people,crowd,update.localSounds)
 }
 return {sync,frame,reset,postcard,magnify,preset,project,preview,lotPreview,photo,focus,parkZoom,survey,soundscape,quality:()=>quality,rotate(){clearHover();angle+=Math.PI/2;camera()},stats:()=>renderer.info.render}
}
