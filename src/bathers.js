import * as T from 'three'
import {batch} from './models.js'
import {ring,rock,pine,sphere} from './shapes.js'
import {riverStatus,swimmingSpots} from './systems.js'
import {stream,halfWidth,waterY,fishingX,fishingZ} from './river.js'

const tube=new T.TorusGeometry(.166,.048,8,22).rotateX(Math.PI/2)
const band=new T.TorusGeometry(.166,.051,8,5,.38).rotateX(Math.PI/2)
const cream='#fff5d8',timber='#905537'
const outfits=['#ef5340','#1784c9','#ffc538','#964cb3','#27b687','#f68127','#3c5da5']
const complexions=['#b8663d','#e9975c','#7a412f','#edb78b','#965133']

// Each figure has its own shoulder pivots. A floating person moves with
// the tube, while the two players reach for the ball just before it lands.
function swimmer(parent,index,x,z,facing,role){
 const group=new T.Group(),q=batch()
 const shirt=outfits[index%outfits.length],skin=complexions[index%complexions.length]
 const cap=index%3!==1,hair=index%2?'#462f26':'#27222a'
 q.round(0,.037,0,.137,.172,.096,shirt)
 q.b(0,.092,.052,.09,.019,.008,cream)
 q.round(0,.18,0,.13,.136,.123,skin)
 q.round(0,.233,-.012,.142,.058,.135,hair)
 q.b(0,.193,-.057,.128,.082,.039,hair)
 for(const sign of [-1,1])q.b(sign*.03,.186,.062,.015,.016,.008,'#27252c')
 if(cap){
  q.cyl(0,.256,0,.157,.062,shirt)
  q.b(0,.235,.072,.142,.017,.079,shirt)
 }else q.b(0,.255,-.028,.114,.097,.101,hair,0,.21,.3,rock)
 if(role==='float'){
  q.b(0,.04,0,1,1,1,shirt,0,0,0,tube)
  for(let j=0;j<6;j++){
   const a=Math.PI*j/3
   q.b(0,.04,0,1,1,1,cream,0,a,0,band)
  }
 }
 const wake=batch()
 wake.b(0,.012,0,.63,.32,.51,'!#a0ede8',0,0,0,ring)
 const ripple=wake.done()
 group.add(q.done(),ripple)
 group.scale.setScalar(.55)
 const arms=[]
 for(const side of [-1,1]){
  const parts=batch()
  parts.round(0,-.026,0,.058,.075,.064,shirt)
  parts.round(0,-.103,.006,.046,.109,.051,skin)
  const arm=parts.done()
  arm.position.set(.077*side,.099,0)
  arms.push(arm);group.add(arm)
 }
 parent.add(group)
 return (t,width,reach)=>{
  const stroke=t*(role==='float'?1.28:4.4)+index*2.21
  group.position.set(x*width+.036*Math.cos(stroke*.38),.013*Math.sin(stroke)+.028*reach,z+.052*Math.cos(stroke*.57))
  group.rotation.y=facing+.13*Math.sin(stroke*.37)
  ripple.position.y=-group.position.y/group.scale.y
  ripple.scale.setScalar(.72+.23*Math.sin(stroke-.84))
  for(let i=0;i<2;i++){
   const side=i?1:-1
   arms[i].rotation.z=side*(role==='float'?1.03:.53+.11*Math.sin(stroke+i))
   arms[i].rotation.x=role==='float'?-.39:role==='play'?-1.04-reach*1.31:-1.35+.92*Math.sin(stroke+side*1.57)
  }
 }
}

