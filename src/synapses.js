import {CatmullRomCurve3,Vector3} from 'three'
import {graphNodes} from './systems.js'
import {core,owned} from './refinements.js'

export const distance=2450
export function randomSequence(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// The six families fan out from the nucleus. Each segment can move in
// front of or behind its neighbours, independently of its opening silhouette.
export function makeFibers(){
 const random=randomSequence(300),jitter=()=>random()*2-1
 const index=new Map(),children=new Map()
 const fibers=graphNodes.map((n,id)=>{
  const parent=index.get(n.from)
  const family=parent?.family??(n===core?null:n.row-1)
  const f={id,n,parent,family,point:new Vector3(),depth:parent?parent.depth+1:0,
   radius:n===core?48:n.tool?6.8+random()*2:35-3*n.col}
  index.set(n.id,f)
  if(n.from)children.set(n.from,n.id)
  return f
 })
 const runs=[]
 function grow(start,ids,target){
  const a=index.get(start).point,b=target
  const side=new Vector3(a.y-b.y,b.x-a.x,0).normalize()
  const bow=Math.hypot(b.x-a.x,b.y-a.y)*(.075+.17*random())*(random()<.5?-1:1)
  const controls=[a]
  for(let i=1;i<ids.length*2;i++){
   const t=i/(2*ids.length),wave=Math.sin(Math.PI*t)
   const p=a.clone().lerp(b,t)
   p.addScaledVector(side,bow*wave*(1+.62*Math.cos(Math.PI*t))+jitter()*7)
   p.z+=jitter()*21+wave*bow
   controls.push(p)
  }
  const spline=new CatmullRomCurve3([...controls,b])
  const points=ids.map(id=>index.get(id))
  points.forEach((f,i)=>f.point.copy(spline.getPoint((i+1)/ids.length)))
  runs.push({start:index.get(start),points})
 }
 for(const root of fibers.filter(f=>f.parent?.n===core)){
  const angle=root.family*Math.PI/3+jitter()*.09
  function target(r,side,z){
   const a=angle+side+jitter()*.041
   const u=r*(1+jitter()*.045)*(1-z/distance)
   return new Vector3(1.17*Math.sin(a)*u,Math.cos(a)*u,z)
  }
  function branch(id,side,tier){
   const group=i=>Array.from({length:4},(_,k)=>id+'-'+(i*4+k+1))
   const fan=side||1
   const fork=target([330,667,992][tier],side*.27,jitter()*(tier?390:185))
   grow(id,group(0),fork)
   // First pair leads to new abilities. Outer twigs curl back and
   // sideways to leave space around the next generation.
   const tips=[
    [[536,-.28],[536,.28],[487,-.075],[474,.087]],
    [[854,.27],[754,.04],[734,.504],[863,.435]],
    [[1200,.065],[1235,.26],[1140,.449],[1030,.49]]
   ][tier]
   tips.forEach(([r,a],i)=>{
    const ids=group(i+1),next=children.get(ids.at(-1))
    if(next)ids.push(next)
    grow(id+'-4',ids,target(r,fan*a,jitter()*(tier?565:330)))
    if(next)branch(next,side||(i===0?-1:1),tier+1)
   })
  }
  grow(core.id,[root.n.id],target(168,0,jitter()*120))
  branch(root.n.id,0,0)
 }
 separate(fibers)
 // Fit the final curves after separating the spheres. One edge belongs
 // to one purchase, including its fine companion filaments.
 for(const {start,points} of runs){
  const controls=[start.point]
  for(const p of points){
   const a=p.parent.point,b=p.point,mid=a.clone().lerp(b,.5)
   const bend=Math.min(13,a.distanceTo(b)*.105)
   mid.addScaledVector(new Vector3(jitter(),jitter(),jitter()),bend)
   controls.push(mid,b)
  }
  const spline=new CatmullRomCurve3(controls)
  points.forEach((f,i)=>{
   const steps=f.depth===1?24:12
   f.line=Array.from({length:steps+1},(_,j)=>spline.getPoint((i+j/steps)/points.length))
   f.strands=Array.from({length:f.depth===1?6:3},()=>{
    const offset=new Vector3(jitter(),jitter(),jitter()).normalize().multiplyScalar((f.depth===1?20:8)*(1+random()))
    return f.line.map((v,j)=>{
     const u=j/steps
     return v.clone().addScaledVector(offset,Math.sin(Math.PI*u)*(1+.32*Math.sin(8*u+jitter()*.38)))
    })
   })
  })
 }
 return fibers
}

// Relax the initial projection only. Rotating later always uses the same
// 3D coordinates, with actual perspective and depth testing.
function separate(fibers){
 const points=fibers.map(f=>{
  const k=1-f.point.z/distance
  return {x:f.point.x/k,y:f.point.y/k,k,r:f.radius/k+(f.n.tool?9:13),fixed:!f.n.tool}
 })
 for(let pass=0;pass<18;pass++){
  for(const a of points){
   if(a.fixed)continue
   for(const b of points){
    if(a===b)continue
    const dx=a.x-b.x,dy=a.y-b.y,gap=a.r+b.r
    if(Math.abs(dx)>gap||Math.abs(dy)>gap)continue
    const d=Math.hypot(dx,dy)
    if(d<gap&&d>0){
     const force=(gap-d)/d*.65
     a.x+=dx*force;a.y+=dy*force
    }
   }
  }
 }
 fibers.forEach((f,i)=>{
  const {x,y,k}=points[i]
  f.point.set(x*k,y*k,f.point.z)
 })
}

export function openingPulse(s,fibers){
 const depth=fibers.reduce((max,f)=>owned(s,f.n)?Math.max(max,f.depth):max,0)
 const duration=depth?Math.min(875,depth*135+80):0
 return {duration,step:duration/Math.max(1,depth)}
}

// The leading edge paints the main fiber and reveals the filaments together.
// After activation, short flashes travel out along each family at intervals.
export function signal(f,time){
 if(!f.active)return {progress:0,spark:-1}
 const progress=f.duration?Math.min(1,Math.max(0,(time-f.start)/f.duration)):1
 if(progress<1)return {progress,spark:progress||-1}
 const phase=(time-1450-f.family*634-(f.depth-1)*180)%5100
 return {progress,spark:phase>=0&&phase<180?phase/180:-1}
}
