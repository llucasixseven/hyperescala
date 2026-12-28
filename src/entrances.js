import {batch} from './models.js'
import {key,districts} from './land.js'
import {resident,personScale} from './crowd.js'
import {gait,stride} from './gait.js'

const blue='#226cb0',ink='#1d3548',metal='#526678',trim='#e5edf0',yellow='#ffbc36'

// Local +Z points into the site. The cabin hugs the jamb, outside the lane.
export function cabin(level,ghost=false){
 const p=batch(),{round,b,cyl}=p
 p.at(-.355,0,-.292)
 p.shadow(0,.021,0,.39,.43)
 round(0,.034,0,.256,.061,.293,metal)
 round(0,.112,0,.23,.11,.27,blue)
 round(0,.224,0,.212,.123,.25,'#24526b')
 for(const side of [-1,1]){
  b(.107*side,.222,0,.009,.088,.217,'#75cbdc')
  b(0,.222,side*.127,.183,.09,.008,'#75cbdc')
  b(0,.205,side*.134,.213,.009,.012,trim)
  for(const j of [-1,1])b(side*.107,.232,j*.126,.021,.14,.021,trim)
 }
 b(.12,.17,0,.046,.018,.22,trim)
 round(0,.298,0,.278,.036,.324,trim)
 round(0,.328,0,.287,.034,.332,blue)
 cyl(.065,.366,-.081,.043,.042,'!#ffa326')
 for(let i=0;i<level;i++)b((i-(level-1)/2)*.045,.117,.138,.024,.04,.008,'!#fff3a1')
 if(level>1)cyl(-.063,.424,.068,.012,.172,ink)
 if(level>2)round(-.063,.51,.067,.069,.035,.05,trim)
 return p.done(ghost)
}

export function paving(q,s,doors){
 const paths=s.land.paths,at=new Map(doors.map(d=>[d.k,d]))
 const surface='#c3bba8'
 for(const k of new Set([...Object.keys(paths),...at.keys()])){
  const {x,z}=districts[k],gate=at.get(k)
  q.b(x,.007,z,.42,.024,.42,surface)
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const id=key(x+dx,z+dz),out=gate&&gate.dx===dx&&gate.dz===dz
   if(!out&&!(paths[k]&&(paths[id]||s.tiles[id]&&s.tiles[id].t!==9)))continue
   const len=out?.435:.29
   q.b(x+dx*(.21+len/2),.007,z+dz*(.21+len/2),dx?len:.42,.024,dz?len:.42,surface)
   for(const side of [-.195,.195])q.b(x+dx*(.21+len/2)+dz*side,.021,z+dz*(.21+len/2)+dx*side,dx?len:.019,.005,dz?len:.019,'#e2dbcc')
  }
 }
}

export function gatePreview(level){
 const base=batch()
 base.round(0,.015,0,1.19,.058,.95,'#7d9282')
 base.round(0,.048,0,.445,.017,.94,'#c3bba8')
 const item=base.done(),booth=cabin(level)
 booth.position.z=-.04
 const gate=slidingGate({staffed:true,angle:0,part:{x:0,z:-.396}})
 for(const {leaf,side} of gate.leaves)leaf.position.x=side*.207
 gate.worker.visible=false
 item.add(booth,gate.root)
 for(let i=0;i<level;i++){
  const q=batch()
  resident(q,()=>.33,4)
  const guard=q.done()
  guard.scale.setScalar(personScale)
  guard.position.set(.328-i*.176,.057,.228)
  item.add(guard)
 }
 return item
}

export function slidingGate(door){
 const {part,angle,staffed,id}=door
 const frame=batch(),{b,round}=frame
 b(0,.024,0,1,.032,.095,metal)
 for(const side of [-1,1]){
  const x=side*.432
  round(x,.184,0,.094,.36,.108,ink)
  round(x,.043,0,.127,.082,.14,'#8c948e')
  b(x,.296,0,.104,.029,.117,staffed?blue:yellow)
  round(x,.373,0,.097,.026,.111,'!#fef2af')
  b(side*.322,.027,.17,.035,.012,.24,yellow)
 }
 round(.365,.127,.085,.095,.2,.102,metal)
 b(.36,.194,.14,.048,.04,.018,'!#81edfa')
 if(staffed){
  round(0,.364,0,.93,.062,.122,blue)
  for(let j=-1;j<=1;j++)b(.073*j,.366,.063,.04,.03,.009,'!#dff8ff')
 }
 const root=frame.done()
 root.position.set(part.x,0,part.z);root.rotation.y=angle
 const leaves=[-1,1].map(side=>{
  const q=batch()
  for(let i=-4;i<=4;i++)q.b(i*.043,.18,0,.019,.233,.019,metal)
  for(const y of [.064,.285])q.b(0,y,0,.42,.035,.034,ink)
  q.b(0,.119,0,.42,.045,.035,staffed?blue:yellow)
  for(const j of [-1,1])q.b(.195*j,.18,0,.024,.261,.028,ink)
  for(let j=-2;j<=2;j++)q.b(.074*j,.119,0,.034,.045,.036,staffed?trim:ink,0,0,-.32)
  const leaf=q.done()
  leaf.position.z=-.063
  root.add(leaf)
  return {leaf,side}
 })
 const body=batch()
 resident(body,()=>.48,1,true)
 body.b(.026,.21,.048,.039,.048,.01,trim)
 const worker=body.done(),legs=worker.children[0]
 worker.name='Funcionário';worker.visible=false;root.add(worker)
 const offset=Math.abs(part.x*7+part.z*3)%12
 function update(s){
  const alarm=s.march.some(p=>p.origin?.side===id)
  const broken=!s.land.fence.parts[id]?.hp
  // A shift change is one continuous crossing. The leaves open before
  // the badge reaches the threshold and shut behind the employee.
  const cycle=((s.time+offset)%24+24)%24,entering=cycle>=12
  const t=cycle%12,pass=entering?4-t:t
  const open=broken?1:alarm?0:Math.max(0,Math.min(1,(pass-.49)*1.5,(3.27-pass)*1.5))
  for(const {leaf,side} of leaves)leaf.position.x=side*(.207+open*open*(3-2*open)*.367)
  worker.visible=!alarm&&!broken&&pass>0&&pass<4
  if(!worker.visible)return
  const turn=Math.min(1,Math.max(0,(pass-2.39)/.55))
  const x=.064+.36*Math.max(0,pass-2.665)
  const z=.8-.36*Math.min(pass,2.665)
  worker.position.set(x,z<-.12?.045:.03,z)
  worker.scale.setScalar(personScale*Math.min(1,pass*5,(4-pass)*5))
  worker.rotation.y=(entering?0:Math.PI)-turn*Math.PI/2
  const {joints}=gait(t*.36/(stride*personScale),1)
  joints.forEach((matrix,i)=>legs.setMatrixAt(i,matrix))
  legs.instanceMatrix.needsUpdate=true
 }
 return {root,update,k:door.k,leaves,worker}
}
