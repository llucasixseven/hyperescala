import {Quaternion,Vector3,Raycaster,Sphere} from 'three'
import {makeFibers,openingPulse,spread,branchTotals} from './synapses.js'
import {neuralScene,palette} from './neural-scene.js'
import {owned,core} from './refinements.js'
import {byId} from './systems.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const axisX=new Vector3(1,0,0),axisY=new Vector3(0,1,0)
let fibers

export function brain(stage,s,select,exit,view){
 const canvas=stage.querySelector('canvas'),tip=stage.querySelector('.synTip')
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const rotation=view?.rotation.clone()||new Quaternion()
 fibers??=makeFibers()
 const points=fibers,index=new Map()
 const {step}=openingPulse(s,points)
 let animate=false
 for(const p of points){
  index.set(p.n.id,p)
  p.position=new Vector3()
  p.active=owned(s,p.n)
  p.highlight=false
  p.duration=reduce?0:step
  p.growTime=190
  p.start=65+(p.depth-1)*step
  if(p.active&&p.parent)animate=true
 }
 const totals=stage.querySelector('.synTotals')
 const rows=branchTotals(points)
 totals.innerHTML=rows.map(({label,active,total},i)=>
  `<div style="color:${palette[i]}"><span>${label}</span><b>${active}</b><span>/${total}</span></div>`).join('')
 const scene=neuralScene(canvas,points)
 let w,h,unit,x=0,y=0,zoom=view?.zoom||spread*.93
 let selected,hover,drift,overview,frame,start,dirty=true,last=-Infinity
 function layout(){
  scene.project(w,h,unit*zoom,zoom,rotation,x,y,selected)
  dirty=true
 }
 function resize(){
  w=stage.clientWidth;h=stage.clientHeight
  if(!w||!h)return
  unit=Math.min(w,h)/(2410*spread)
  scene.resize(w,h,unit)
  x=y=0;drift=null
  layout()
  if(selected){overview={x,y,zoom:spread*.93};focus(selected.n,true)}
 }
 function draw(t){
  start??=t
  if(drift){
   const a=reduce?1:clamp((t-drift.time)/230,0,1)
   const k=1-(1-a)**3
   x=drift.x+drift.dx*k;y=drift.y+drift.dy*k
   zoom=drift.zoom+(drift.target-drift.zoom)*k
   if(a===1)drift=null
   layout()
  }
  if(dirty||(!reduce&&animate&&t-last>=32)){
   scene.render(t-start,reduce)
   dirty=false;last=t
  }
  frame=requestAnimationFrame(draw)
 }
 const observer=new ResizeObserver(resize)
 observer.observe(stage)
 resize()
 frame=requestAnimationFrame(draw)
 function update(path){
  // Sandbox purchases may activate a whole chain. Animate it in path order.
  const now=performance.now(),at=now-(start??now)
  const duration=reduce?0:Math.min(260,740/path.length)
  for(const [i,n] of path.entries()){
   const p=index.get(n.id),row=rows[p.family]
   totals.children[p.family].querySelector('b').textContent=++row.active
   p.active=true
   p.start=at+i*duration
   p.duration=duration
   p.growTime=path.length===1?370:190
  }
  animate=dirty=true
 }
 function highlight(p){
  for(const f of points)f.highlight=false
  if(p)p.highlight=true
  for(let a=p;a&&!a.active;a=a.parent)a.highlight=true
  dirty=true
 }
 function focus(n,center=false){
  if(n&&!selected)overview={x,y,zoom}
  const changed=n!==selected?.n
  selected=index.get(n?.id)
  hover=null;tip.hidden=true
  stage.style.cursor='grab'
  highlight(selected)
  if(selected){
   const {x:px,y:py}=selected.position
   const card=stage.nextElementSibling
   const portrait=card.offsetWidth>w*.65
   const left=portrait?0:card.offsetWidth+32
   const bottom=portrait?h-card.offsetHeight-24:h
   const r=selected.r+12
   const target=changed?Math.min(44,Math.max(zoom,(n.tool?15:29)*zoom/selected.r)):zoom
   if(center||target>zoom||px>w-r||px<left+r||py<r||py>bottom-r){
    const dx=left/2-x-(px-w/2-x)*(target/zoom)
    const dy=bottom*.48-h/2-y-(py-h/2-y)*(target/zoom)
    drift={x,y,zoom,target,dx,dy,time:performance.now()}
   }
  }else if(overview){
   drift={x,y,zoom,target:overview.zoom,dx:overview.x-x,dy:overview.y-y,time:performance.now()}
   overview=null
  }
  layout()
 }

 // Intersect in model space so a large, distant icon cannot steal a click
 // from a smaller foreground sphere. Enlarge tiny touch targets only on misses.
 const raycaster=new Raycaster(),inverse=new Quaternion(),sphere=new Sphere(),hit=new Vector3()
 function pick(e){
  const a=e.clientX,b=e.clientY
  raycaster.setFromCamera({x:2*a/w-1,y:1-2*b/h},scene.camera)
  inverse.copy(rotation).invert()
  const ray=raycaster.ray
  ray.origin.applyQuaternion(inverse);ray.direction.applyQuaternion(inverse)
  let best,score=Infinity,near,margin=e.pointerType==='touch'?14:8
  for(const p of points){
   if(ray.intersectSphere(sphere.set(p.point,p.radius),hit)){
    const d=ray.origin.distanceToSquared(hit)
    if(d<score){best=p;score=d}
   }else if(!best){
    const dist=Math.hypot(p.position.x-a,p.position.y-b)
    if(dist<margin){near=p;margin=dist}
   }
  }
  return best||near
 }
 function hint(p){
  if(p===hover)return
  hover=p
  stage.style.cursor=p?'pointer':'grab'
  tip.hidden=!p
  if(p){
   const n=p.n
   tip.textContent=n===core?'Ipê · Nível '+(s.era+1):(n.tool?byId.get(n.tool).label+' · ':'')+n.label
   const edge=tip.offsetWidth/2+6
   tip.style.left=clamp(p.position.x,edge,w-edge)+'px'
   const gap=p.r+9
   tip.style.top=(p.position.y<gap+40?p.position.y+gap+tip.offsetHeight:p.position.y-gap)+'px'
  }
  highlight(p||selected)
 }
 function zoomAt(ratio,a,b){
  const next=clamp(zoom*ratio,.82,44)
  x+=(a-w/2-x)*(1-next/zoom)
  y+=(b-h/2-y)*(1-next/zoom)
  zoom=next
  if(zoom<=1){const k=(zoom-.82)/.18;x*=k;y*=k}
  layout()
 }
 const pointers=new Map()
 let moved=false
 const span=()=>{const [a,b]=pointers.values();return Math.hypot(a.x-b.x,a.y-b.y)||1}
 stage.onwheel=e=>{
  e.preventDefault()
  hint();drift=null
  zoomAt(Math.exp(-e.deltaY*.0015),e.clientX,e.clientY)
 }
 stage.oncontextmenu=e=>e.preventDefault()
 stage.onpointerdown=e=>{
  stage.setPointerCapture(e.pointerId)
  drift=null
  pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
  moved=pointers.size>1||e.button!==0
 }
 stage.onpointermove=e=>{
  const prev=pointers.get(e.pointerId)
  if(!prev){if(!pointers.size&&e.pointerType==='mouse')hint(pick(e));return}
  const dx=e.clientX-prev.x,dy=e.clientY-prev.y
  if(!moved&&Math.hypot(dx,dy)<5)return
  moved=true;hint()
  const oldSpan=pointers.size===2?span():0
  prev.x=e.clientX;prev.y=e.clientY
  if(oldSpan){
   const [a,b]=pointers.values()
   x+=dx/2;y+=dy/2;zoomAt(span()/oldSpan,(a.x+b.x)/2,(a.y+b.y)/2)
  }else if(e.shiftKey||e.buttons===2){
   x+=dx;y+=dy
  }else{
   const k=3.85/Math.max(300,h)/zoom**.74
   const anchor=selected?.position.clone()
   rotation.premultiply(new Quaternion().setFromAxisAngle(axisY,dx*k))
   rotation.premultiply(new Quaternion().setFromAxisAngle(axisX,dy*k)).normalize()
   if(anchor){
    layout()
    x+=anchor.x-selected.position.x
    y+=anchor.y-selected.position.y
   }
  }
  layout()
 }
 stage.onpointercancel=e=>pointers.delete(e.pointerId)
 stage.onpointerleave=()=>hint()
 stage.onpointerup=e=>{
  pointers.delete(e.pointerId)
  if(moved)return
  const p=pick(e)
  if(p)select(p.n)
  else if(selected)select(null)
  else exit()
 }
 stage.onkeydown=e=>{
  if(e.key==='Enter'){select((selected||points[0]).n,true);return}
  if(!e.key.startsWith('Arrow'))return
  e.preventDefault()
  const from=selected||points[0],horizontal=['ArrowRight','ArrowLeft'].includes(e.key)
  const direction=['ArrowRight','ArrowDown'].includes(e.key)?1:-1
  let best,rank=Infinity
  for(const p of points){
   const dx=p.position.x-from.position.x,dy=p.position.y-from.position.y
   const forward=(horizontal?dx:dy)*direction,side=Math.abs(horizontal?dy:dx)
   if(forward<=0)continue
   const score=forward+side*2+side*side/forward
   if(score<rank){best=p;rank=score}
  }
  if(best)select(best.n,true)
 }

 return {focus,update,pose:()=>({rotation:rotation.clone(),zoom}),dispose(){
  observer.disconnect()
  cancelAnimationFrame(frame)
  scene.dispose()
 }}
}
