import {CatmullRomCurve3,Vector3} from 'three'
import {graphNodes} from './systems.js'
import {owned} from './refinements.js'

// Each row gives a tool, its first fork and the tips of its four branches.
// Positions in the opening view are art-directed so the entire tree is readable
// before the player starts rotating it. Depth is in world units.
const branches={
 voz:[[4,-96,70],[13,-173,116],'traducao','narrador',[-40,-294,30],[67,-280,180]],
 arte:[[121,54,-75],[194,107,-104],'editor','video',[284,41,-192],[307,141,26]],
 logica:[[-126,54,4],[-194,96,95],'codigo','busca',[-315,131,30],[-290,34,167]],
 traducao:[[-140,-188,15],[-234,-196,-69],'libras',[-327,-230,-176],[-109,-275,52],[-75,-67,-153]],
 narrador:[[151,-164,197],[243,-154,110],'radio',[109,-273,12],[97,-54,190],[314,-222,-126]],
 editor:[[321,-31,-83],[381,-62,42],'restauro',[275,-100,129],[459,-151,-35],[495,-21,166]],
 video:[[218,199,-172],[134,218,-100],'cinema',[338,255,-215],[99,119,20],[218,303,-29]],
 codigo:[[-310,-32,33],[-390,-33,149],'agente',[-235,-90,7],[-491,-105,24],[-473,59,-26]],
 busca:[[-226,203,94],[-131,230,155],'tutor',[-100,133,108],[-324,251,5],[-215,295,209]],
 libras:[[-328,-130,-135],[-384,-169,-54],[-312,-262,72],[-455,-198,83],[-437,-106,-70],[-252,-144,-196]],
 radio:[[349,-138,55],[367,-196,-46],[279,-259,25],[206,-272,-172],[433,-168,-126],[480,-88,12]],
 restauro:[[412,58,126],[392,143,76],[323,227,121],[361,63,-51],[469,145,172],[502,39,9]],
 cinema:[[52,137,-34],[47,231,40],[157,291,144],[30,310,-31],[45,62,-167],[276,162,-155]],
 agente:[[-393,91,161],[-394,149,80],[-302,209,-35],[-359,66,17],[-442,174,150],[-492,38,87]],
 tutor:[[-58,155,200],[-41,223,99],[-145,303,163],[-43,307,2],[-70,56,201],[-283,161,120]]
}
export const distance=1500
export function randomSequence(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}
export function makeFibers(){
 const random=randomSequence(300)
 const jitter=()=>random()*2-1
 const point=([x,y,z])=>new Vector3(x*(1-z/distance),y*(1-z/distance),z)
 const positions=new Map([['core',new Vector3()]])
 const curves=new Map()
 const bundles=[]
 // Keep a single continuous spline through consecutive synapses, gently
 // deflecting its axis and varying the number of fibrils along the way.
 function grow(start,ids,target,thickness){
  const a=positions.get(start),b=point(target),d=b.clone().sub(a)
  const side=new Vector3(-d.y,d.x,0).normalize()
  const shift=Math.hypot(d.x,d.y)*(.1+.14*random())*(random()<.5?-1:1)
  const points=[a]
  for(let i=1;i<ids.length*2;i++){
   const u=i/(ids.length*2),wave=Math.sin(u*Math.PI)
   const v=a.clone().lerp(b,u)
   v.addScaledVector(side,shift*wave*(1+.54*Math.cos(u*Math.PI))+jitter()*4)
   v.z+=jitter()*13+shift*wave*.7
   points.push(v)
  }
  points.push(b)
  const path=new CatmullRomCurve3(points)
  bundles.push({start,ids,thickness})
  ids.forEach((id,i)=>{
   const count=ids.length===1?24:10
   const line=Array.from({length:count+1},(_,k)=>path.getPointAt((i+k/count)/ids.length))
   positions.set(id,line[count])
   curves.set(id,{line,thickness})
  })
 }
 for(const [id,[base,fork,...tips]] of Object.entries(branches)){
  if(!positions.has(id))grow('core',[id],base,2.2)
  const group=i=>Array.from({length:4},(_,k)=>id+'-'+(i*4+k+1))
  grow(id,group(0),fork,1.5)
  tips.forEach((tip,i)=>{
   const ids=group(i+1),next=typeof tip==='string'
   if(next)ids.push(tip)
   grow(id+'-4',ids,next?branches[tip][0]:tip,next?1.25:.65+random()*.37)
  })
 }
 const points=new Map()
 const fibers=graphNodes.map(n=>{
  const parent=points.get(n.from)
  const data={n,parent,point:positions.get(n.id).clone(),depth:parent?parent.depth+1:0,...curves.get(n.id)}
  points.set(n.id,data)
  return data
 })
 spacePoints(fibers)
 // Spread translucent strands across the whole length of each branch, so
 // they weave around the signal path without introducing false junctions.
 for(const {start,ids,thickness} of bundles){
  const last=points.get(ids.at(-1))
  const path=[points.get(start),...ids.map(id=>points.get(id))]
  const count=thickness>1.6?8:thickness>1?4:2
  last.strands=Array.from({length:count},()=>{
   const offset=new Vector3(jitter(),jitter(),jitter()).multiplyScalar(14*thickness)
   const samples=path.flatMap(({point},i)=>{
    const next=path[i+1]?.point
    if(!next)return [point]
    return [point,point.clone().lerp(next,.5).addScaledVector(offset,.65+jitter()*.2)]
   })
   const strand=samples.map((v,i)=>{
    const u=i/(samples.length-1)
    return v.clone().addScaledVector(offset,Math.sin(u*Math.PI)*(.8+jitter()*.25))
   })
   return new CatmullRomCurve3(strand).getPoints(28)
  })
 }
 return fibers
}

// Separate nearby projections once, keeping each ability fixed and carrying
// its connecting curves along with it. No camera-dependent repositioning.
function spacePoints(fibers){
 const layout=fibers.map(({point,n})=>{
  const k=1-point.z/distance
  return {x:point.x/k,y:point.y/k,k,r:n.tool?12:n.from?23:36,fixed:!n.tool}
 })
 for(let pass=0;pass<28;pass++){
  for(const a of layout){
   if(a.fixed)continue
   for(const b of layout){
    if(a===b)continue
    const dx=a.x-b.x,dy=a.y-b.y
    const gap=a.r+b.r+(b.fixed&&dy>0?12:0)
    if(Math.abs(dx)>gap||Math.abs(dy)>gap)continue
    const d=Math.hypot(dx,dy)
    if(d<gap&&d>0){
     const repulsion=(gap-d)/d*.55
     a.x+=dx*repulsion;a.y+=dy*repulsion
    }
   }
  }
 }
 fibers.forEach((f,i)=>{
  const {x,y,k}=layout[i]
  f.point.set(x*k,y*k,f.point.z)
  if(!f.parent)return
  const start=f.parent.point.clone().sub(f.line[0]),end=f.point.clone().sub(f.line.at(-1))
  f.line.forEach((v,j)=>{
   const t=j/(f.line.length-1)
   v.addScaledVector(start,1-t).addScaledVector(end,t)
  })
 })
}

// Parallel waves share the same clock at every fork. Short paths light faster.
export function openingPulse(s,fibers){
 const depth=fibers.reduce((max,f)=>owned(s,f.n)?Math.max(max,f.depth):max,0)
 const duration=depth?Math.min(875,depth*135+80):0
 const step=duration/Math.max(1,depth)
 return {duration,step}
}
