import * as T from 'three'
import {resident,personScale} from './crowd.js'
import {batch} from './models.js'
import {avenues,roads} from './land.js'
import {fishingX,fishingZ,waterY} from './river.js'
import {fishing,weather,PROTEST_MIN} from './systems.js'
import {ring,pipe} from './shapes.js'
import {gait,sidewalkPose} from './gait.js'

function seeded(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Each route runs between two street corners. Batch the moving pieces by
// geometry rather than drawing every passer-by as a separate group.
export function streetLife(scene){
 const random=seeded(718),people=[],groups=new Map()
 const body=new T.Object3D(),pose=new T.Matrix4(),vec=new T.Vector3()
 const street=new T.Group()
 street.name='Pedestres'
 scene.add(street)
 function sidewalk(start,end,axis,vertical){
  const length=end-start-1.24
  for(let i=0;i<Math.ceil(length/6);i++){
   const q=batch(),route={start:start+.62,length,vertical,axis:axis+(random()>.5?1:-1)*(.339+random()*.047),
    offset:random()*2,speed:.16+.094*random(),scale:personScale*(.88+random()*.18),parts:[]}
   resident(q,random,people.length%5,true)
   route.headphones=people.length%4===1
   if(route.headphones){
    q.b(0,.388,-.01,.168,.022,.034,'#253657')
    for(const dir of [-1,1]){
     q.b(.078*dir,.353,-.01,.02,.076,.03,'#253657')
     q.round(.079*dir,.301,0,.058,.092,.09,'#182139')
     q.round(.109*dir,.301,0,.012,.059,.057,'#4ef1dd')
    }
   }
   const model=q.done()
   for(const m of model.children){
    if(!groups.has(m.geometry))groups.set(m.geometry,{count:0,mat:m.material})
    const group=groups.get(m.geometry)
    for(let j=0;j<m.count;j++){
     const local=new T.Matrix4(),color=new T.Color()
     m.getMatrixAt(j,local);m.getColorAt(j,color)
     route.parts.push({group,local,color,joint:m===model.children[0]&&j<10?j:-1})
     group.count++
    }
    m.dispose()
   }
   people.push(route)
  }
 }
 for(const z of roads)for(let i=1;i<avenues.length;i++)sidewalk(avenues[i-1],avenues[i],z,false)
 for(const x of avenues)for(let i=1;i<roads.length;i++)sidewalk(roads[i-1],roads[i],x,true)
 for(const [geometry,g] of groups){
  const mesh=g.mesh=new T.InstancedMesh(geometry,g.mat,g.count)
  mesh.frustumCulled=false
  street.add(mesh)
 }
 const visible=[]
 function walk(s,time,camera){
  visible.length=0
  street.visible=camera.right/camera.zoom<34
  if(!street.visible)return
  for(const g of groups.values())g.mesh.count=0
  const w=weather(s.time),night=(s.time+140)%240
  const thin=night<55||night>212?4:w.temp>39||w.name==='Chuva'?2:1
  for(let i=0;i<people.length;i+=thin){
   const a=people[i],{x,z,angle,phase,amount}=sidewalkPose(a,time)
   vec.set(x,.2,z).project(camera)
   if(Math.abs(vec.x)>1.1||Math.abs(vec.y)>1.2)continue
   visible.push({id:i,x,z,amount,speed:a.speed,headphones:a.headphones})
   const {lift,joints}=gait(phase,amount)
   body.position.set(x,.02,z)
   body.scale.setScalar(a.scale)
   body.rotation.y=angle
   body.updateMatrix()
   for(const {group,local,color,joint} of a.parts){
    const m=group.mesh
    pose.copy(joint>=0?joints[joint]:local)
    if(joint<0)pose.elements[13]+=lift
    m.setMatrixAt(m.count,pose.premultiply(body.matrix))
    m.setColorAt(m.count++,color)
   }
  }
  for(const g of groups.values())if(g.mesh.count)g.mesh.instanceColor.needsUpdate=g.mesh.instanceMatrix.needsUpdate=true
 }
 walk.people=visible
 return walk
}

export function fishingPier(scene){
 const random=seeded(200),q=batch(),anglers=new T.Group(),club=new T.Group()
 club.position.set(fishingX+.26,0,fishingZ)
 club.name='Pesqueiro do Ipê'
 const wood='#95552c',cream='#ffedbe',ink='#223743'
 for(let i=0;i<16;i++){
  q.b(-.44+i*.118,.097,0,.113,.064,1.45,i%3?'#c48449':'#e0a65f')
  if(i%5===0)for(const j of [-1,1])q.cyl(-.44+i*.118,-.19,j*.69,.092,.807,wood)
 }
 for(const j of [-1,1]){
  q.b(-.73,.42,.421*j,.065,.83,.06,wood)
  q.b(-.73,.795,0,.06,.377,1.05,'#21655f')
  // Fish silhouette on both faces of the sign.
  q.b(-.73+.034*j,.8,0,.015,.163,.438,cream)
  q.b(-.73+.034*j,.8,.268,.014,.205,.135,cream,.65)
  q.b(-.73+.046*j,.82,-.141,.015,.042,.042,ink)
 }
 q.round(.04,.214,.39,.304,.181,.247,'#207dae')
 q.b(.04,.31,.39,.326,.043,.263,cream)
 for(let i=0;i<3;i++)q.cyl(.347,.202,(i-1)*.39,.102,.147,i===1?ink:'#e2a342')
 q.b(.603,.209,0,.144,.148,1.21,wood)
 const gear=[]
 for(let i=0;i<3;i++){
  const dude=batch(),z=(i-1)*.49,x=i===1?1.17:.88
  resident(dude,random,i===1?2:5)
  const man=dude.done()
  man.scale.setScalar(personScale)
  man.position.set(x,.133,z);man.rotation.y=1.58-(i-1)*.57
  const line=batch(),rod=batch(),float=batch()
  pipe(rod,[[0,0,0],[0,.37,.382],[0,.465,.87]],.021,ink)
  line.b(0,-.5,0,.006,1,.006,cream)
  float.cyl(0,.022,0,.04,.067,'!#ff5a26')
  float.b(0,.01,0,.217,.13,.217,'!#acfaff',0,0,0,ring)
  const pole=rod.done(),wire=line.done(),bob=float.done()
  pole.position.set(.071,.181,.043)
  man.add(pole);pole.add(wire,bob)
  wire.position.set(0,.465,.87)
  anglers.add(man);gear.push({man,wire,bob})
 }
 const closed=batch()
 for(const j of [-1,1]){
  const people=batch()
  resident(people,random,5)
  const obj=people.done()
  obj.scale.setScalar(personScale)
  obj.position.set(-.048,.133,j*.31);obj.rotation.y=1.44
  closed.at(0,.133*(1-personScale),j*.31*(1-personScale),personScale)
  closed.b(.041,.46,j*.31,.018,.4,.018,wood)
  closed.b(.041,.679,j*.31,.026,.234,.371,cream)
  for(const dir of [-1,1])closed.b(.059,.681,j*.31,.015,.034,.244,'#da3831',dir*.68)
  closed.b(-.05,.093,j*.31,.12,.05,.13,wood)
  club.add(obj)
  obj.name='Reclamação'
 }
 const protest=closed.done()
 club.add(q.done(),anglers,protest);scene.add(club)
 return (s,time)=>{
  const {stage}=fishing(s)
  protest.visible=stage===2&&s.anger>=PROTEST_MIN
  for(const person of club.children)if(person.name==='Reclamação')person.visible=protest.visible
  anglers.visible=stage!==2
  gear.forEach(({man,wire,bob},i)=>{
   man.visible=!stage||i===1
   bob.position.set(0,(waterY(s.river)-.133+.013*Math.sin(time*4+i))/personScale-.181,.87)
   wire.scale.y=.465-bob.position.y
   bob.scale.setScalar(1+.2*Math.sin(time*3+i))
  })
 }
}
