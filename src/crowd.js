import * as T from 'three'
import {pathPoint} from './navigation.js'
import {batch} from './models.js'
import {gait,stride} from './gait.js'

const clothes=['#e34632','#ffa62d','#1ba897','#ffda35','#536dda','#f1efe3','#b45185','#2d405d','#9ec648']
const complexions=['#87452f','#bc724b','#e39961','#f0b78b','#603d31']
const hair=['#36241f','#844e34','#242536','#d7934b','#dfd6c8']
const signs=['#fff4bc','#f1f7eb','#ffb76c','#aceedb','#ffdc41']

// Coordinates are relative to the front of the group. Keep every row behind it.
export function formationSlot(style,i,n){
 const columns=style===1?2:style===3?3:n<=4?n:4
 const row=Math.floor(i/columns),width=Math.min(n-row*columns,columns)
 const x=i%columns-(width-1)/2
 const stagger=[Math.abs(x)*.105,0,(i%columns)*.093,i%2*.095][style]
 return {x:x*.19+(style===3?row%2*.084-.042:0),z:-.16-row*.223-stagger}
}

// A person stands about 0.20 cells tall. The same scale applies to
// accessories such as signs, fishing rods and hats.
export const personScale=.54

// Both pedestrians and marchers use this silhouette and wardrobe.
export function resident(q,random,style=-1,walking=false){
 const pick=a=>a[Math.floor(random()*a.length)]
 const shirt=pick(clothes),skin=pick(complexions),top=pick(hair),pants=pick(['#435370','#483b46','#276084'])
 // For walkers the first ten cubes get their transforms from the shared rig.
 if(walking){
  for(const side of [-1,1])for(const c of [shirt,skin,pants,pants,'#202c36'])
   q.b(.04*side,.1,0,.04,.06,.04,c)
 }else for(const j of [-1,1]){
  q.b(j*.071,.186,0,.036,.088,.052,shirt,0,0,j*.15)
  q.b(j*.077,.136,.009,.032,.052,.041,skin)
  q.b(j*.033,.06,j*.016,.044,.12,.059,pants)
  q.b(j*.033,.013,j*.016+.01,.048,.027,.076,'#202c36')
 }
 q.round(0,.18,0,.124,.15,.09,shirt)
 q.round(0,.299,0,.118,.12,.116,skin)
 q.round(0,.349,-.012,.128,.057,.123,top)
 const hat=random()
 if(style===5){
  q.cyl(0,.362,0,.203,.023,'#e3bc62')
  q.cyl(0,.391,0,.123,.043,'#b17c35')
 }else if(hat<.27){
  const cap=pick(clothes)
  q.cyl(0,.375,0,.143,.058,cap)
  q.b(0,.354,.064,.118,.016,.09,cap)
 }else if(hat<.56)q.b(0,.293,-.058,.13,.115,.05,top)
 else if(hat>.83)q.cyl(0,.371,0,.114,.043,top)
 if(style>=0){
  for(const side of [-1,1])q.b(side*.028,.302,.059,.012,.016,.005,'#2b2637')
  if(style===1)q.b(0,.193,0,.129,.03,.097,'#fff4df')
  if(style===2)q.round(0,.183,-.067,.113,.127,.062,'#92482a')
  if(style===3)q.b(0,.132,0,.145,.069,.124,shirt)
  if(style===4||style===5)for(const j of [-1,1])q.b(j*.04,.191,.045,.044,.134,.018,style===4?'#24486d':'#617248')
 }
}

export function marchModel(p){
 const group=new T.Group(),steps=[]
 let seed=p.seed??Math.trunc(p.start*1000)
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pick=a=>a[Math.floor(random()*a.length)]
 const count=p.count??(p.large?9:4),style=p.formation??0
 const lead=Math.floor(random()*Math.min(count,style===1?2:3))
 for(let i=0;i<count;i++){
  const q=batch(),pos=formationSlot(style,i,count)
  const size=(.9+random()*.16)*personScale
  const sign=i===lead||i===lead+6||i===lead+11
  steps.push({q,pos,size,sign})
  resident(q,random,i%5,true)
  if(sign){
   const h=.538+random()*.069,paper=pick(signs),tilt=(random()-.5)*.19
   q.b(.07,.354,.111,.019,.427,.019,'#804f33')
   q.b(.018,h,.111,.327,.162,.019,paper,0,0,tilt)
   for(const side of [-1,1])for(const j of [-1,1])
    q.b(.018,h+j*.026,.111+side*.012,j===1?.238:.17,.022,.006,'#3a3944',0,0,tilt)
  }
 }
 for(const {q,pos,size,sign} of steps){
  const person=q.done()
  person.scale.setScalar(size)
  person.userData.sign=sign
  person.userData.slot=pos;person.position.set(pos.x,0,pos.z)
  group.add(person)
 }
 group.traverse(o=>o.castShadow=false)
 return group
}

