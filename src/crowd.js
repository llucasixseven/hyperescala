import * as T from 'three'
import {batch} from './models.js'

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

export function marchModel(p){
 const group=new T.Group(),steps=[batch(),batch(),batch()]
 let seed=p.seed??Math.trunc(p.start*1000)
 const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const pick=a=>a[Math.floor(random()*a.length)]
 const count=p.count??(p.large?9:4),style=p.formation??0
 const lead=Math.floor(random()*Math.min(count,style===1?2:3))
 for(let i=0;i<count;i++){
  const q=steps[i%3],pos=formationSlot(style,i,count)
  const shirt=pick(clothes),skin=pick(complexions),top=pick(hair),pants=pick(['#435370','#483b46','#276084'])
  const size=.84+random()*.22
  q.at(pos.x+(random()-.5)*.022,0,pos.z-random()*.03,size)
  for(const j of [-1,1]){
   q.b(j*.033,.06,j*.016,.044,.12,.059,pants)
   q.b(j*.033,.013,j*.016+.01,.048,.027,.076,'#202c36')
   q.b(j*.071,.186,0,.036,.088,.052,shirt,0,0,j*.15)
   q.b(j*.077,.136,.009,.032,.052,.041,skin)
  }
  q.round(0,.18,0,.124,.15,.09,shirt)
  q.round(0,.299,0,.118,.12,.116,skin)
  q.round(0,.349,-.012,.128,.057,.123,top)
  const hat=random()
  if(hat<.27){
   const cap=pick(clothes)
   q.cyl(0,.375,0,.143,.058,cap)
   q.b(0,.354,.064,.118,.016,.09,cap)
  }else if(hat<.56)q.b(0,.293,-.058,.13,.115,.05,top)
  else if(hat>.83)q.cyl(0,.371,0,.114,.043,top)
  if(i===lead||i===lead+6||i===lead+11){
   const h=.538+random()*.069,paper=pick(signs),tilt=(random()-.5)*.19
   q.b(.018,.354,.066,.019,.427,.019,'#804f33')
   q.b(.018,h,.065,.327,.162,.019,paper,0,0,tilt)
   for(const side of [-1,1])for(const j of [-1,1])
    q.b(.018,h+j*.026,.065+side*.012,j===1?.238:.17,.022,.006,'#3a3944',0,0,tilt)
  }
 }
 for(const step of steps)group.add(step.done())
 group.traverse(o=>o.castShadow=false)
 return group
}

export function positionMarch(model,team,target,time){
 const {p,hit,blocked}=team
 const dx=target.x-p.origin.x,dz=target.z-p.origin.z
 let x=p.origin.x+dx*p.progress,z=p.origin.z+dz*p.progress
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
  row.position.y=(blocked?.009:.028)*Math.abs(Math.sin(time*(blocked?4:8)+i*1.19))
 })
}
