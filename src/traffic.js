import * as T from 'three'
import {batch} from './models.js'
import {junctions,homes,shops,hotel,camp,exits,distance} from './destinations.js'
import {jobFor,occupiedDriveways} from './land.js'
import {driveRoute} from './trips.js'

export const vehicleCount=homes.length+39
const phase=(t,x,z)=>((t+x*.77+(z+11)*.51)%26+26)%26
export function green(t,x,z,vertical){
 const p=phase(t,x,z)
 return vertical?p>=9.5&&p<17:p<7.5
}
export const walkSignal=(t,{x,z})=>phase(t,x,z)>=19&&phase(t,x,z)<21

export function trafficState(roads,avenues,count=vehicleCount){
 let seed=482
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const pick=a=>a[Math.floor(random()*a.length)]
 const aisles=new Map(),taken=new Map(),vehicles=[],pedestrians=new Set(),busy=new Set()
 const outside=exits.map(p=>p.bays[0])
 const vacant=(p,s)=>p.open(s)?p.bays.filter(b=>!taken.has(b)):[]
 const roadEnd=bay=>bay.place.kind==='exit'
 function stay(v,bay,t){
  if(aisles.get(bay.place)===v)aisles.delete(bay.place)
  if(!roadEnd(bay))taken.set(bay,v)
  const [p,next]=bay.access
  const direction=next||bay.place.gate
  if(p)v.pose={...p,y:.028,angle:Math.atan2(direction.z-p.z,p.x-direction.x),pitch:0}
  v.bay=bay;v.arrival=t;v.speed=0;v.trip=null;v.escape=null
  v.wait=roadEnd(bay)?0:bay===v.home?17+random()*57:bay.place===hotel?31+random()*52:14+random()*34
 }
 function leave(v,goal,t){
  const start=v.bay
  if(!roadEnd(start))aisles.set(start.place,v)
  if(!roadEnd(goal))taken.set(goal,v)
  v.trip=driveRoute(start,goal)
  v.bay=null;v.stop=0;v.pos=0;v.speed=0;v.departure=t
  v.pose=v.trip.pose(0)
 }
 function destination(v,s){
  if(v.home?.place.open(s)&&v.bay!==v.home)return v.home
  const start=v.bay.place
  if(start===camp||start===hotel)return outside[1]
  if(v.visitor){
   if(start===exits[1]&&random()<.48)return pick(vacant(hotel,s))||outside[0]
   if(start===exits[2]&&random()<.25)return pick(vacant(camp,s))||outside[1]
   return start===exits[2]?outside[1]:outside[2]
  }
  if(v.bay!==v.home&&!roadEnd(v.bay))return pick(outside)
  const nearby=shops.filter(a=>distance(start.gate,a.gate)<25).flatMap(a=>vacant(a,s))
  const options=random()<.08?vacant(camp,s):nearby
  return pick(options)||pick(shops.flatMap(a=>vacant(a,s)))||outside[1]
 }
 function init(s){
  for(let i=0;i<count;i++){
   const own=homes[i],home=own?.open(s)?own.bays[0]:null
   const v={id:i,home,visitor:i>=homes.length}
   if(own&&!home){vehicles.push({...v,removed:true,speed:0});continue}
   if(home)taken.set(home,v)
   let start=home,goal
   if(!home){
    const n=i-homes.length
    if(n>=0&&n<6)start=hotel.bays[n]
    else if(n>=6&&n<9)start=camp.bays[n-6]
    else{
     start=outside[i%2?1:2]
     goal=outside[i%2?2:1]
     if(n>=9&&n<16){
      start=outside[1]
      goal=n<11?hotel.bays[n-3]:outside[0]
     }
    }
   }else{
    const near=shops.filter(a=>distance(a.gate,home.place.gate)<26)
    const shop=pick(near.flatMap(a=>vacant(a,s)))
    if(shop&&i%3===1)start=shop
    if(shop&&i%3===2)goal=shop
   }
   stay(v,start,-5-random()*13)
   v.wait*=.25+.75*random()
   if(goal){
    leave(v,goal,0)
    const route=v.trip
    const f=i-homes.length
    const fraction=f>=16?((f-16)*.5%1+(Math.floor((f-16)/2)+.23)/12)%1:random()
    // Start distributed along real routes, clear of crossings and parked cars.
    v.pos=fraction*route.length
    if(f>=9&&f<=10)v.pos=3+(f-9)*8
    for(let k=0;k<28;k++){
     v.pose=route.pose(v.pos)
     if(v.pos>=route.depart+.8&&v.pos<=route.arrive-.9&&!route.stops.some(b=>Math.abs(b.line+.85-v.pos)<1.23)&&
       !vehicles.some(w=>!w.removed&&distance(v.pose,w.pose)<.69))break
     v.pos=(v.pos+.93)%route.length
    }
    if(v.pos>route.depart+.6)aisles.delete(start.place)
    if(v.pos>1&&start!==home)taken.delete(start)
    v.speed=.64
   }
   vehicles.push(v)
  }
 }
 // Vacate occupied bays in driveway order. Keep the actual car, including
 // its model, heading, and route home. Cancel inbound reservations too.
 const queues=new Set()
 function updateQueues(s){
  for(const job of queues)occupiedDriveways.delete(job)
  queues.clear()
  for(const v of vehicles)if(v.escape&&v.trip&&v.pos<v.trip.depart-.22){
   const job=jobFor(s,v.escape.lot)
   if(job?.departure){
    queues.add(job)
    occupiedDriveways.add(job)
   }
  }
 }
 let revision=-1
 function clearSites(s,t){
  if(revision===s.land.version)return
  revision=s.land.version
  const departing=[],sold=bay=>bay&&!bay.place.open(s)
  for(const v of vehicles){
   if(v.removed)continue
   if(sold(v.home)){taken.delete(v.home);v.home=null;v.visitor=true}
   if(sold(v.bay)){
    departing.push(v)
    continue
   }
   const route=v.trip
   if(!route)continue
   if(sold(route.from)&&v.pos<route.depart&&!v.escape)v.escape=route.from.place
   if(!sold(route.to))continue
   taken.delete(route.to)
   if(aisles.get(route.to.place)===v)aisles.delete(route.to.place)
   const goal=v.home||outside[1]
   if(v.home)taken.set(v.home,v)
   if(v.pos<route.arrive-.36){
    v.trip=driveRoute(route.from,goal,route)
   }else{
    // Already backing into a space or inside a driveway. Resume at
    // the matching point of its outbound curve, not at the parking bay.
    v.escape=route.to.place;v.bay=route.to
    const here=v.pose
    leave(v,goal,t)
    let best=Infinity
    for(let n=0;n<=v.trip.depart;n+=.025){
     const gap=distance(here,v.trip.point(n))
     if(gap<best){best=gap;v.pos=n}
    }
    v.pose=v.trip.pose(v.pos)
   }
  }
  const index=v=>v.bay.place.bays.indexOf(v.bay)
  departing.sort((a,b)=>index(b)-index(a))
  const queue=new Map()
  for(const v of departing){
   const place=v.bay.place,rank=queue.get(place)||0
   queue.set(place,rank+1)
   taken.delete(v.bay)
   v.escape=place
   leave(v,v.home||outside[1],t+.28+.89*rank)
  }
  updateQueues(s)
 }
 function step(t,dt,s){
  if(!vehicles.length)init(s)
  clearSites(s,t)
  busy.clear()
  const hour=(14+s.time/10)%24
  for(const v of vehicles){
   if(v.removed)continue
   if(!v.trip){
    if(v.bay===v.home&&(hour<6||hour>=22)&&v.home.place.open(s))continue
    if((v.wait-=dt)>0&&v.bay.place.open(s))continue
    if(aisles.has(v.bay.place)||!roadEnd(v.bay)&&vehicles.some(w=>w.trip?.to.place===v.bay.place&&w.trip.arrive-w.pos<1.72))continue
    leave(v,destination(v,s),t)
   }
   const route=v.trip
   if(v.escape){
    if(v.pos>=route.depart)v.escape=null
    else if(t<v.departure)continue
   }
   const remaining=route.length-v.pos
   let gap=remaining
   // One car at a time in each single-width driveway, including the
   // shared aisle behind the stores and the visitor parking at the hotel.
   const from=route.from.place,to=route.to.place
   if(v.pos>route.depart+.6&&aisles.get(from)===v)aisles.delete(from)
   if(to.bays.length>1&&route.arrive-v.pos<1.08){
    const holder=aisles.get(to)
    if(!holder&&!vehicles.some(w=>w!==v&&w.trip?.to.place===to&&w.trip.arrive-w.pos<route.arrive-v.pos))aisles.set(to,v)
    else if(holder!==v)gap=Math.min(gap,Math.max(0,route.arrive-v.pos-.84))
   }
   const driveway=v.pos<route.depart||v.pos>route.arrive
   let limit=v.escape?1.47:driveway?.56:1.15
   if(v.pose.bend)limit-=Math.min(.46,Math.abs(v.pose.bend)*.91)
   const stop=route.stops[v.stop]
   if(stop){
    const d=stop.line-v.pos,j=stop.junction
    if(d<1.9){
     if(d>=-.001&&(!green(t,j.x,j.z,stop.vertical)||pedestrians.has(j)))gap=Math.min(gap,Math.max(0,d))
     if(d<-.001&&d> -1.71)busy.add(j)
     if(stop.turn&&d<.4)limit=Math.min(limit,.697)
     if(d<=-1.71)v.stop++
    }
   }
   // Forecast along the bend instead of comparing lane indices. Queues can
   // span corners, driveways and the approach to a pedestrian crossing.
   for(const w of vehicles){
    if(w.removed||v===w||Math.abs(v.pose.x-w.pose.x)>1.35||Math.abs(v.pose.z-w.pose.z)>1.35)continue
    const d=distance(v.pose,w.pose)
    if(d>1.34)continue
    const ahead=route.point(Math.min(v.pos+d,route.length))
    if(distance(ahead,w.pose)>.224)continue
    if(w.trip&&distance(w.trip.point(Math.min(w.pos+d,w.trip.length)),v.pose)<.224&&w.id>v.id)continue
    gap=Math.min(gap,Math.max(0,d-.635))
   }
   v.speed=Math.min(limit,v.speed+dt*1.48,Math.sqrt(2.96*gap))
   v.pos+=Math.min(gap,v.speed*dt)
   if(v.pos>.8&&route.from!==v.home&&taken.get(route.from)===v)taken.delete(route.from)
   v.pose=route.pose(v.pos)
   if(route.length-v.pos<.0001)stay(v,route.to,t)
  }
  if(queues.size)updateQueues(s)
 }
 return {vehicles,step,busy,pedestrians,taken,clearSites}
}

