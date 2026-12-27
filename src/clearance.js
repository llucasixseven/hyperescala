import * as T from 'three'
import {batch} from './models.js'
import {rock} from './shapes.js'

const clamp=n=>Math.min(1,Math.max(0,n))
const smooth=n=>{n=clamp(n);return n*n*(3-2*n)}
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
  q.shadow(0,.072,0,.94,1.26)
  for(const j of [-1,1]){
   if(!wheels)q.round(.225*j,.132,0,.143,.183,.83,tire)
   for(let i=-1;i<=1;i++){
    if(!i&&wheels)continue
    const r=wheels?(i===1?.36:.26):.14
    q.b(.24*j,wheels?r/2+.025:.133,i*.28,r,.158,r,tire,0,0,Math.PI/2,hub)
    q.b(.24*j+.01*j,wheels?r/2+.025:.133,i*.28,r*.61,.163,r*.61,wheels?paint:steel,0,0,Math.PI/2,hub)
   }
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
 return (u,stroke)=>{
  boom.rotation.x=grader?.042*stroke:crane?1.09:wood?.385+.086*stroke:.77+.39*stroke
  forearm.rotation.x=crane?-Math.PI/2-boom.rotation.x+.56*stroke:wood?-1.27:-1.63+.195*stroke
  head.rotation.x=-boom.rotation.x-forearm.rotation.x+(wood||crane?0:stroke*.38)
  if(type==='shop')head.position.y=.079*Math.sin(112*u)
  dust.position.set(0,.204+stroke*.071,grader?-.59:-1.13)
  dust.scale.setScalar((.64-.28*stroke)*smooth(u*13)*smooth((1-u)*9))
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
 const crews=Array.from({length:count},(_,i)=>machine(root,field&&i===Math.floor(count/3)?'house':type))
 const wobble=i=>.032*Math.sin(i*3.7)
 const arrival=(x,z)=>.07+.72*(.5-z/depth)+wobble(Math.max(0,Math.min(count-1,Math.floor((x+width/2)/laneWidth))))
 const scraps=batch()
 for(const {data} of batches)for(const a of data){
  const {x,y,z,tree,shade,extent}=a
  const upper=clamp(y/(type==='museum'?2:.81))
  const floor=!tree&&(shade||y<.056&&extent.y<.1)
  a.floor=floor
  a.start=arrival(x,z)+(tree||floor?0:.054-.129*upper)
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
  dirt.b(x,.046,z,laneWidth,.017,depth/rows+.002,j%3?'#b09865':'#b69a62')
  for(const side of [-1,1])dirt.b(x+.222*side,.059,z,.116,.015,depth/rows*.83,'#906e46')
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
 return {root,update(u){
  for(const [i,move] of crews.entries()){
   const stroke=Math.sin(33*u+i*4.4),travel=clamp((u-.07-wobble(i))/.72)
   const vehicle=move(u,stroke)
   vehicle.position.set((i+.5)*laneWidth-width/2+.12*stroke,.04,Math.min(depth*.5-.33,depth*(.5-travel)+(type==='grader'||field?.48:1.04)))
   vehicle.scale.setScalar(Math.min(1,width*.68)*smooth((1-u)*8))
  }
  for(const {cow,from} of livestock){
   const walk=smooth(u*4)
   cow.position.z=from.z+walk*(depth/2-.27-from.z)
   cow.scale.setScalar(.49*smooth((.28-u)*15))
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
    const k=isSoil?smooth((u-at-.043)*14):smooth((u-at-.069)*21)*smooth((1-u)*9)
    mesh.setMatrixAt(i,k?m.copy(base).scale(tmpScale.setScalar(k)):m.makeScale(0,0,0))
   }
   mesh.instanceMatrix.needsUpdate=true
   mesh.frustumCulled=false
  }
 }}
}
const tmpScale=new T.Vector3()
