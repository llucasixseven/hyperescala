import * as T from 'three'
import {resident,personScale} from './crowd.js'
import {gait,stride} from './gait.js'
import {batch} from './models.js'
import {stable} from './pasture.js'
import {HOUR} from './systems.js'

const {left,front,back,bay}=stable
const wood='#855037',trim='#f0d9af',red='#ad4533'
const right=left+bay*5,center=(left+right+.64)/2,depth=front-back,z=(front+back)/2
const smooth=T.MathUtils.smoothstep

export function cowshed(q,scene){
 const {b}=q
 // Five open stalls and a narrow tack room beside them.
 b(center,.02,z,3.36,.047,depth,'#a47b47')
 b(center,.342,back,3.36,.607,.069,red)
 for(let i=0;i<5;i++){
  const x=left+(i+.5)*bay
  b(x,.049,z+.13,bay-.046,.021,.77,'#d8ab52')
  for(let k=0;k<8;k++)b(x+.2*Math.sin(k*8),.062,z+.17+.29*Math.cos(k*6.9),.12,.012,.019,k%3?'#f2ce7a':'#b98c49',0,k)
 }
 for(let i=0;i<=5;i++){
  const x=left+i*bay
  b(x,.24,z-.12,.047,.394,depth-.22,i===0||i===5?red:wood)
  b(x,.441,z-.12,.061,.032,depth-.2,trim)
  b(x,.36,front,.05,.66,.052,wood)
  b(x,.116,front,.065,.158,.07,trim)
 }
 b(right+.64,.349,z,.053,.62,depth,red)
 b(right+.103,.35,front,.193,.64,.053,red)
 b(right+.546,.35,front,.209,.64,.053,red)
 for(const side of [-1,1]){
  b(center,.788,z+side*.3,3.63,.059,.71,'#70423b',side*.332)
  b(center,.683,z+side*.645,3.64,.062,.053,trim)
  for(let i=0;i<=18;i++)b(center-1.76+i*.196,.821,z+side*.3,.024,.023,.69,'#915041',side*.332)
  const edge=side<0?left:right+.64
  for(let i=0;i<6;i++)b(edge,.622+i*.05,z,.047,.051,1.09-.117*i,red)
  b(edge,.347,z,.062,.06,1.17,trim,-.43)
 }
 b(center,.91,z,3.69,.068,.087,'#492f30')
 b(center,.613,front,3.41,.091,.069,trim)
 for(const dx of [.5,2.23,3.02])b(left+dx,.54,front-.09,.075,.087,.081,'!#ffde81')
 const parts=batch()
 resident(parts,()=>.47,5,true)
 const farmer=parts.done(),body=farmer.children[0]
 farmer.name='Fazendeiro'
 farmer.scale.setScalar(personScale)
 farmer.traverse(m=>m.castShadow=false)
 scene.add(farmer)
 const arm=new T.Matrix4(),pivot=new T.Matrix4()
 return time=>{
  const hour=(14+time/HOUR)%24,dawn=hour<12
  const u=(hour-(dawn?5.65:18.26))*HOUR
  farmer.visible=u>=0&&u<26
  if(!farmer.visible)return
  const walking=smooth(u,0,2.65)-smooth(u,23.35,26)
  const call=smooth(u,2.46,3.11)-smooth(u,22.8,23.55)
  const length=dawn?1.48:1.18
  const {joints,lift}=gait(length*walking/(stride*personScale),1-call)
  farmer.position.set(right+.32,.042+lift*personScale,front-.31+length*walking)
  farmer.rotation.y=call*(dawn?-2.36:-.87)+(u>23.35?Math.PI*(1-call):0)
  // A broad beckoning gesture on one side, hand to mouth on the other.
  for(const side of [-1,1]){
   const i=side<0?0:5
   const wave=side===1?1.94+.62*Math.sin(4.7*u):1.86
   arm.makeTranslation(side*.072,.233,0)
    .multiply(pivot.makeRotationZ(side*call*(side===1?.7+.47*Math.cos(4.7*u):.09)))
    .multiply(pivot.makeRotationX(-wave*call))
    .multiply(pivot.makeTranslation(-side*.072,-.233,0))
   for(let k=i;k<i+2;k++)joints[k].premultiply(arm)
  }
  joints.forEach((m,i)=>body.setMatrixAt(i,m))
  body.instanceMatrix.needsUpdate=true
  return {x:farmer.position.x,z:farmer.position.z,call}
 }
}
