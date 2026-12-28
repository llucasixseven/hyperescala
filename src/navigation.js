// Progress remains normalized across detours so guards, negotiation and old
// saves keep their timing. Each bend has a distance along the remaining walk.
const key=(x,z)=>x+','+z
const distance=(a,b)=>Math.hypot(b.x-a.x,b.z-a.z)
export function pathPoint(path,u){
 const {points,base,length}=path,d=(u-base)*length/(1-base||1)
 let i=1
 while(i<points.length-1&&points[i].d<d)i++
 const a=points[i-1],b=points[i],t=(d-a.d)/(b.d-a.d||1)
 return {x:a.x+(b.x-a.x)*t,z:a.z+(b.z-a.z)*t,angle:Math.atan2(b.x-a.x,b.z-a.z)}
}

function crossings(walls,a,b){
 const dx=b.x-a.x,dz=b.z-a.z,hits=[]
 for(const edge of walls){
  const vertical=!Number.isInteger(edge.x)
  const t=vertical?(edge.x-a.x)/dx:(edge.z-a.z)/dz
  if(!(t>1e-12&&t<=1))continue
  const off=vertical?a.z+dz*t-edge.z:a.x+dx*t-edge.x
  if(Math.abs(off)<=.500001)hits.push({t,edge,vertical})
 }
 return hits
}

// Breadth-first layers prioritize the number of fences breached, then steps.
// Keep the one-cell shoulder outside the site available to reach a distant gap.
function around(start,goal,open,edges,occupied){
 const root={x:Math.round(start.x),z:Math.round(start.z),walls:0}
 let queue=[root],later=[]
 const visited=new Set(),directions=[[1,0],[0,1],[-1,0],[0,-1]]
 while(queue.length){
  for(let i=0;i<queue.length;i++){
   const a=queue[i],k=key(a.x,a.z)
   if(visited.has(k))continue
   visited.add(k)
   if(a.x===goal.x&&a.z===goal.z){
    const points=[]
    for(let v=a;v;v=v.prev)points.unshift({x:v.x,z:v.z})
    return {points,walls:a.walls}
   }
   for(const [dx,dz] of directions){
    const x=a.x+dx,z=a.z+dz,k=key(x,z)
    if(visited.has(k)||occupied(k)||!open(x,z))continue
    const wall=edges.has(key(a.x+dx/2,a.z+dz/2))
    ;(wall?later:queue).push({x,z,prev:a,walls:a.walls+Number(wall)})
   }
  }
  queue=later;later=[]
 }
}

export function navigate(s,p,open){
 const goal=s.tiles[p.k],id=key(p.origin.x,p.origin.z),prior=p.path?.id===id?p.path:null
 const walls=new Map()
 for(const wall of Object.values(s.land.fence.parts)){
  const k=key(wall.x,wall.z)
  if(wall.hp>0&&!walls.has(k))walls.set(k,wall)
 }
 const signature=[p.k,s.land.version,...Object.keys(s.tiles),...walls.keys()].join('|')
 if(prior?.signature===signature)return prior
 const base=prior?p.progress:0
 const from=prior?pathPoint(prior,base):p.origin
 // At a contact point a newly opened route must start on the approach side.
 const start=prior&&base>prior.base?pathPoint(prior,base-1e-10):from
 const occupied=k=>k!==p.k&&!!s.tiles[k]&&s.tiles[k].t!==9
 const direct=distance(start,goal),hits=crossings(walls.values(),start,goal)
 let obstruction=false
 for(let j=1;j<direct*5;j++){
  const t=j/(direct*5)
  if(occupied(key(Math.round(start.x+(goal.x-start.x)*t),Math.round(start.z+(goal.z-start.z)*t)))){obstruction=true;break}
 }
 let points=[start,goal],detour=false,viaGap=false
 const gate=p.origin.gate
 const nearGate=gate&&distance(start,gate)<.22&&
  (start.x-gate.x)*gate.dx+(start.z-gate.z)*gate.dz>=-1e-7
 if(hits.length||obstruction||nearGate){
  const alternate=around(start,goal,open,walls,occupied)
  // Aim at the actual gate even when the server is far off-axis. A free
  // route through a breach takes precedence over forcing any closed panel.
  if(nearGate&&(!walls.has(key(gate.x,gate.z))||alternate?.walls!==0)){
   const inside={x:gate.x-gate.dx*.5,z:gate.z-gate.dz*.5}
   const walk=around(inside,goal,open,walls,occupied)
   if(walk){points=[start,...walk.points];detour=true}
  }else if(alternate?.points.length>1&&(alternate.walls<hits.length||obstruction&&alternate.walls<=hits.length)){
   points=alternate.points
   if(distance(start,points[0])>.00001)points.unshift(start)
   detour=true
   viaGap=hits.length>alternate.walls
  }
 }
 // Cells outside a gate lie on the road centreline. Walk parallel to
 // the fence on the pavement until the route turns through the opening.
 if(gate&&viaGap){
  for(let i=1;i<points.length-1;i++){
   const p=points[i]
   if(Math.abs((p.x-gate.x)*gate.dx+(p.z-gate.z)*gate.dz-.5)>.001)break
   points[i]={x:p.x-.345*gate.dx,z:p.z-.345*gate.dz}
  }
  if(points.length>2&&distance(start,points[1])<.23)points.splice(1,1)
 }
 let length=0
 points=points.map((a,i)=>{
  if(i)length+=distance(points[i-1],a)
  return {x:a.x,z:a.z,d:length}
 })
 // Only new distance counts. Rebuilding the same route after an unrelated
 // building upgrade must not keep extending the countdown.
 const previous=prior?prior.length*(1-base)/(1-prior.base||1):direct
 const scale=Math.max(4,distance(p.origin,goal))*(1-base||1)
 const extra=Math.abs(length-previous)<1e-7?0:(length-previous)/scale
 const factor=Math.max(1,(prior?.factor||1)+extra)
 return {points,id,signature,length,base,detour,viaGap,factor}
}

export function firstBarrier(s,p,path){
 const edges=Object.values(s.land.fence.parts).filter(e=>e.hp>0)
 if(!edges.length)return null
 let hit=null
 for(let i=1;i<path.points.length;i++){
  const a=path.points[i-1],b=path.points[i]
  for(const {edge,t,vertical} of crossings(edges,a,b)){
   const u=path.base+(1-path.base)*(a.d+t*(b.d-a.d))/path.length
   if(u>=p.progress-1e-7&&u<1&&(!hit||u<hit.u))hit={edge,u,vertical}
  }
  if(hit)return hit
 }
 return null
}
