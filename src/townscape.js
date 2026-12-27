import {drawProperty,propertyModel} from './architecture.js'
import * as T from 'three'
import {batch,release,chainLink} from './models.js'
import {clearance} from './clearance.js'
import {properties,districts,cleared,sources,tiers,parkIndex} from './land.js'
import {sceneryVisibility} from './visibility.js'
import {pond} from './ponds.js'
import {mountainPark} from './park.js'

const translucent=new T.MeshBasicMaterial({transparent:true,opacity:.14,depthWrite:false})
export function townscape(scene,p,models){
 const pools=sources.map((_,i)=>i===parkIndex?mountainPark(scene):pond(scene,i)),works=new Map()
 for(const a of properties){
  if(['farm','campus','home'].includes(a.kind))continue
  const obj=propertyModel(a)
  models.set(a.k,obj)
 }
 let state,version=-1,blocks,front,fence,visibility,shape='',damage='',angle=-1
 function refresh(s){
  const jobs=properties.filter(a=>a.kind==='home'?s.lots[a.id].sold&&s.lots[a.id].progress<1:s.land.plots[a.k]&&!s.land.plots[a.k].done)
  const signature=Object.keys(s.land.plots).join('/')+'|'+jobs.map(p=>p.k+(works.has(p.k)?'*':'')).join('/')+(jobs.length?angle:'')
  if(!blocks||shape!==signature){
   shape=signature
   if(blocks)release(blocks)
   if(front)release(front)
   const q=batch(),fade=batch()
   for(const a of properties){
    const {x,z,k,kind}=a
    if(kind==='home'||kind==='campus'||kind==='farm'&&!s.land.plots[k])continue
    const obj=models.get(k)
    if(obj)obj.visible=!s.land.plots[k]
    if(s.land.plots[k]){
     if(!cleared(s,a)){
      if(!works.has(k))q.b(a.cx,.005,a.cz,a.w-.04,.025,a.d-.04,'#b69a62')
      continue
     }
     for(const part of a.cells){
      const {x,z}=districts[part]
      q.round(x,.007,z,.988,.039,.988,'#c5c18a')
      for(const i of [-1,1])q.b(x+i*.47,.031,z,.016,.012,.959,'#e4dfa1')
     }
    }else{
     const pen=jobs.some(p=>Math.hypot(a.cx-p.cx,a.cz-p.cz)<1.94&&
      (a.cx-p.cx)*Math.sin(angle)+(a.cz-p.cz)*Math.cos(angle)>.35)?fade:q
     if(obj){
      if(pen===q)continue
      obj.visible=false
     }
     drawProperty(pen,a)
    }
   }
   front=fade.done(true)
   front.traverse(m=>{if(m.material)m.material=translucent})
   blocks=q.done();scene.add(blocks,front);visibility=sceneryVisibility([blocks])
  }
 }
 function rails(s){
  const f=s.land.fence,q=batch()
  if(fence)release(fence)
  for(const [k,part] of Object.entries(f.parts)){
   // A sound barrier and the perimeter can share the same physical span.
   if(s.tiles[k]?.t===8&&s.tiles[k].hp>0)continue
   chainLink(q,f.level,{...part,security:true,damaged:part.hp<tiers[f.level-1].hp*.5,broken:!part.hp})
  }
  fence=q.done();scene.add(fence)
 }
 function sync(s){
  if(s!==state){
   for(const w of works.values())release(w.root)
   works.clear();version=-1;state=s;shape=''
  }
  if(version!==s.land.version)damage=''
  const f=s.land.fence
  const condition=f.level+':'+Object.values(f.parts).map(a=>a.hp===0?'x':a.hp<tiers[f.level-1].hp*.5?'d':'o').join('')
  if(damage!==condition){rails(s);damage=condition}
  for(const a of properties){
   const job=a.kind==='home'?s.lots[a.id]:s.land.plots[a.k]
   if(!job||a.kind==='home'&&!job.sold||job.done)continue
   const start=job.start??job.time
   if(s.time>=start+a.duration)continue
   if(!works.has(a.k))works.set(a.k,clearance(scene,a,models.get(a.k)))
   works.get(a.k).update((s.time-start)/a.duration)
  }
  for(const [k,w] of works){
   const p=districts[k],job=p.kind==='home'?s.lots[p.id]:s.land.plots[k]
   if(!job||p.kind==='home'&&!job.sold||s.time>=(job.start??job.time)+p.duration){
    release(w.root);works.delete(k);version=-1
   }
  }
  if(version!==s.land.version){refresh(s);version=s.land.version}
 }
 return (s,camera,shadows,time)=>{
  const forward=new T.Vector3().setFromMatrixColumn(camera.matrixWorld,2)
  const a=Math.atan2(forward.x,forward.z)
  if(Math.abs(a-angle)>.01){angle=a;version=-1}
  sync(s);visibility(camera,shadows)
  for(const update of pools)update(s,camera,time)
 }
}
