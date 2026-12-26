import {Quaternion,Vector3} from 'three'
import {makeFibers,distance,openingPulse,randomSequence} from './synapses.js'
import {owned,core} from './refinements.js'
import {byId} from './systems.js'

const clamp=(v,a,b)=>Math.max(a,Math.min(b,v))
const palette=['#7affee','#ffc474','#b998ff']
const axisX=new Vector3(1,0,0),axisY=new Vector3(0,1,0)
let fibers

// Render the 3D points and their filaments to the same surface. No second
// WebGL context is needed alongside the town, even on a phone.
export function brain(stage,s,select,exit,view){
 const canvas=stage.querySelector('canvas'),ctx=canvas.getContext('2d')
 const tip=stage.querySelector('.synTip')
 const random=randomSequence(71),rotation=new Quaternion(),tmp=new Vector3()
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches
 const glows=new Map()
 function glow(x,y,r,color,alpha){
  if(!glows.has(color)){
   const img=document.createElement('canvas')
   img.width=img.height=96
   const c=img.getContext('2d'),gradient=c.createRadialGradient(48,48,0,48,48,48)
   for(const [t,a] of [[0,'ff'],[.12,'9a'],[.35,'44'],[.65,'14'],[1,'00']])gradient.addColorStop(t,color+a)
   c.fillStyle=gradient;c.fillRect(0,0,96,96)
   glows.set(color,img)
  }
  ctx.globalAlpha=alpha
  ctx.drawImage(glows.get(color),x-r,y-r,2*r,2*r)
 }
 function dot(x,y,r,color,alpha=1){
  ctx.globalAlpha=alpha
  ctx.fillStyle=color
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
 }
 fibers??=makeFibers()
 const index=new Map()
 const points=fibers.map(f=>{
  const {n,line}=f,parent=index.get(n.from)
  const family=parent?.parent?parent.family:n===core?0:(n.row-1)/2
  const p={...f,parent,family,phase:random()*6.28,delay:0,duration:0,
   marker:stage.querySelector('#node-'+n.id),position:{},screen:line?.map(()=>({})),
   threads:f.strands?.map(strand=>strand.map(()=>({})))}
  index.set(n.id,p)
  return p
 })
 const dust=Array.from({length:700},()=>new Vector3((random()-.5)*1320,(random()-.5)*880,(random()-.5)*730))
 const wave=openingPulse(s,points)
 let until=0,frame=0,dirty=true,selected,hover,zoom=1,x=0,y=0,w,h,unit,originX,originY,drift
 const trace=new Set()
 function update(id){
  const start=performance.now()
  for(const p of points){
   p.active=owned(s,p.n)
   p.reach=!p.active&&p.parent.active
   if(p.parent&&p.active&&(!id||p.n.id===id)){
    p.delay=id?start:start+65+(p.depth-1)*wave.step
    p.duration=reduce?0:id?260:wave.step
    until=Math.max(until,p.delay+p.duration)
   }
  }
  render()
 }
 function project(v,out){
  tmp.copy(v).applyQuaternion(rotation)
  const perspective=distance/(distance-tmp.z)
  out.x=originX+tmp.x*unit*zoom*perspective
  out.y=originY+tmp.y*unit*zoom*perspective
  out.z=tmp.z
 }
 function layout(){
  originX=w/2+x;originY=h/2+y
  for(const p of points){
   project(p.point,p.position)
   if(p.line)p.line.forEach((v,i)=>project(v,p.screen[i]))
   p.strands?.forEach((strand,k)=>strand.forEach((v,i)=>project(v,p.threads[k][i])))
   const big=p.n===core?1.48:p.reach||p.active||selected===p?1:.78
   p.r=p.n.tool?(p.reach?5:3.1)*clamp(unit*Math.sqrt(zoom),.78,1.65)*clamp(1+p.position.z/950,.64,1.5):
    big*(h<=510?13:17)*clamp(Math.sqrt(zoom),.87,1.23)
  }
  dirty=false
 }
 // Two fine companion strands follow the same path, parting between synapses.
 function wire(p,fraction,color,width,opacity,offset=0){
  const a=p.screen,last=a.length-1,end=last*fraction
  ctx.beginPath()
  ctx.moveTo(a[0].x,a[0].y)
  let px,py
  for(let i=1;i<=Math.ceil(end);i++){
   const t=Math.min(i,end),u=t/last
   const bend=Math.sin(u*Math.PI)*offset*unit*zoom
   const k=t-i+1
   px=a[i-1].x+(a[i].x-a[i-1].x)*k+bend*Math.sin(p.phase+u*3)
   py=a[i-1].y+(a[i].y-a[i-1].y)*k+bend*Math.cos(p.phase+u*4)
   ctx.lineTo(px,py)
  }
  ctx.globalAlpha=opacity
  ctx.lineWidth=width
  ctx.strokeStyle=color
  ctx.stroke()
  if(fraction<1){
   glow(px,py,24,color,1)
   dot(px,py,3,'#fff')
  }
 }
 function draw(now){
  frame=0
  if(!stage.isConnected||!stage.getClientRects().length)return
  if(drift){
   const u=reduce?1:clamp((now-drift.time)/210,0,1)
   x=drift.x+drift.dx*(1-(1-u)**3)
   y=drift.y+drift.dy*(1-(1-u)**3)
   dirty=true
   if(u===1)drift=null
  }
  if(dirty)layout()
  ctx.clearRect(0,0,w,h)
  ctx.globalCompositeOperation='lighter'
  const mote={}
  for(const d of dust){
   project(d,mote)
   dot(mote.x,mote.y,clamp(.8+mote.z/700,.24,1.7),'#5bbaff',clamp(.25+mote.z/2400,.08,.6))
  }
  const scale=clamp(unit*Math.sqrt(zoom),.72,1.65)
  for(const p of points){
   const {z}=p.position
   p.lit=!p.parent||!p.duration?1:clamp((now-p.delay)/p.duration,0,1)
   if(!p.parent)continue
   const width=p.thickness*scale,focus=trace.has(p)
   const bright=clamp(.65+z/940,.28,1)
   const tone=p.family===2?'#4079fb':p.family===0?'#2ccbf9':'#479ffe'
   if(p.threads){
    ctx.beginPath()
    for(const thread of p.threads){
     ctx.moveTo(thread[0].x,thread[0].y)
     for(let i=1;i<thread.length;i++)ctx.lineTo(thread[i].x,thread[i].y)
    }
    ctx.globalAlpha=.26*bright;ctx.strokeStyle=tone;ctx.lineWidth=.85*scale
    ctx.stroke()
   }
   wire(p,1,tone,width+4,.09*bright)
   wire(p,1,tone,width,.92*bright)
   wire(p,1,'#76dcff',.75,.56*bright,5*p.thickness)
   wire(p,1,tone,.68,.62*bright,-8*p.thickness)
   if(p.reach||focus)wire(p,1,focus?'#ffac62':'#77eafe',width+.35,focus?.56:.25)
   if(p.active&&p.lit>0){
    const color=palette[p.family]
    wire(p,p.lit,color,width+1.4,.97)
    wire(p,p.lit,color,width+7,.19)
   }
  }
  const order=points.slice().sort((a,b)=>a.position.z-b.position.z)
  for(const p of order){
   const {x:px,y:py,z}=p.position
   const active=p.active&&p.lit===1,focus=p===selected||p===hover
   const color=p.n===core?'#c1fa52':focus?'#fff4c2':active?palette[p.family]:p.reach?'#6bffed':'#499cff'
   const r=p.r
   if(p.marker){
    const el=p.marker
    el.style.transform=`translate3d(${px}px,${py}px,0)`
    el.style.setProperty('--radius',r+'px')
    el.style.setProperty('--tone',color)
    el.style.zIndex=focus?5:p.n===core?4:p.reach||active?3:1
    el.dataset.state=focus?'focus':active?'active':p.reach?'ready':'locked'
    el.setAttribute('aria-pressed',p===selected)
    glow(px,py,r*4,color,active||p.reach?.5:.23)
   }else{
    const strength=clamp(.73+z/880,.38,1)
    glow(px,py,r*5,color,active||p.reach||focus?.85:strength*.53)
    dot(px,py,r,color,active||focus||p.reach?1:strength*.82)
    dot(px,py,r*.49,'#e7faff',strength)
    if(focus||p.reach){
     ctx.strokeStyle=color;ctx.lineWidth=1.3;ctx.globalAlpha=1
     ctx.beginPath();ctx.arc(px,py,r+4,0,Math.PI*2);ctx.stroke()
    }
   }
  }
  if(now<until||drift)render()
 }
 function render(){
  if(!frame)frame=requestAnimationFrame(draw)
 }
 function resize(){
  if(stage.clientWidth===w&&stage.clientHeight===h)return
  w=stage.clientWidth;h=stage.clientHeight
  const ratio=Math.min(devicePixelRatio,2)
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0)
  unit=Math.min(w/1100,h/710)
  x=y=0;dirty=true;drift=null
  render()
 }
 const observer=new ResizeObserver(resize)
 observer.observe(stage)
 resize()
 if(view){rotation.copy(view.rotation);zoom=view.zoom}
 update()

 function highlight(p){
  trace.clear()
  for(let a=p;a&&!a.active;a=a.parent)trace.add(a)
  render()
 }
 function focus(n,center=false){
  if(dirty)layout()
  selected=index.get(n?.id)
  hover=null;tip.hidden=true
  highlight(selected)
  if(selected){
   const {x:px,y:py}=selected.position
   const card=stage.nextElementSibling
   const portrait=card.offsetWidth>w*.65
   const space=portrait?w:w-card.offsetWidth-32
   const available=portrait?h-card.offsetHeight-24:h
   if(center||px>space-16||px<26||py<40||py>available-50)
    drift={x,y,dx:space*.54-px,dy:available*.46-py,time:performance.now()}
  }else if(zoom===1)drift={x,y,dx:-x,dy:-y,time:performance.now()}
  stage.classList.toggle('inspecting',!!selected)
 }
 function pick(e){
  const a=e.clientX,b=e.clientY
  let best,score=Infinity
  for(const p of points){
   const dist=Math.hypot(p.position.x-a,p.position.y-b)
   const limit=p.n.tool?(e.pointerType==='touch'?15:9):p.r+4
   const rank=dist-(p.marker?p.r*.55:0)
   if(dist<=Math.max(limit,p.r+4)&&rank<score){best=p;score=rank}
  }
  return best
 }
 function hint(p){
  if(p===hover)return
  hover=p
  stage.style.cursor=p?'pointer':'grab'
  tip.hidden=!p?.n.tool
  if(!tip.hidden){
   tip.textContent=byId.get(p.n.tool).label+' · '+p.n.label
   tip.style.left=clamp(p.position.x,90,w-90)+'px'
   tip.style.top=(p.position.y<52?p.position.y+48:p.position.y-18)+'px'
  }
  highlight(p||selected)
 }
 function zoomAt(ratio,a,b){
  const next=clamp(zoom*ratio,.56,6)
  x+=(a-w/2-x)*(1-next/zoom)
  y+=(b-h/2-y)*(1-next/zoom)
  zoom=next
  dirty=true;render()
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
   const k=3.3/Math.max(300,h)/Math.sqrt(zoom)
   rotation.premultiply(new Quaternion().setFromAxisAngle(axisY,dx*k))
   rotation.premultiply(new Quaternion().setFromAxisAngle(axisX,-dy*k)).normalize()
  }
  dirty=true;render()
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
 return {focus,update,pose:()=>({rotation:rotation.clone(),zoom}),dispose(){observer.disconnect();cancelAnimationFrame(frame)}}
}
