import {CatmullRomCurve3,Vector3} from 'three'
import {graphNodes} from './systems.js'
import {core,owned} from './refinements.js'

// Keep the physical size of each neuron independent of the graph's span.
export const spread=3.4,distance=3800*spread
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
   const prev=tips[i]
   tips[i]=tips[j];tips[j]=prev
   changed=true
  }
  if(!changed)break
 }
 shoots.forEach((shoot,i)=>shoot.grow(tips[i]))
}

// Each trio shares one stem. The shorter shoots split off at vertices
// common to both resolutions of the spline (18 and 48 segments).
export const strandTip=k=>[1,2/3,1/2][k%3]

export function makeFibers(){
 const random=randomSequence(300),jitter=()=>random()*2-1
 const vector=()=>new Vector3(jitter(),jitter(),jitter()).normalize()
 const index=new Map(),children=new Map()
 const fibers=graphNodes.map((n,id)=>{
  const parent=index.get(n.from)
  const family=parent?.family??(n===core?null:n.row-1)
  const f={id,n,parent,family,point:new Vector3(),depth:parent?parent.depth+1:0,
   radius:n===core?82:n.tool?9+random()*3:n.col===1?54:42-2*n.col}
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
 // Give the first tools a little more room while keeping the outer shell round.
 for(const f of fibers)f.point.multiplyScalar(spread*(1.24-.24*f.point.length()/1100))
 separate(fibers)
 const tools=fibers.filter(f=>!f.n.tool)
 // Fit the final curves after separating the spheres. One edge belongs
 // to one purchase, including its fine companion filaments.
 for(const {start,points} of runs){
  const controls=[start.point]
  for(const p of points){
   const a=p.parent.point,b=p.point,mid=a.clone().lerp(b,.5)
   const bend=Math.min((p.depth===1?39:23)*spread,a.distanceTo(b)*.128)
   mid.addScaledVector(new Vector3(jitter(),jitter(),jitter()),bend)
   bendAroundTools(mid,p,tools)
   controls.push(mid,b)
  }
  const spline=new CatmullRomCurve3(controls)
  points.forEach((f,i)=>{
   const steps=f.depth===1?48:18
   f.line=Array.from({length:steps+1},(_,j)=>spline.getPoint((i+j/steps)/points.length))
   const extent=f.depth===1?73:Math.min(36,f.parent.point.distanceTo(f.point)*.18)
   f.strands=[]
   for(let k=0;k<(f.depth===1?6:3);k++){
    const tip=strandTip(k),stem=f.strands[k-k%3]||f.line
    const offset=vector().multiplyScalar(extent*(.83+.46*random()))
    const curl=vector().multiplyScalar(extent*.36)
    const phase=random()*Math.PI*2
    f.strands.push(stem.map((v,j)=>{
     const u=j/(steps*tip)
     if(u>=1||!j)return v
     const s=Math.sin(Math.PI*u)
     return v.clone().addScaledVector(offset,s*(1+.27*Math.sin(6*u+phase)))
      .addScaledVector(curl,s*Math.sin(9*u+phase))
    }))
   }
  })
 }
 return fibers
}

// Route foreground fibers around the tool icons in the opening view. Only
// the 3D control points change, so every other view retains true occlusion.
function bendAroundTools(mid,f,tools){
 const a=f.parent.point,b=f.point
 const ax=a.x/(1-a.z/distance),ay=a.y/(1-a.z/distance)
 const dx=b.x/(1-b.z/distance)-ax,dy=b.y/(1-b.z/distance)-ay
 const length=Math.hypot(dx,dy)
 if(!length)return
 const k=1-mid.z/distance
 for(const tool of tools){
  if(tool===f||tool===f.parent||tool.point.z>Math.max(a.z,b.z))continue
  const scale=1-tool.point.z/distance
  const x=tool.point.x/scale-ax,y=tool.point.y/scale-ay
  const t=(x*dx+y*dy)/(length*length)
  if(t<=0||t>=1)continue
  const limit=tool.radius/scale+22
  const offset=(dx*y-dy*x)/length
  if(Math.abs(offset)>limit+length*.16)continue
  const height=(dx*(mid.y/k-ay)-dy*(mid.x/k-ax))/length
  const weight=4*t*(1-t)
  const gap=height*weight-offset
  if(Math.abs(gap)>=limit)continue
  const push=(Math.sign(gap)||1)*Math.min(length*.48,(limit-Math.abs(gap))/weight)*k
  mid.x-=dy*push/length
  mid.y+=dx*push/length
 }
}

// Relax the initial projection only. Rotating later always uses the same
// 3D coordinates, with actual perspective and depth testing.
function separate(fibers){
 const points=fibers.map(f=>{
  const k=1-f.point.z/distance
  return {x:f.point.x/k,y:f.point.y/k,k,r:f.radius/k+(f.n.tool?19:49),fixed:!f.n.tool}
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
 const duration=depth?Math.min(740,depth*158+90):0
 return {duration,step:duration/Math.max(1,depth)}
}

// Growth starts at the receiving neuron, only once per activation. A shorter
// opening wave leaves room for the last filaments within the first second.
export function sprouting(f,time){
 if(!f.active)return 0
 if(!f.duration)return 1
 return Math.max(0,Math.min(1,(time-f.start-f.duration)/f.growTime))
}

// After activation, short flashes travel out along each family at intervals.
export function signal(f,time){
 if(!f.active)return {progress:0,spark:-1}
 const progress=f.duration?Math.min(1,Math.max(0,(time-f.start)/f.duration)):1
 if(progress<1)return {progress,spark:progress||-1}
 const travel=210
 const phase=(time-1450-f.family*740-(f.depth-1)*travel)%5950
 return {progress,spark:phase>=0&&phase<travel?phase/travel:-1}
}

// Count the root tool, its refinements and all descendant tools in its color.
export function branchTotals(fibers){
 const totals=[]
 for(const f of fibers){
  if(!f.parent)continue
  if(f.parent.n===core)totals[f.family]={label:f.n.label,active:0,total:0}
  const row=totals[f.family]
  row.total++
  if(f.active)row.active++
 }
 return totals
}
