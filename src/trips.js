import {distance,mix,streetsBetween} from './destinations.js'
import {passAt,passLength} from './mountain-road.js'
import {bridgeZ,roadHeight} from './river.js'

const dir=(a,b)=>({x:Math.sign(b.x-a.x),z:Math.sign(b.z-a.z)})
const move=(p,d,s)=>({x:p.x+d.x*s,z:p.z+d.z*s})
const offset=(p,d,k)=>({x:p.x-d.z*k,z:p.z+d.x*k})
const tangent=d=>Math.atan2(-d.z,d.x)

// Turn the route through the junctions into a lane centreline. Off-street
// aisles are shared. The road uses right-hand traffic in both directions.
export function driveRoute(from,to,redirect){
 const a=from.place,b=to.place,stops=[]
 // Retain the entire approach if a destination closes mid-trip. Continue
 // along the same street past that driveway instead of entering the lot.
 const prefix=redirect?.approach||[...from.access,a.gate]
 const via=redirect?.to.place||a
 const nodes=[...prefix,...streetsBetween(via,b),b.gate,...to.access.slice().reverse()]
 const first=from.access.length,last=nodes.length-1-to.access.length
 const path=[]
 let length=a.pass?passLength:0,depart=0,arrive=0
 function push(p){
  if(path.length)length+=distance(path.at(-1),p)
  path.push({...p,s:length})
 }
 for(const [i,p] of nodes.entries()){
  const prev=nodes[i-1],next=nodes[i+1]
  const u=prev?dir(prev,p):dir(p,next),v=next?dir(p,next):u
  const onRoad=i>=first&&i<=last
  const before=offset(p,u,onRoad&&(i>first||!prev)?.136:0)
  const after=offset(p,v,onRoad&&(i<last||!next)?.136:0)
  const curve=prev&&next&&(u.x!==v.x||u.z!==v.z)
  const radius=curve?Math.min(p.id?.52:.362,distance(prev,p)*.44,distance(p,next)*.44):0
  const entry=move(before,u,-radius),exit=move(after,v,radius)
  push(entry)
  const line=length+radius
  if(p.id)stops.push({junction:p,line:line-.851,vertical:u.x===0,turn:curve})
  if(i===first)depart=line
  if(i===last)arrive=line
  if(curve){
   const control={x:u.x?after.x:before.x,z:u.z?after.z:before.z}
   for(let j=1;j<=10;j++){
    const t=j/10
    push(mix(mix(entry,control,t),mix(control,exit,t),t))
   }
  }
 }
 const start=path[0].s,end=length
 if(b.pass)length+=passLength
 function point(s){
  if(s<start||s>end){
   const sign=s<start?-1:1,p=passAt(s<start?start-s:s-end)
   return {...offset(p,{x:p.dx,z:p.dz},sign*.136),y:p.y,bend:p.bend}
  }
  let lo=0,hi=path.length-1
  while(hi>lo+1){
   const m=(hi+lo)>>1
   if(path[m].s>s)hi=m
   else lo=m
  }
  const p=path[lo],q=path[hi]
  const at=mix(p,q,(s-p.s)/(q.s-p.s||1))
  const off=first&&s<depart-.21||to.access.length&&s>arrive+.21
  at.y=Math.abs(at.z-bridgeZ)<.24?roadHeight(at.x):off?.028:0
  return at
 }
 const back=first?distance(nodes[0],nodes[1]):0
 function pose(s){
  const p=point(s),front=point(Math.min(s+.075,length)),rear=point(Math.max(s-.075,0))
  let angle=tangent({x:front.x-rear.x,z:front.z-rear.z})
  if(back&&s<back){
   const facing=tangent(dir(nodes[1],nodes[0]))
   const turn=tangent(dir(nodes[1],nodes[2]))-facing
   angle=facing+Math.atan2(Math.sin(turn),Math.cos(turn))*Math.max(0,1-(back-s)/.391)
  }
  const pitch=Math.atan2(front.y-rear.y,distance(front,rear))
  return {...p,angle,pitch}
 }
 return {from,to,pose,point,length,stops,depart,arrive,approach:nodes.slice(0,last+1)}
}
