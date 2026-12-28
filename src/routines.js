import {homes,shops,parks,ramps,hotel,camp,junctions,neighbors,distance,mix} from './destinations.js'
import {walkSignal} from './traffic.js'
import {weather} from './systems.js'

// Each corner has a separate sidewalk on each side. Short links across the
// asphalt require a walk signal, even on a return trip or while skating.
const corners=new Map()
const key=(j,x,z)=>j.id+'/'+x+'/'+z
for(const j of junctions)for(const x of [-1,1])for(const z of [-1,1]){
 corners.set(key(j,x,z),{x:j.x+.419*x,z:j.z+.419*z,j,dx:x,dz:z,links:[]})
}
for(const a of corners.values()){
 const {j,dx,dz}=a
 a.links.push(corners.get(key(j,-dx,dz)),corners.get(key(j,dx,-dz)))
 for(const b of j.links){
  if((b.x-j.x)*dx>0)a.links.push(corners.get(key(b,-dx,dz)))
  if((b.z-j.z)*dz>0)a.links.push(corners.get(key(b,dx,-dz)))
 }
}
function access(p){
 return neighbors(p.foot,p.vertical,.43).map(j=>corners.get(key(j,Math.sign(p.foot.x-j.x),Math.sign(p.foot.z-j.z)))).filter(Boolean)
}
export function walkingRoute(a,b){
 const start=access(a),finish=access(b)
 if(start.length&&start.length===finish.length&&start.every(p=>finish.includes(p)))return [a.foot,b.foot]
 const queue=start.map(p=>[p]),seen=new Set(start)
 for(const path of queue){
  const p=path.at(-1)
  if(finish.includes(p))return [a.foot,...path,b.foot]
  for(const q of p.links)if(!seen.has(q)){seen.add(q);queue.push([...path,q])}
 }
 return [a.foot,b.foot]
}

function visit(place,i){
 const {at,w,d,kind}=place
 if(kind==='skate'){
  const lane=i%2?.258:-.656
  return {place,type:'ramp',lane,steps:[at(-.604,1.06),at(-.604,lane),at(0,lane)]}
 }
 if(kind==='park'||kind==='plaza'){
  if(i%4===2&&w>=4&&d>=4)return {place,type:'picnic',steps:[at(-.84,1.105)]}
  if(i%4===3)return {place,type:'feed',steps:[at(.6,.68)]}
  return {place,type:'bench',steps:[at((i%2?1:-1)*w*.279,.339)]}
 }
 return {place,type:'shop',steps:[at(0,d*.5-.59)]}
}