export function traffic(scene,cars,roads,avenues,walk){
 let sim,last,game
 const posts=batch(),lamps=[]
 for(const junction of junctions){
  const {x,z}=junction
  for(const vertical of [true,false])for(const sign of [-1,1]){
   const px=x+(vertical?-.366:-.714)*sign,pz=z+(vertical?-.714:.366)*sign
   posts.b(px,.229,pz,.033,.435,.033,'#33444b')
   posts.b(px,.442,pz,vertical?.11:.085,.244,vertical?.085:.11,'#17212e')
   for(let i=-2;i<=2;i++){
    const dx=vertical?i*.106:sign*.488,dz=vertical?sign*.488:i*.106
    posts.b(x+dx,.049,z+dz,vertical?.065:.165,.009,vertical?.165:.065,'#f8f0d7')
   }
   lamps.push({junction,vertical,px,pz,sign})
  }
 }
 const lights=new T.InstancedMesh(new T.BoxGeometry(.051,.047,.051),new T.MeshBasicMaterial({toneMapped:false}),lamps.length*2)
 lights.name='Semáforos';lights.frustumCulled=false
 const m=new T.Matrix4(),color=new T.Color()
 scene.add(posts.done(),lights)
 return (time,camera,s)=>{
  if(s!==game||time<last){
   game=s;last=time;sim=trafficState(roads,avenues,cars.length)
   sim.step(time,0,s);walk.reset(s,sim)
  }
  sim.clearSites(s,time)
  while(last+1/24<=time){
   last+=1/24
   walk.step(s,sim,last,1/24)
   sim.step(last,1/24,s)
  }
  const distant=camera.right/camera.zoom>34
  lights.visible=!distant
  if(!distant)for(const [i,a] of lamps.entries()){
   const {junction:j,vertical,px,pz,sign}=a
   const go=green(last,j.x,j.z,vertical)&&!sim.pedestrians.has(j)
   const amber=go&&!green(last+.94,j.x,j.z,vertical)
   const dx=vertical?0:-sign*.046,dz=vertical?-sign*.046:0
   lights.setMatrixAt(i*2,m.makeTranslation(px+dx,go?(amber?.445:.374):.514,pz+dz))
   lights.setColorAt(i*2,color.set(!go?'#ff3829':amber?'#ffb722':'#31ff83'))
   lights.setMatrixAt(i*2+1,m.makeTranslation(px-dx,.414,pz-dz))
   lights.setColorAt(i*2+1,color.set(walkSignal(last,j)&&!sim.busy.has(j)?'#63ffb5':'#ea5039'))
  }
  if(!distant)lights.instanceMatrix.needsUpdate=lights.instanceColor.needsUpdate=true
  cars.forEach((car,i)=>{
   car.visible=!sim.vehicles[i].removed
   if(!car.visible)return
   for(let j=1;j<car.children.length;j++)car.children[j].visible=!distant
   const {pose,speed,bay}=sim.vehicles[i]
   car.userData.speed=speed
   car.userData.parked=!!bay
   car.position.set(pose.x,pose.y,pose.z)
   car.rotation.set(0,pose.angle,pose.pitch,'YXZ')
  })
 }
}
