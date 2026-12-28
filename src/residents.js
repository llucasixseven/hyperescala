import * as T from 'three'
import {resident,personScale} from './crowd.js'
import {batch} from './models.js'
import {neighborhood} from './routines.js'
import {fishingX,fishingZ,waterY} from './river.js'
import {fishing,weather,PROTEST_MIN} from './systems.js'
import {ring,pipe} from './shapes.js'
import {gait} from './gait.js'

function seeded(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}

// Render the shared walking rig in batches, independently of simulation visibility.
export function streetLife(scene){
 const random=seeded(718),groups=new Map()
 const {people,reset,step}=neighborhood(random)
 const body=new T.Object3D(),pose=new T.Matrix4(),vec=new T.Vector3()
 const street=new T.Group()
 street.name='Pedestres'
 scene.add(street)
 for(const route of people){
   const q=batch()
   route.scale=personScale*(.88+random()*.18);route.parts=[]
   resident(q,random,route.tourist?5:route.id%5,true)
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
 }
 for(const [geometry,g] of groups){
  const mesh=g.mesh=new T.InstancedMesh(geometry,g.mat,g.count)
  mesh.frustumCulled=false
  street.add(mesh)
 }
 const visible=[],tmp=new T.Object3D(),color=new T.Color()
 const props=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),people.length*40)
 props.frustumCulled=false;street.add(props)
 function box(x,y,z,w,h,d,c,rx=0,ry=0,rz=0){
  tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz)
  tmp.updateMatrix()
  props.setMatrixAt(props.count,pose.multiplyMatrices(body.matrix,tmp.matrix))
  props.setColorAt(props.count++,color.set(c))
 }
 function accessories(a,t){
  if(a.tourist){
   box(.154,.095,-.04,.111,.187,.107,'#993d26')
   box(.15,.199,-.04,.025,.041,.041,'#382e2b')
  }
  if(a.board&&a.mode!=='bench'){
   const riding=a.riding,x=riding?0:.127,y=riding?-.016:.135
   box(x,y,0,.136,.031,.489,'#e06d23',0,0,riding?0:1.45)
   box(x,y+.018,0,.121,.009,.456,'#25334c',0,0,riding?0:1.45)
   for(const k of [-1,1])for(const j of [-1,1])
    box(riding?.058*k:x+.03,riding?-.049:y+k*.058,.157*j,.041,.046,.052,'#faf1be')
  }
  if(a.mode==='picnic'){
   for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++)
    box(i*.202,-.011,.248+j*.202,.207,.018,.207,(i+j)%2?'#ffecbe':'#dd4537')
   box(.268,.073,.287,.279,.159,.187,'#bc793b')
   box(.268,.165,.287,.292,.042,.203,'#ffe78d')
   box(-.21,.037,.531,.211,.036,.192,'#f7ecc7')
   box(-.21,.089,.531,.108,.063,.088,'#d74416')
  }
  if(a.mode==='feed'){
   const u=(t*.91)%1
   box(.075,.197+u*(1-u)*.614-u*.178,u*.76,.027,.026,.032,'#ffbf37')
   for(let i=0;i<4;i++){
    const phase=t*2+i*3.41,x=.267*(i-1.5)+.08*Math.sin(phase)
    const y=.045+.058*Math.max(0,Math.sin(phase*2.1))**4,z=.771+.151*Math.cos(phase)
    box(x,y,z,.094,.083,.156,i%2?'#516276':'#a2683f')
    box(x,y+.041+.033*Math.cos(phase*3),z-.087,.071,.079,.087,'#343749')
    box(x,y+.038+.033*Math.cos(phase*3),z-.133,.044,.027,.046,'#ffb927')
    for(const k of [-1,1])box(x+.062*k,y+.039,z,.089,.026,.134,'#8798a6',0,0,k*(y>.06?Math.sin(t*22):-.61))
   }
  }
 }
 function walk(s,time,camera){
  visible.length=0
  street.visible=camera.right/camera.zoom<34
  if(!street.visible)return
  props.count=0
  for(const g of groups.values())g.mesh.count=0
  for(const a of people){
   if(a.mode==='home')continue
   const {x,z,angle,phase,amount}=a
   vec.set(x,.2,z).project(camera)
   if(Math.abs(vec.x)>1.1||Math.abs(vec.y)>1.2)continue
   visible.push({id:a.id,x,z,amount:a.riding?0:amount,speed:a.speed||.23,headphones:a.headphones})
   const {lift,joints}=gait(phase,a.riding?0:amount)
   const seated=a.mode==='bench'||a.mode==='picnic'
   body.position.set(x,a.y+(a.riding?.039:0)+(a.mode==='bench'?.032:0),z)
   body.scale.setScalar(a.scale)
   body.rotation.set(a.pitch||0,angle,0,'YXZ')
   body.updateMatrix()
   accessories(a,time)
   if(seated||a.riding){
    for(const j of [0,5]){
     const d=j?1:-1
     if(seated){
      joints[j+2].makeScale(.044,.05,.096).setPosition(.035*d,.112,.038)
      joints[j+3].makeScale(.041,.091,.042).setPosition(.035*d,.071,.08)
      joints[j+4].setPosition(.035*d,.027,.103)
     }else{
      joints[j+4].setPosition(.024*d,.014,.104*d)
      for(const n of [2,3]){
       joints[j+n].makeRotationX(d*.721).scale(new T.Vector3(.047,.082,.05))
        .setPosition(.024*d,n===2?.091:.046,(n===2?.026:.078)*d)
      }
      joints[j].makeRotationZ(d*.89).scale(new T.Vector3(.038,.116,.04)).setPosition(d*.105,.209,0)
      joints[j+1].setPosition(d*.152,.177,0)
     }
    }
   }
   if(a.mode==='feed'){
    const k=.84+.55*Math.sin(time*5.72)
    joints[5].makeRotationX(-k).scale(new T.Vector3(.037,.106,.052)).setPosition(.074,.206,.054)
    joints[6].setPosition(.075,.23-.114*Math.cos(k),.115*Math.sin(k))
   }
   for(const {group,local,color,joint} of a.parts){
    const m=group.mesh
    pose.copy(joint>=0?joints[joint]:local)
    if(joint<0)pose.elements[13]+=lift
    m.setMatrixAt(m.count,pose.premultiply(body.matrix))
    m.setColorAt(m.count++,color)
   }
  }
  if(props.count)props.instanceMatrix.needsUpdate=props.instanceColor.needsUpdate=true
  for(const g of groups.values())if(g.mesh.count)g.mesh.instanceColor.needsUpdate=g.mesh.instanceMatrix.needsUpdate=true
 }
 return Object.assign(walk,{people:visible,step,reset})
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
