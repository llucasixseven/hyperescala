import {properties,avenues,roads,forSale,roadStart,roadEnd} from './land.js'
import {passStart,passX} from './mountain-road.js'
import {bridgeZ} from './river.js'

export const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export const mix=(a,b,t)=>({x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t})
export const junctions=avenues.flatMap(x=>roads.map(z=>({x,z,id:x+','+z,links:[]})))
for(const a of junctions)for(const b of junctions){
 if(a.x===b.x&&Math.abs(roads.indexOf(a.z)-roads.indexOf(b.z))===1||
    a.z===b.z&&Math.abs(avenues.indexOf(a.x)-avenues.indexOf(b.x))===1)a.links.push(b)
}

// World-space entrances use the same positive local Z as the building models.
function location(kind,cx,cz,face,w,d,doorway,lot){
 const dx=[0,1,0,-1][face],dz=[1,0,-1,0][face]
 const at=(u,v)=>({x:cx+u*dz+v*dx,z:cz+v*dz-u*dx})
 const vertical=!!dx,edge=d/2+.5
 const gate=at(doorway,edge)
 const foot=at(0,edge-.419)
 return {kind,lot,at,cx,cz,w,d,face,edge,doorway,gate,foot,vertical,
  open:s=>!lot||forSale(s,lot)}
}
export const places=properties.filter(a=>['home','house','shop','park','plaza','skate','court'].includes(a.kind)).map(a=>{
 const w=a.face%2?a.d:a.w,d=a.face%2?a.w:a.d
 return location(a.kind,a.cx,a.cz,a.face,w,d,a.kind==='shop'?w*.37:w*.385,a)
})
export const homes=places.filter(a=>a.kind==='home'||a.kind==='house')
export const shops=places.filter(a=>a.kind==='shop')
export const parks=places.filter(a=>a.kind==='park'||a.kind==='plaza')
export const ramps=places.filter(a=>a.kind==='skate')
export const hotel=location('hotel',94,-8,0,10,7,3.84)
export const camp=location('camp',14,62,2,12,9,0)
camp.vertical=true
export const exits=[
 {gate:{x:roadStart(bridgeZ)+.35,z:bridgeZ}},
 {gate:{x:roadEnd(bridgeZ)-.35,z:bridgeZ}},
 {gate:{x:passX,z:passStart},vertical:true,pass:true}
].map(p=>({...p,kind:'exit',open:()=>true}))

// A garage has one assigned resident. Shops have six bookable stalls along
// the aisle at the rear. The campsite and motel have off-street parking.
for(const place of [...homes,...shops,hotel,camp,...exits]){
 const {kind,at,w,d,doorway}=place
 const bay=(x,z,via=[])=>({place,access:[at(x,z),...via]})
 if(kind==='exit')place.bays=[{place,access:[]}]
 else if(kind==='shop'){
  const z=-d/2+.764
  place.bays=Array.from({length:6},(_,i)=>{
   const x=.43*i-1.075
   return bay(x,z,[at(x,z+.66),at(doorway,z+.66)])
  })
 }else if(kind==='hotel'||kind==='camp'){
  place.bays=Array.from({length:kind==='camp'?5:8},(_,i)=>{
   const x=kind==='camp'?1.25+i*.49:i*.57-1.97
   return bay(x,kind==='camp'?-2.14:1.51,[at(x,kind==='camp'?-1.31:2.39),at(doorway,kind==='camp'?-1.31:2.39)])
  })
 }else place.bays=[bay(w*.385,-d/2+.764)]
}

export function neighbors(point,vertical,offset=0){
 const key=vertical?'z':'x',fixed=vertical?'x':'z'
 const along=junctions.filter(j=>Math.abs(j[fixed]-point[fixed])<=offset+.001)
 return [along.filter(j=>j[key]<point[key]).at(-1),along.find(j=>j[key]>point[key])].filter(Boolean)
}

// Find a route through adjacent street corners, including partial blocks at
// the two ends. A trip along the same block needs no detour to an intersection.
export function streetsBetween(a,b){
 const start=neighbors(a.gate,a.vertical),end=neighbors(b.gate,b.vertical)
 const fixed=a.vertical?'x':'z'
 if(a.gate[fixed]===b.gate[fixed]&&start.length===end.length&&start.every((n,i)=>n===end[i]))return []
 const todo=start.map(v=>({v,path:[v],cost:distance(a.gate,v)})),seen=new Set()
 let best=Infinity,route=[]
 while(todo.length){
  todo.sort((a,b)=>b.cost-a.cost)
  const {v,path,cost}=todo.pop()
  if(seen.has(v)||cost>=best)continue
  seen.add(v)
  const total=cost+distance(v,b.gate)
  if(end.includes(v)&&total<best){best=total;route=path}
  for(const n of v.links)if(!seen.has(n))todo.push({v:n,cost:cost+distance(v,n),path:[...path,n]})
 }
 return route
}
