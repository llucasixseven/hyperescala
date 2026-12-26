import {CatmullRomCurve3,Vector3} from 'three'
import {graphNodes} from './systems.js'
import {core,owned} from './refinements.js'

export const distance=3800
export function randomSequence(seed){
 return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
}

// Place the growing tips over equal areas of a sphere. Pair them with the
// existing branches by exchanging targets until the total bending falls.
// The endpoints cover the poles as well as the equator in every generation.
function distribute(shoots,random){
 const golden=Math.PI*(3-Math.sqrt(5)),phase=random()*2*Math.PI
 const tips=shoots.map((_,i)=>{
  const z=1-2*(i+.5)/shoots.length,r=Math.sqrt(1-z*z)
  const angle=phase+golden*i
  return new Vector3(r*Math.cos(angle),r*Math.sin(angle),z)
 })
 for(let pass=0;pass<10;pass++){
  let changed=false
  for(let i=0;i<tips.length;i++)for(let j=0;j<i;j++){
   const a=shoots[i].aim,b=shoots[j].aim
   if(a.dot(tips[i])+b.dot(tips[j])>=a.dot(tips[j])+b.dot(tips[i]))continue
   ;[tips[i],tips[j]]=[tips[j],tips[i]]
   changed=true
  }
  if(!changed)break
 }
 shoots.forEach((shoot,i)=>shoot.grow(tips[i]))
}

export function makeFibers(){
 const random=randomSequence(300),jitter=()=>random()*2-1
 const vector=()=>new Vector3(jitter(),jitter(),jitter()).normalize()
 const index=new Map(),children=new Map()
 const fibers=graphNodes.map((n,id)=>{
  const parent=index.get(n.from)
  const family=parent?.family??(n===core?null:n.row-1)
  const f={id,n,parent,family,point:new Vector3(),depth:parent?parent.depth+1:0,
   radius:n===core?68:n.tool?7+random()*3:n.col===1?41:34-2*n.col}
  index.set(n.id,f)
  if(n.from)children.set(n.from,n.id)
  return f
 })
 const runs=[]
 // Interpolate the radius separately so the outer branches curl along
 // the surface instead of cutting through the centre like straight chords.
 function grow(start,ids,axis,radius){
  const origin=index.get(start),from=origin.point.clone().normalize()
  const base=origin.point.length(),target=axis.clone().multiplyScalar(radius)
  const side=new Vector3().crossVectors(axis,base?from:vector()).normalize()
  const curl=side.clone().cross(axis)
  const reach=Math.min(142,origin.point.distanceTo(target)*(.19+random()*.23))
  if(random()<.5)side.negate()
  const wave=jitter()*1.45
  const points=ids.map((id,i)=>{
   const f=index.get(id),t=(i+1)/ids.length,swing=reach*Math.sin(Math.PI*t)
   const dir=from.clone().lerp(axis,t).normalize()
   dir.addScaledVector(side,swing*(.72+.52*Math.cos(t*Math.PI*2+wave))/radius)
   dir.addScaledVector(curl,swing*Math.cos(4.4*t+wave)/radius)
   f.point.copy(dir.normalize()).multiplyScalar(base+(radius-base)*t)
   if(t<1)f.point.addScaledVector(vector(),12+16*random())
   return f
  })
  runs.push({start:origin,points})
 }
 // Stagger the inclinations of the primary tools so every branch has
 // a clear first target and the near and far hemispheres grow together.
 let layer=fibers.filter(f=>f.parent?.n===core)
 const depths=[.23,-.8,.55,-.21,.84,-.48,.14,-.86,.51,-.26,.79,-.52]
 for(const root of layer){
  const a=root.family*Math.PI/6+jitter()*.034
  const z=depths[root.family],r=Math.sqrt(1-z*z)
  const axis=new Vector3(Math.sin(a)*r,Math.cos(a)*r,z)
  grow(core.id,[root.n.id],axis,256+32*Math.abs(z)+jitter()*11)
 }
 const outer=[]
 for(let tier=0;tier<3;tier++){
  const next=[],branches=[]
  for(const tool of layer){
   const id=tool.n.id,axis=tool.point.clone().normalize()
   const group=i=>Array.from({length:4},(_,k)=>id+'-'+(i*4+k+1))
   const tilt=axis.clone().cross(vector()).normalize()
   const fork=axis.clone().addScaledVector(tilt,.14+random()*.26).normalize()
   grow(id,group(0),fork,[420,668,885][tier]+jitter()*33)
   const spread=fork.clone().cross(vector()).normalize()
   for(let i=0;i<4;i++){
    const ids=group(i+1),child=children.get(ids.at(-1))
    const tangent=spread.clone().applyAxisAngle(fork,i*Math.PI/2+jitter()*.38)
    const aim=fork.clone().addScaledVector(tangent,.38+random()*.51).normalize()
    if(child){
     ids.push(child)
     next.push(index.get(child))
    }
    const radius=child?[557,793][tier]+jitter()*45:[755,951,1050][tier]+jitter()*[184,101,39][tier]
    const list=child?branches:outer
    list.push({aim,grow:tip=>grow(id+'-4',ids,tip,radius)})
   }
  }
  distribute(branches,random)
  layer=next
 }
 distribute(outer,random)
 separate(fibers)
 // Fit the final curves after separating the spheres. One edge belongs
 // to one purchase, including its fine companion filaments.
 for(const {start,points} of runs){
  const controls=[start.point]
  for(const p of points){
   const a=p.parent.point,b=p.point,mid=a.clone().lerp(b,.5)
   const bend=Math.min(26,a.distanceTo(b)*.145)
   mid.addScaledVector(new Vector3(jitter(),jitter(),jitter()),bend)
   controls.push(mid,b)
  }
  const spline=new CatmullRomCurve3(controls)
  points.forEach((f,i)=>{
   const steps=f.depth===1?24:12
   f.line=Array.from({length:steps+1},(_,j)=>spline.getPoint((i+j/steps)/points.length))
   f.strands=Array.from({length:f.depth===1?6:3},()=>{
    const offset=new Vector3(jitter(),jitter(),jitter()).normalize().multiplyScalar((f.depth===1?30:14)*(1+random()))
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
  return {x:f.point.x/k,y:f.point.y/k,k,r:f.radius/k+(f.n.tool?6:15),fixed:!f.n.tool}
 })
 for(let pass=0;pass<8;pass++){
  for(const a of points){
   if(a===points[0])continue
   for(const b of points){
    if(a===b||a.fixed&&!b.fixed)continue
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
