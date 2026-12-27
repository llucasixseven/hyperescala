import * as T from 'three'
import {batch} from './models.js'

const {sin,cos,PI}=Math
const boots='#1c293b',white='#f3f9ff'
const skin=['#b16641','#f3b879','#8a4a31','#df9260','#70412e']
const hair=['#2a2530','#743b28','#2c2431','#e8ad52','#362b26']
const uniforms={
 lab:[white,'#445572'],power:['#ef7935','#344459'],solar:['#26b4bc','#29405c'],
 guard:['#385879','#192740'],office:['#da6795','#41425f'],tech:['#4284d0','#253958']
}
// The torso, head, arms and legs have separate pivots, including seated poses.
export function worker(scene,index,role,seated=false){
 const group=new T.Group(),torso=new T.Group()
 scene.add(group);group.add(torso)
 const [shirt,pants]=uniforms[role],tone=skin[index%skin.length],locks=hair[index%hair.length]
 const helmet=role==='power'||role==='solar',cap=role==='guard',phase=index*2.37
 function limb(parent,x,y,z,populate){
  const q=batch()
  populate(q)
  const obj=q.done()
  obj.position.set(x,y,z);parent.add(obj);return obj
 }
 const waist=seated?.51:.67
 torso.position.y=waist
 limb(torso,0,0,0,({b,round})=>{
  round(0,.296,0,.52,.67,.338,shirt)
  b(0,.442,.174,.092,.31,.017,role==='lab'?'#289cad':pants)
  b(.141,.38,.18,.118,.093,.018,helmet?'#fff049':'#c8ebfe')
  if(helmet)b(0,.164,0,.538,.066,.352,'#fefdc6')
  if(cap)b(0,.094,0,.528,.088,.358,boots)
 })
 const head=limb(torso,0,.635,0,({b,round,cyl})=>{
  round(0,.233,0,.505,.49,.484,tone)
  round(0,.433,-.01,.55,.196,.524,locks)
  b(0,.26,-.202,.53,.32,.114,locks)
  for(const side of [-1,1]){
   b(side*.116,.215,.245,.047,.07,.026,boots)
   b(side*.253,.204,-.011,.073,.13,.089,tone)
   b(side*.239,.329,0,.049,.157,.41,locks)
  }
  if(index%3===1||role==='lab'&&index%2===0){
   b(0,.225,.257,.486,.111,.018,boots)
   for(const side of [-1,1])b(.12*side,.231,.27,.177,.069,.012,'#88d6e7')
  }
  if(helmet||cap){
   const paint=cap?pants:role==='solar'?white:'#ffba20'
   cyl(0,.482,0,.68,.19,paint)
   b(0,.422,.165,.592,.054,.46,paint)
   if(helmet)b(0,.566,0,.1,.064,.54,paint)
  }else if(index%3===0)round(0,.361,-.292,.337,.3,.265,locks)
 })
 const limbs=[-1,1].map(side=>{
  const arm=limb(torso,side*.314,.52,0,({round})=>round(0,-.144,0,.144,.364,.175,shirt))
  const elbow=limb(arm,0,-.306,0,({round})=>{
   round(0,-.118,0,.139,.266,.155,shirt)
   round(0,-.29,0,.14,.143,.155,tone)
  })
  const leg=limb(group,side*.143,waist,0,({round})=>round(0,-.17,0,.207,.35,.243,pants))
  const foot=limb(leg,0,-.306,0,({round})=>{
   round(0,-.14,0,.203,.32,.22,pants)
   round(0,-.289,.04,.213,.145,.324,boots)
  })
  if(seated){leg.rotation.x=-PI/2;foot.rotation.x=PI/2}
  return {side,arm,elbow,leg,foot}
 })
 function animate(t,x,z,angle,action='idle'){
  const walk=action==='walk',writing=action==='write',wash=action==='wash'
  const u=t+phase,step=t*8.3+phase
  group.position.set(x,walk?.042*Math.abs(sin(step)):0,z)
  group.rotation.y=angle
  head.rotation.y=.28*sin(u*1.2)+.09*sin(2.3*u)
  head.rotation.x=(wash?.34:seated?.11:0)+.065*cos(u*1.63)
  torso.rotation.x=wash?.24+.12*sin(3*t):seated?.085:.025*sin(u*2.4)
  torso.rotation.y=walk?.096*cos(step):.06*cos(u)
  for(const {side,arm,elbow,leg,foot} of limbs){
   const swing=side*sin(step)
   if(!seated){
    leg.rotation.x=walk?-.48*swing:0
    foot.rotation.x=walk?Math.max(0,side*cos(step))*.55:0
   }
   arm.rotation.z=side*.06
   arm.rotation.x=walk?.43*swing:seated?-.49+.08*sin(7*u+side):-.09+.04*cos(2*u)
   elbow.rotation.x=seated?-1+.21*sin(12*u+side):-.23
   if(writing&&side===1){
    arm.rotation.x=-1.66-.25*sin(4*u);arm.rotation.z=.51*sin(u*1.48)
    elbow.rotation.x=-.52+.15*cos(u*7)
   }
   if(wash){
    arm.rotation.x=-.91-.24*sin(t*3);elbow.rotation.x=-.49
   }
  }
 }
 animate.grip=(side,target)=>limbs[side].elbow.localToWorld(target.set(0,-.29,.009))
 return animate
}

// Dwell at each station, turn and walk to the next one.
export function rounds(animate,stops){
 return t=>{
  const duration=stops.reduce((n,s)=>n+s[4]+s[5],0)
  let u=t%duration
  for(let i=0;i<stops.length;i++){
   const [x,z,angle,job,wait,walk]=stops[i]
   if(u<wait){animate(t,x,z,angle,job);return job}
   u-=wait
   if(u<walk){
    const [X,Z]=stops[(i+1)%stops.length]
    animate(t,x+(X-x)*u/walk,z+(Z-z)*u/walk,Math.atan2(X-x,Z-z),'walk')
    return 'walk'
   }
   u-=walk
  }
 }
}