export function positionMarch(model,team,target,time){
 const {p,hit,blocked,path}=team
 const length=path?.length||Math.hypot(target.x-p.origin.x,target.z-p.origin.z)
 const step=length/(1-(path?.base||0))
 const strideLength=Math.max(stride*personScale,step/(team.duration||16)/2.8)
 const travel=(p.progress-(model.userData.progress??p.progress))*step
 model.userData.progress=p.progress
 model.userData.phase=(model.userData.phase||0)+travel/strideLength
 for(const [i,person] of model.children.entries()){
  const {lift,joints}=gait(model.userData.phase+i*.319,blocked||team.dispersing||team.atGate?0:1,person.userData.sign)
  person.visible=true
  const cubes=person.children[0]
  joints.forEach((m,j)=>{m.elements[13]-=lift;cubes.setMatrixAt(j,m)})
  cubes.instanceMatrix.needsUpdate=true
  person.userData.lift=lift*person.scale.y
 }
 const gate=p.origin.gate
 const gap=gate&&path?.detour&&!path.viaGap?Math.hypot(path.points[0].x-gate.x,path.points[0].z-gate.z):Infinity
 const filing=!team.atGate&&!hit&&gap<.22
 if(team.atGate||filing){
  // Grow sideways along the sidewalk, leaving the roadway clear.
  const front=filing?pathPoint(path,p.progress):gate
  model.position.set(front.x,.034,front.z)
  model.rotation.y=Math.atan2(-gate.dx,-gate.dz)
  const n=model.children.length
  const formed=model.userData.formed??=time
  model.children.forEach((person,i)=>{
   const offset=i-(n-1)*.5
   // The first group holds the centre. New pairs join at the sides.
   const age=time-formed-Math.max(0,Math.abs(offset)-1.5)*.23
   const retreat=team.dispersing?T.MathUtils.smoothstep(p.response+.16*Math.abs(offset),1.83,3):0
   person.visible=age>=0&&retreat<1
   const side=Math.sign(offset),across=offset*(p.large?.17:.145),back=.154+.019*Math.abs(Math.sin(i*2.7+(p.formation??0)))
   const shiftX=front.x-gate.x,shiftZ=front.z-gate.z
   person.position.set(across+side*retreat*.39+gate.dz*shiftX-gate.dx*shiftZ,person.userData.lift,-back+gate.dx*shiftX+gate.dz*shiftZ)
   person.rotation.y=-offset*.035+side*retreat*1.5
   if(!filing)return
   // When the leaves give way, the centre pair leads. The rest walk
   // along the curb before entering two abreast, clear of the booth.
   const d=(p.progress-path.base)*step-gap
   const queue=Math.abs(offset)*.182
   const entered=d-queue
   if(entered<0){
    person.position.x+=side*(Math.max(Math.min(.075,Math.abs(across)),Math.abs(across)-Math.max(0,d))-Math.abs(across))
    person.rotation.y=-side*T.MathUtils.smoothstep(-entered,0,.24)*1.45
    return
   }
   const at=pathPoint(path,path.base+(gap+entered)/step)
   const dx=at.x-front.x,dz=at.z-front.z
   const angle=at.angle-model.rotation.y
   person.position.x=-gate.dz*dx+gate.dx*dz+Math.cos(angle)*side*.075
   person.position.z=-gate.dx*dx-gate.dz*dz-back-Math.sin(angle)*side*.075
   person.rotation.y=angle
  })
  return
 }
 if(path?.length&&path.detour){
  const front=pathPoint(path,p.progress)
  model.position.set(front.x,.034,front.z)
  model.rotation.y=0
  model.children.forEach((person,i)=>{
   const {x,z}=person.userData.slot
   const sidewalk=gate&&path.viaGap
   const u=p.progress+(sidewalk?-.142*i:z)/step
   const at=pathPoint(path,u)
   if(sidewalk&&u<path.base){
    const normal=(at.x-gate.x)*gate.dx+(at.z-gate.z)*gate.dz
    at.x+=(.155-normal)*gate.dx;at.z+=(.155-normal)*gate.dz
   }
   const offset=sidewalk?0:x*.76
   person.position.set(at.x-front.x+Math.cos(at.angle)*offset,person.userData.lift,at.z-front.z-Math.sin(at.angle)*offset)
   person.rotation.y=at.angle
  })
  return
 }
 const start=path?.points[0]||p.origin
 const progress=path?(p.progress-path.base)/(1-path.base||1):p.progress
 const dx=target.x-start.x,dz=target.z-start.z
 let x=start.x+dx*progress,z=start.z+dz*progress
 let angle=Math.atan2(dx,dz)
 if(hit){
  const {vertical,edge}=hit
  const gap=Math.abs(vertical?x-edge.x:z-edge.z)
  const face=vertical?Math.sign(dx)*Math.PI/2:dz>0?0:Math.PI
  const turn=1-T.MathUtils.smoothstep(gap,.39,.93)
  angle+=Math.atan2(Math.sin(face-angle),Math.cos(face-angle))*turn
  // Centre the front row on the actual panel, including oblique approaches.
  if(vertical)z+=turn*(edge.z-z)
  else x+=turn*(edge.x-x)
 }
 model.position.set(x,.034,z)
 model.rotation.y=angle
 model.children.forEach((row,i)=>{
  const {x,z}=row.userData.slot
  row.rotation.y=0
  row.position.set(x,row.userData.lift,z)
 })
}
