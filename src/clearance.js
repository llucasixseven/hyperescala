import * as T from 'three'
import {batch} from './models.js'
import {resident,personScale} from './crowd.js'
import {gait,stride} from './gait.js'
import {homes} from './district.js'
import {rock} from './shapes.js'

const clamp=n=>Math.min(1,Math.max(0,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
// Integrate a trapezoidal speed curve. Its inverse tells the scenery when
// the cutting edge reaches a given point, even during braking.
const ramp=.17
function travel(t){
 t=clamp(t)
 if(t>1-ramp)return 1-travel(1-t)
 return (t<ramp?t*t/(2*ramp):t-ramp/2)/(1-ramp)
}
function passage(d){
 d=clamp(d)
 if(d>.5)return 1-passage(1-d)
 const x=d*(1-ramp)
 return x<ramp/2?Math.sqrt(2*ramp*x):x+ramp/2
}
const tire='#283440',steel='#687981',hub=new T.CylinderGeometry(.5,.5,1,12)
const rigs={
 trees:['Harvester florestal','#a2bd22'],home:['Escavadeira','#ffae1b'],house:['Escavadeira','#ffae1b'],
 shop:['Rompedor hidráulico','#e45828'],museum:['Guindaste de demolição','#ffc438'],
 farm:['Trator agrícola','#427d52'],grader:['Trator de esteiras','#f49424']
}
function part(parent,build){
 const q=batch();build(q)
 const item=q.done();parent.add(item);return item
}
// The nose points down local -Z. Each lane cuts from the street into the parcel.
function machine(root,type){
 const [name,paint]=rigs[type],wheels=type==='farm'||type==='trees'
 const truck=part(root,q=>{
  q.shadow(0,.005,0,.96,1.38)
  for(const j of [-1,1]){
   q.shadow(.237*j,.006,0,.35,1.14)
   if(!wheels)q.round(.227*j,.099,0,.158,.198,.846,tire)
  }
  q.round(0,.269,0,.49,.217,.756,paint)
  q.round(-.076,.506,.08,.322,.321,.361,'#1b3543')
  for(const j of [-1,1])q.b(-.076+.166*j,.54,.072,.02,.186,.26,'#80cdde')
  q.b(-.076,.54,-.104,.266,.19,.02,'#95deee')
  q.round(-.076,.68,.08,.373,.044,.4,paint)
  q.cyl(.028,.73,.166,.068,.071,'!#ff7f00')
  q.b(0,.291,.385,.332,.113,.029,tire)
  for(const i of [-1,1])q.b(.19*i,.34,-.381,.061,.052,.03,'!#fffbe5')
 })
 truck.name=name
 // Each axle rotates about its own centre. Ground contact is independent
 // of the hydraulic arm and the tracks turn at the vehicle's road speed.
 const axles=(wheels?[-1,1]:[-1,0,1]).map(i=>{
  const r=wheels?(i===1?.18:.137):.085
  const wheel=part(truck,q=>{
   for(const side of [-1,1]){
    q.b(.24*side,0,0,r*2,.158,r*2,tire,0,0,Math.PI/2,hub)
    q.b(.25*side,0,0,r*1.28,.163,r*1.28,wheels?paint:steel,0,0,Math.PI/2,hub)
    q.b(.335*side,0,0,.015,.22*r,.84*r,tire)
    if(wheels)for(let k=0;k<12;k++){
     const angle=k*Math.PI/6
     q.b(.24*side,r*.977*Math.cos(angle),r*.977*Math.sin(angle),.167,.014,r*.19,'#39424a',angle)
    }
   }
  })
  wheel.position.set(0,wheels?r:.103,i*.28)
  return {wheel,r}
 })
 const crane=type==='museum',grader=type==='grader'||type==='farm',wood=type==='trees'
 const boom=part(truck,q=>{
  if(grader){
   for(const i of [-1,1])q.b(.21*i,0,-.27,.049,.062,.55,steel)
   q.round(0,.02,-.48,.97,.326,.076,paint,-.19)
   q.b(0,-.114,-.516,.99,.061,.085,steel)
   if(type==='farm')for(let j=-3;j<=3;j++)q.b(j*.129,-.071,-.59,.038,.09,.31,tire,.23)
  }else{
   const len=crane?2.43:.77
   q.round(0,0,-len/2,.095,.112,len,paint)
   q.b(0,.083,-len*.45,.059,.049,len*.71,steel)
   if(crane)for(let j=0;j<12;j++)q.b(0,-.075,-.1-j*.198,.084,.066,.18,paint,.55)
  }
 })
 boom.position.set(grader?0:.132,grader?.196:.36,grader?-.022:-.167)
 const forearm=part(boom,q=>q.round(0,0,crane?-.87:-.302,crane?.016:.082,crane?.016:.087,crane?1.75:.656,crane?tire:paint))
 forearm.position.z=crane?-2.42:-.726
 const head=part(forearm,q=>{
  if(crane)q.b(0,0,0,.486,.486,.486,tire,0,0,0,rock)
  else if(wood){
   q.b(0,0,0,.172,.34,.158,tire)
   q.cyl(0,-.134,0,.485,.052,steel)
   for(const j of [-1,1])q.b(.135*j,0,-.104,.07,.091,.25,paint,0,j*.4)
  }else if(type==='shop'){
   q.round(0,-.06,0,.142,.384,.146,tire)
   q.cyl(0,-.35,0,.05,.226,steel)
  }else{
   q.round(0,-.117,0,.325,.218,.142,tire)
   for(let j=-2;j<=2;j++)q.b(.073*j,-.209,.05,.028,.04,.208,steel)
  }
 })
 head.position.z=crane?-1.74:-.583
 forearm.visible=!grader
 const dust=part(truck,q=>{
  for(let i=0;i<10;i++)q.b(.35*Math.sin(i*17),.16*Math.sin(i*7),.14*Math.cos(i),.29,.19,.24,wood?'#b4ac63':'#ddc59c',0,i,.4,rock)
 })
 return (u,stroke,distance,speed)=>{
  for(const {wheel,r} of axles)wheel.rotation.x=-distance/r
  boom.rotation.x=grader?.042*stroke:crane?1.09:wood?.478+.072*stroke:type==='shop'?1.01+.124*stroke:.88+.21*stroke
  forearm.rotation.x=crane?-Math.PI/2-boom.rotation.x+.56*stroke:wood?-1.23:-1.59+.13*stroke
  head.rotation.x=-boom.rotation.x-forearm.rotation.x+(wood||crane||type==='shop'?0:stroke*.24)
  if(type==='shop')head.position.y=.033*Math.sin(74*u)*speed
  dust.position.set(0,.132+stroke*.028,grader?-.59:-1.13)
  dust.scale.setScalar((.52-.13*stroke)*speed)
  return truck
 }
}

// Snapshot the actual instance matrices, including rotated houses, yard props,
// crop height and tree families. Never mutate the source meshes or the saved game.
function contents(original,root,p){
 const batches=[],basis=new T.Matrix4().makeRotationY(-root.rotation.y)
 original.updateWorldMatrix(true,true)
 const fromWorld=new T.Matrix4().makeTranslation(-p.cx,0,-p.cz)
 const livestock=[]
 function visit(node){
  if(node.name==='Fazendeiro')return
  if(node.name.startsWith('Vaca ')){
   const cow=node.clone()
   cow.position.applyMatrix4(fromWorld).applyMatrix4(basis)
   cow.rotation.y=-Math.PI/2
   livestock.push({cow,from:cow.position.clone()});root.add(cow)
   return
  }
  if(node.isInstancedMesh){
   const mesh=node.clone(),data=[]
   mesh.frustumCulled=false
   root.add(mesh)
   const frame=basis.clone().multiply(fromWorld).multiply(node.matrixWorld)
   for(let i=0;i<mesh.count;i++){
    const base=new T.Matrix4()
    node.getMatrixAt(i,base);base.premultiply(frame)
    const tree=node.userData.trees?.[i]
    const pivot=tree?new T.Vector3(tree[0],0,tree[1]).applyMatrix4(frame):new T.Vector3().setFromMatrixPosition(base)
    const {x,y,z}=pivot
    const extent=new T.Vector3().setFromMatrixScale(base)
    data.push({base,x,y,z,tree,shade:mesh.material.transparent,extent})
   }
   batches.push({mesh,data})
  }
  for(const child of node.children)visit(child)
 }
 for(const child of original.children)visit(child)
 return {batches,livestock}
}

// Walk from the actual door, then turn along the pavement away from
// the driveway. Space departures out so nobody walks through a neighbour.
function evacuation(root,p,original,width,depth){
 const count=p.kind==='home'?homes[p.id].people:p.kind==='shop'?5:p.kind==='museum'?6:p.kind==='house'?3:2
 const door=original.userData.exit??(p.kind==='chapel'?{x:-.124,z:.39}:p.kind==='farm'?{x:.536-p.cx,z:-5.12-p.cz}:{x:0,z:.65})
 const curb=depth/2+.082,forward=curb-door.z
 const distance=forward+Math.min(3.3,width/2+door.x+.24)
 const walkers=[]
 let seed=p.x*17+p.z*719
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<count;i++){
  const q=batch()
  resident(q,random,i%4,true)
  if(i%2)q.b(.132,.117,0,.118,.128,.11,'#ac683a')
  const body=q.done()
  body.name='Saída '+(i+1);root.add(body)
  walkers.push(body)
 }
 return t=>{
  for(const [i,body] of walkers.entries()){
   const start=.019+i*.077
   const d=(t-start)*distance/(.942-.077*(count-1))
   body.visible=d>0&&d<distance
   if(!body.visible)continue
   body.position.set(door.x-Math.max(0,d-forward),d<forward?.068:.045,door.z+Math.min(d,forward))
   body.rotation.y=-Math.PI*.5*smooth((d-forward+.084)/.168)
   body.scale.setScalar(personScale*smooth((distance-d)*5))
   const legs=body.children[0],{joints}=gait(d/(stride*personScale))
   joints.forEach((m,j)=>legs.setMatrixAt(j,m))
   legs.instanceMatrix.needsUpdate=true
  }
 }
}
export function clearance(scene,p,original){
 const root=new T.Group(),wood=p.kind==='trees',field=p.kind==='farm'
 root.name=wood?'Corte e retirada':'Demolição'
 root.position.set(p.cx,0,p.cz)
 root.rotation.y=p.face*Math.PI/2
 const width=p.face%2?p.d:p.w,depth=p.face%2?p.w:p.d
 scene.add(root)
 const {batches,livestock}=contents(original,root,p)
 const type=rigs[p.kind]?p.kind:'grader'
 const count=wood||field||type==='grader'?Math.ceil(width/2.55):1
 const laneWidth=width/count
 const evacuate=p.departure?evacuation(root,p,original,width,depth):null
 // Leave clearance for the rear axle inside the new perimeter.
 const front=depth*.5-.48,driveTime=.735
 const crews=Array.from({length:count},(_,i)=>{
  const rig=field&&i===Math.floor(count/3)?'house':type
  const reach=rig==='grader'||rig==='farm'?.57:rig==='museum'?1.34:1.12
  const start=.071+.012*Math.sin(i*3.7)
  return {move:machine(root,rig),x:(i+.5)*laneWidth-width/2,reach,start,run:front+depth*.5-reach}
 })
 function arrival(x,z){
  const {reach,run,start}=crews[Math.min(count-1,Math.max(0,Math.floor((x+width/2)/laneWidth)))]
  return start+driveTime*passage((front-z-reach)/run)
 }
 const scraps=batch()
 for(const {data} of batches)for(const a of data){
  const {x,y,z,tree,shade,extent}=a
  const upper=clamp(y/(type==='museum'?2:.81))
  const floor=!tree&&(shade||y<.056&&extent.y<.1)
  a.floor=floor
  a.start=Math.max(.048,arrival(x,z)+(tree||floor?0:.028-.08*upper))
  if(!tree&&!floor&&extent.y>.24&&extent.x>.3){
   for(let k=-2;k<=2;k++)scraps.b(x+.134*k,.106,z+.12*Math.cos(7*k),.23,.175,.246,k%2?'#b47857':'#c2a58c',.37,k,.21,rock)
  }
  if(tree&&extent.x<.14&&!shade){
   scraps.cyl(x,.083,z,extent.x*1.16,.137,'#98633b')
   scraps.cyl(x,.154,z,extent.x,.009,'#f0bf76')
  }
 }
 const rubble=scraps.done();root.add(rubble)
 const dirt=batch(),rows=Math.ceil(depth*2)
 for(let i=0;i<count;i++)for(let j=0;j<rows;j++){
  const x=(i+.5)*laneWidth-width/2,z=depth/2-(j+.5)*depth/rows
  dirt.b(x,.032,z,laneWidth,.017,depth/rows+.002,j%3?'#b09865':'#b69a62')
  for(const side of [-1,1])dirt.b(x+.237*side,.041,z,.135,.006,depth/rows*.83,'#906e46')
 }
 const soil=dirt.done();root.add(soil)
 const marks=[...rubble.children,...soil.children].map(mesh=>{
  const list=[]
  for(let i=0;i<mesh.count;i++){
   const base=new T.Matrix4();mesh.getMatrixAt(i,base)
   const [x,,z]=base.elements.slice(12)
   list.push({base,at:arrival(x,z)})
  }
  return {mesh,list,isSoil:mesh.parent===soil}
 })
 const m=new T.Matrix4(),tmp=new T.Matrix4()
 const engines=crews.map((_,i)=>({id:p.k+'/'+i,position:new T.Vector3()}))
 return {root,engines,update(u,leaving=1){
  evacuate?.(leaving)
  const active=leaving>=1
  soil.visible=rubble.visible=active
  for(const [i,{move,x,run,start}] of crews.entries()){
   const t=clamp((u-start)/driveTime),distance=run*travel(t)
   const speed=clamp(Math.min(t,1-t)/ramp)
   const stroke=Math.sin(17*u+i*4.4)*smooth(u*12)*smooth((1-u)*9)
   const vehicle=move(u,stroke,distance,speed)
   vehicle.visible=active
   vehicle.position.set(x,.043,front-distance)
   engines[i].position.copy(vehicle.position).applyQuaternion(root.quaternion).add(root.position)
   engines[i].speed=speed
  }
  for(const {cow,from} of livestock){
   const walk=smooth(leaving)
   cow.position.z=from.z+walk*(depth/2-.27-from.z)
   cow.scale.setScalar(.49*smooth((1-leaving)*10))
  }
  for(const {mesh,data} of batches){
   for(const [i,a] of data.entries()){
    const {x,y,z,tree,base,shade,floor}=a
    const t=u-a.start
    if(t<=0)m.copy(base)
    else if(tree&&!shade){
     // Each crown and its trunk hinge at the same root, then get hauled away.
     const fall=clamp(t/.136),scale=1-smooth((t-.135)/.114)
     m.makeTranslation(x,.053*fall,z)
      .multiply(tmp.makeRotationX(-1.47*fall*fall))
      .multiply(tmp.makeScale(scale,scale,scale))
      .multiply(tmp.makeTranslation(-x,0,-z)).multiply(base)
    }else if(floor){
     const k=1-smooth(t/.14)
     m.makeScale(1,k,1).multiply(base)
     if(!k)m.makeScale(0,0,0)
    }else{
     const drop=smooth(t/.135),k=1-smooth((t-.109)/.093)
     m.makeTranslation(x+.127*drop*Math.sin(x*7),y*(1-drop)+.093*drop,z-.11*drop)
      .multiply(tmp.makeRotationZ(.47*drop*Math.sin(z*4+x)))
      .multiply(tmp.makeScale(k,k*(1-.87*drop),k))
      .multiply(tmp.makeTranslation(-x,-y,-z)).multiply(base)
    }
    mesh.setMatrixAt(i,m)
   }
   mesh.instanceMatrix.needsUpdate=true
  }
  for(const {mesh,list,isSoil} of marks){
   for(const [i,{at,base}] of list.entries()){
    const k=isSoil?smooth((u-at+.014)*26):smooth((u-at-.069)*21)*smooth((1-u)*9)
    mesh.setMatrixAt(i,k?m.copy(base).scale(tmpScale.setScalar(k)):m.makeScale(0,0,0))
   }
   mesh.instanceMatrix.needsUpdate=true
   mesh.frustumCulled=false
  }
 }}
}
const tmpScale=new T.Vector3()