function pool(scene,spot,id){
 const zone=new T.Group(),people=new T.Group(),gear=batch()
 const {z}=spot,cx=stream(z),bank=-halfWidth(z)
 zone.position.set(cx,0,z);zone.name='Banho '+id
 zone.add(people);scene.add(zone)
 if(id!==2){
  const shade=id?'#2694b5':'#ff7142'
  gear.cyl(bank-.77,.356,0,.037,.734,timber)
  gear.b(bank-.77,.777,0,1.15,.403,1.15,shade,0,.28,0,pine)
  gear.b(bank-.77,.862,0,.745,.274,.745,cream,0,.28,0,pine)
  gear.b(bank-.77,.938,0,.371,.151,.371,shade,0,.28,0,pine)
  for(const side of [-1,1]){
   gear.b(bank-.55,.009,side*.62,.69,.019,.33,side>0?'#fcb43b':'#fc6459',0,side*.17)
   for(const stripe of [-1,1])gear.b(bank-.55+stripe*.255,.022,side*.62-stripe*side*.044,.033,.015,.327,cream,0,side*.17)
  }
  gear.round(bank-.35,.119,0,.244,.225,.268,'#2376b1')
  gear.round(bank-.35,.238,0,.269,.044,.287,cream)
 }
 zone.add(gear.done())
 const swimmers=[]
 const add=(x,z,y,role)=>swimmers.push(swimmer(people,swimmers.length+id*3,x,z,y,role))
 if(id!==1){
  add(-.61,-.18,1.18,'play');add(.61,.31,-1.96,'play')
 }
 if(id!==2){
  add(id?.54:-.12,-1.12,.54,'float')
  add(id?-.36:.1,1.13,id?.37:2.12,'splash')
  add(id?-.54:-.64,id?-.19:1.42,1.29,'splash')
 }
 if(id===1)add(.36,.32,-1.93,'float')
 const ball=batch()
 ball.b(0,0,0,.17,.17,.17,'#ff643e',0,0,0,sphere)
 ball.cyl(0,0,0,.175,.047,cream)
 ball.cyl(0,0,0,.169,.026,'#ffdb31')
 const toy=ball.done()
 if(id!==1)people.add(toy)
 const drops=new T.InstancedMesh(sphere,new T.MeshBasicMaterial({color:'#caf8ff'}),18)
 drops.boundingSphere=new T.Sphere(new T.Vector3(),2.4)
 people.add(drops)
 people.traverse(m=>m.castShadow=false)
 const pose=new T.Object3D()
 return (t,level,active)=>{
  zone.visible=active
  if(!active)return
  people.position.y=waterY(level)
  const width=.44+.0056*level
  const time=t*.79+id*.45,v=time%1,along=time%2<1?v:1-v
  if(id!==1){
   toy.position.set((along-.5)*1.04*width,.304+v*(1-v)*2.13,along*.408-.138)
   toy.rotation.set(.2+time,0,time*4)
  }
  swimmers.forEach((animate,i)=>animate(t,width,id===1||i>1?0:Math.max(0,1-Math.abs(i-along)*5.3)))
  const target=id===2?(along>.5?1:0):id===1?1:3
  const at=people.children[target].position
  for(let i=0;i<drops.count;i++){
   const phase=(i*.638+t*(1.21+.31*Math.sin(i)))%1,angle=2.4*i+t*.35
   const radius=.11+phase*.25
   pose.position.set(at.x+radius*Math.cos(angle),.008+phase*(1-phase)*(.4+.32*Math.cos(i*1.3)),at.z+radius*Math.sin(angle))
   pose.scale.setScalar(.026*Math.sin(phase*Math.PI))
   pose.updateMatrix();drops.setMatrixAt(i,pose.matrix)
  }
  drops.instanceMatrix.needsUpdate=true
 }
}

// Leave a small clearing for picnic gear on the west bank.
export const atPicnic=(x,z)=>Math.abs(x-fishingX)<1.91&&Math.abs(z-fishingZ)<1.42||
 swimmingSpots.some((s,id)=>id!==2&&Math.abs(z-s.z)<1.38&&Math.abs(x-stream(s.z)+halfWidth(s.z)+.71)<1.32)
export function riverside(scene,q,rand){
 const pools=swimmingSpots.map((spot,i)=>pool(scene,spot,i))
 // Rocky riffles, reed beds and a fishing landing break up the long reaches.
 for(const [z,side,n] of [[-28,-1,11],[-24,1,7],[-9.6,-1,7],[5.41,1,6],[10.7,-1,8],[14,-1,15],[32.2,1,11],[42,-1,18]]){
  for(let j=0;j<n;j++){
   const k=z+(rand()-.5)*1.69,r=.14+rand()*.44
   const x=stream(k)+side*halfWidth(k)*(.23+.59*rand())
   q.b(x,-.31,k,r,.51+.38*rand(),r*1.16,j%3?'#85928b':'#aea88c',.12,rand()*6,.093,rock)
  }
 }
 for(const [z,side] of [[-43,1],[-25,-1],[11,1],[14,1],[31,1],[38,-1]]){
  const x=stream(z)+side*halfWidth(z)*.56
  q.b(x,-.38,z,.76,.94,1.69,'#a18c65',0,.17,0,rock)
  q.b(x,-.081,z,.64,.384,1.21,'#8ead45',0,.17,0,rock)
  for(let i=0;i<31;i++){
   const h=.18+rand()*.36
   q.b(x+rand()*.33-.167,h*.45,z+rand()*.76-.38,.055,h,.059,i%3?'#65953b':'#98bb48',0,rand()*6,.37-rand()*.74,pine)
  }
 }
 const y=26.98,x=stream(y)-halfWidth(y)-.22
 for(let i=0;i<9;i++){
  q.b(x+i*.153,.086,y,.146,.05,.681,i%2?'#d0995f':'#b97946')
  if(i%4===0)for(const dir of [-1,1])q.cyl(x+i*.153,-.18,y+dir*.28,.071,.86,timber)
 }
 const fresh=new T.Color('#ffffff'),warm=new T.Color('#fff4ad')
 return (s,time,riverMesh)=>{
  const {open,temp}=riverStatus(s)
  riverMesh.material.color.copy(fresh).lerp(warm,T.MathUtils.smoothstep(temp,25,35))
  pools.forEach((animate,i)=>animate(time,s.river,open[i]))
 }
}