export function neighborhood(random){
 const people=[],occupied=new Map()
 // Household size varies with the lot. Each resident keeps a home and a
 // preferred activity; visits to other destinations rotate through the day.
 for(const [i,home] of homes.entries()){
  const size=1+(home.w*home.d>=25?1:0)+Math.floor(random()*3)
  for(let j=0;j<size;j++){
   const id=people.length
   people.push({id,home,offset:random(),speed:.182+.084*random(),headphones:id%4===1,board:id%9===1})
  }
 }
 const residents=people.length
 for(let i=0;i<hotel.bays.length+camp.bays.length;i++)people.push({id:people.length,tourist:true})
 let tick=0
 function choose(a,s,initial=false){
  const local=list=>list.filter(p=>p.open(s)).sort((u,v)=>distance(a.home.foot,u.foot)-distance(a.home.foot,v.foot))
  const index=a.id
  const skate=local(ramps),options=local([...shops,...parks])
  const spot=a.board&&skate.length?skate[0]:options[Math.floor(random()*Math.min(6,options.length))]
  if(!spot){a.mode='home';a.wait=12;return}
  a.visit=visit(spot,index)
  if(initial){
   const sites=[...ramps,...parks].filter(p=>p.open(s))
   const k=Math.floor(index/4)
   if(k<sites.length){
    a.visit=visit(sites[k],index)
    if(sites[k].kind==='skate')a.board=true
   }
  }
  const place=a.visit.place
  a.route=[a.home.at(0,a.home.d*.5-.49),...walkingRoute(a.home,place),...a.visit.steps]
  a.segment=0;a.step=0;a.cross=null;a.returning=false;a.mode='walk'
  Object.assign(a,a.route[0])
  if(initial){
   if(index<4*(ramps.length+parks.length)&&(!a.board||index%4<2))arrive(a)
   else if(index%5===0){a.mode='home';a.wait=2+random()*23}
   else{
    const choices=a.route.slice(0,-1).map((p,i)=>i).filter(i=>a.route[i].j!==a.route[i+1].j||!a.route[i].j)
    a.segment=choices[Math.floor(random()*choices.length)]
    Object.assign(a,mix(a.route[a.segment],a.route[a.segment+1],a.offset))
   }
  }
 }
 function arrive(a){
  const v=a.visit,place=v.place
  const slot=place.lot.k+'/'+v.type+'/'+(v.type==='bench'||v.type==='ramp'?a.id%2:0)
  if(v.type!=='shop'&&occupied.has(slot)){
   a.mode='walk';a.route.reverse();a.segment=0;a.returning=true
   return
  }
  if(v.type!=='shop'){occupied.set(slot,a);a.slot=slot}
  a.started=tick
  a.mode=v.type;a.wait=(a.mode==='ramp'?24:11)+random()*31
  a.angle=v.place.face*Math.PI/2
  a.amount=0;a.riding=false
  Object.assign(a,v.steps.at(-1))
 }
 function reset(s,sim){
  tick=0;occupied.clear()
  for(const a of people.slice(0,residents)){
   a.slot=null;a.phase=0;a.angle=0;a.amount=0;a.riding=false
   if(a.home.open(s))choose(a,s,true)
   else a.mode='home'
  }
  step(s,sim,0,0)
 }
 function step(s,sim,time,dt){
  tick+=dt
  sim.pedestrians.clear()
  const hour=(14+s.time/10)%24,w=weather(s.time)
  for(let i=0;i<residents;i++){
   const a=people[i],sleep=hour<5.4+a.offset*2||hour>20.5+a.offset*3
   a.y=.04;a.pitch=0
   if(a.mode==='home'){
    if(!sleep&&a.home.open(s)&&(a.wait-=dt)<=0)choose(a,s)
    continue
   }
   if(a.mode!=='walk'){
    const finished=(a.wait-=dt)<=0||!a.visit.place.open(s)||sleep
    const phase=1.2*(tick-a.started)
    if(finished&&(a.mode!=='ramp'||Math.abs(Math.sin(phase))<.06)){
     if(a.slot){occupied.delete(a.slot);a.slot=null}
     a.mode='walk';a.route.reverse();a.segment=0;a.returning=true
    }else{
     a.amount=0
     if(a.mode==='ramp'){
      const x=1.161*Math.sin(phase)*(a.id%2?1:-1)
      Object.assign(a,a.visit.place.at(x,a.visit.lane))
      const u=Math.max(0,(Math.abs(x)-.77)/.497)
      a.y=.089+.046*Math.min(1,u*9)+.51*u*u
      a.pitch=-Math.atan(2.05*u)*Math.sign(x)
      a.angle=(1+a.visit.place.face)*Math.PI/2
      a.riding=true
     }
     continue
    }
   }
   const p=a.route[a.segment],q=a.route[a.segment+1]
   if(p.j&&p.j===q.j){
    if(!a.cross&&(!walkSignal(time,p.j)||sim.busy.has(p.j))){
     a.amount=0;a.riding=false;continue
    }
    a.cross=p.j
    sim.pedestrians.add(p.j)
   }
   const dist=distance(a,q)
   if(a.visit.type==='ramp'&&distance(a,a.visit.steps.at(-1))<.94)a.y=.089
   a.riding=a.board&&!a.cross&&p.j&&q.j&&w.name!=='Chuva'&&Math.sin(tick*.284+a.id)>.04
   const speed=a.riding?.628:a.cross?.238:a.speed
   const d=Math.min(dist,dt*speed)
   a.phase+=d/(.28*a.scale);a.amount=1
   if(dist>.00001){
    a.angle=Math.atan2(q.x-a.x,q.z-a.z)
    Object.assign(a,mix(a,q,d/dist))
   }
   if(dist<=d+.00001){
    a.segment++;a.cross=null
    if(a.segment===a.route.length-1){
     if(a.returning){a.mode='home';a.wait=8+random()*35}
     else arrive(a)
    }
   }
  }
  // Tourists only leave a car that actually parked, and return to that bay
  // with their suitcase before the driver pulls out.
  let i=residents
  for(const p of [hotel,camp])for(const bay of p.bays){
   const a=people[i++],car=sim.taken.get(bay)
   a.mode='home'
   if(car?.bay!==bay)continue
   const start=bay.access[0],lobby=p===hotel?p.at(-3.38,.88):p.at(2.34,1.33)
   const walk={x:start.x+.164,z:start.z+(p===hotel?-.532:-.59)}
   const n=distance(walk,lobby),elapsed=time-car.arrival,back=car.wait<elapsed
   const d=Math.max(0,Math.min(elapsed,car.wait)*.294)
   if(d>n+.95)continue
   a.mode='tour';a.phase=d/(.28*a.scale);a.amount=d<n?1:0;a.y=.061
   a.angle=Math.atan2(lobby.x-walk.x,lobby.z-walk.z)+(back?Math.PI:0)
   Object.assign(a,mix(walk,lobby,Math.min(1,d/n)))
  }
 }
 return {people,reset,step}
}
