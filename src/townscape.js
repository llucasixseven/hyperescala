import {drawProperty,propertyModel} from './architecture.js'
import * as T from 'three'
import {batch,release,chainLink} from './models.js'
import {clearance} from './clearance.js'
import {paving,slidingGate} from './entrances.js'
import {jobFor,workDuration,workElapsed,gates,properties,districts,cleared,sources,tiers,parkIndex} from './land.js'
import {sceneryVisibility} from './visibility.js'
import {lawn,buildGrid} from './terrain.js'
import {pond} from './ponds.js'
import {mountainPark} from './park.js'

const translucent=new T.MeshBasicMaterial({transparent:true,opacity:.14,depthWrite:false})
export function townscape(scene,p,models,machines=[]){
 const pools=sources.map((_,i)=>i===parkIndex?mountainPark(scene):pond(scene,i)),works=new Map()
 for(const a of properties){
  if(['farm','campus','home'].includes(a.kind))continue
  const obj=propertyModel(a)
  models.set(a.k,obj)
 }
 let state,version=-1,blocks,front,grid,fence,visibility,shape='',damage='',angle=-1
 function refresh(s){
  const jobs=properties.filter(a=>a.kind==='home'?s.lots[a.id].sold&&s.lots[a.id].progress<1:s.land.plots[a.k]&&!s.land.plots[a.k].done)
  const signature=Object.keys(s.land.plots).join('/')+'|'+s.lots.map(a=>a.progress>=1?1:0).join('')+'|'+jobs.map(p=>p.k+(works.has(p.k)?'*':'')).join('/')+(jobs.length?angle:'')
  if(!blocks||shape!==signature){
   shape=signature
   if(blocks)release(blocks)
   if(front)release(front)
   if(grid)release(grid)
   const q=batch(),fade=batch(),lines=batch()
   for(const a of properties){
    const {k,kind}=a
    if(kind==='campus'||kind==='farm'&&!s.land.plots[k])continue
    const obj=models.get(k)
    if(kind==='home'?!s.lots[a.id].sold:!s.land.plots[k]){
     if(kind==='home')continue
     if(obj)obj.visible=true
     const pen=jobs.some(p=>Math.hypot(a.cx-p.cx,a.cz-p.cz)<1.94&&
      (a.cx-p.cx)*Math.sin(angle)+(a.cz-p.cz)*Math.cos(angle)>.35)?fade:q
     if(obj){
      if(pen===q)continue
      obj.visible=false
     }
     drawProperty(pen,a)
    }else{
     if(obj)obj.visible=false
     if(!cleared(s,a))continue
     const x=a.cx-a.w/2,z=a.cz-a.d/2
     let seed=(a.x+10)*101+a.z
     lawn(q,()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),x,z,a.w,a.d)
     buildGrid(lines,x,z,a.w,a.d)
    }
   }
   grid=lines.done();scene.add(grid)
   front=fade.done(true)
   front.traverse(m=>{if(m.material)m.material=translucent})
   blocks=q.done();scene.add(blocks,front);visibility=sceneryVisibility([blocks])
  }
 }
 let slides=[]
 function rails(s,departing){
  const f=s.land.fence,q=batch()
  if(fence)release(fence)
  const doors=gates(s),openings=new Set(doors.map(d=>d.id))
  paving(q,s,doors)
  for(const [id,part] of Object.entries(f.parts)){
   if(openings.has(id))continue
   if(departing.some(a=>Math.abs(part.x-a.cx)<=a.w/2&&Math.abs(part.z-a.cz)<=a.d/2))continue
   chainLink(q,f.level,{...part,damaged:part.hp<tiers[f.level-1].hp*.5,broken:!part.hp})
  }
  fence=q.done();scene.add(fence)
  slides=doors.map(slidingGate)
  for(const door of slides)fence.add(door.root)
 }
 function sync(s){
  machines.length=0
  if(s!==state){
   for(const w of works.values())release(w.root)
   works.clear();version=-1;state=s;shape=''
  }
  if(version!==s.land.version)damage=''
  const f=s.land.fence
  const departing=properties.filter(p=>{
   const job=jobFor(s,p)
   return job?.departure&&workElapsed(s,job)<0
  })
  const condition=departing.map(p=>p.k).join('/')+'|'+Object.entries(s.tiles).map(([k,t])=>k+'='+t.t).join(';')+':'+f.level+':'+Object.values(f.parts).map(a=>a.hp===0?'x':a.hp<tiers[f.level-1].hp*.5?'d':'o').join('')
  if(damage!==condition){rails(s,departing);damage=condition}
  for(const a of properties){
   const job=a.kind==='home'?s.lots[a.id]:s.land.plots[a.k]
   if(!job||a.kind==='home'&&!job.sold||job.done)continue
   const elapsed=workElapsed(s,job)
   if(elapsed>=workDuration(a))continue
   if(!works.has(a.k))works.set(a.k,clearance(scene,a,models.get(a.k)))
   const work=works.get(a.k)
   work.update(Math.max(0,elapsed)/workDuration(a),elapsed<0?1+elapsed/job.departure:1)
   if(elapsed>=0)machines.push(...work.engines)
  }
  for(const [k,w] of works){
   const p=districts[k],job=p.kind==='home'?s.lots[p.id]:s.land.plots[k]
   if(!job||p.kind==='home'&&!job.sold||workElapsed(s,job)>=workDuration(p)){
    release(w.root);works.delete(k);version=-1
   }
  }
  if(version!==s.land.version){refresh(s);version=s.land.version}
 }
 function city(s,camera,shadows,time,buildMode){
  const forward=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,2)
  const a=Math.atan2(forward.x,forward.z)
  if(Math.abs(a-angle)>.01){angle=a;version=-1}
  sync(s)
  for(const door of slides)door.update(s)
  grid.visible=buildMode;visibility(camera,shadows)
  for(const update of pools)update(s,camera,time)
 }
 city.pickGate=ray=>{
  for(const door of slides)if(ray.intersectObject(door.root).length)return districts[door.k]
 }
 return city
}
