import * as T from 'three'
import {bridgeZ,roadHeight} from './river.js'
import {batch} from './models.js'
import {roadStart,roadEnd,avenueEnd} from './land.js'
import {passX,passAt,passLength,passStart} from './mountain-road.js'

export const cityCars=48,vehicleCount=cityCars+16

export function green(t,x,z,vertical){
 const phase=(t+x*.77+(z+11)*.51+22)%22
 return vertical?phase>=11&&phase<19:phase<8
}
export function trafficState(roads,avenues,count){
 // Extend the southern avenue with a continuous arc-length coordinate.
 // Traffic at the bends and at the signals belongs to the same two lanes.
 const through=roads.filter(z=>roadStart(z)<-10),lanes=through.concat(avenues)
 const vehicles=Array.from({length:count},(_,i)=>{
  const lane=i>=cityCars?lanes.indexOf(passX):Math.floor(i/2)%lanes.length,vertical=lane>=through.length
  const sign=i%2?1:-1
  const a=lanes[lane]
  // Each lane uses a signed coordinate that always increases in the direction of travel.
  const stops=(vertical?roads:avenues).map(b=>{
   const x=vertical?a:b,z=vertical?b:a
   return {x,z,line:b*sign-.69}
  })
  const start=vertical?roads[0]:roadStart(a)
  const pass=vertical&&a===passX
  const end=vertical?avenueEnd(a)+(pass?passLength:0):roadEnd(a)
  const lo=sign>0?start:-end,span=end-start
  let pos=lo+((i*13.81+6)%span)
  while(stops.some(stop=>Math.abs(pos-(vertical?stop.z:stop.x)*sign)<1.2))pos-=.5
  return {sign,vertical,pass,lane,a,stops,pos,lo,span,speed:1.15}
 })
 for(const sign of [-1,1]){
  const lane=vehicles.filter(v=>v.pass&&v.sign===sign)
  lane.forEach((v,i)=>{
   v.pos=v.lo+v.span*(i+(sign>0?.26:.53)+.1*Math.sin(i*7.8))/lane.length
   while(v.stops.some(stop=>Math.abs(stop.line-v.pos)<1.3))v.pos-=.5
  })
 }
 const step=(t,dt)=>{
  for(const v of vehicles){
   let gap=Infinity
   for(const stop of v.stops){
    const d=stop.line-v.pos
    if(d<-.0001)continue
    const {x,z}=stop
    if(!green(t,x,z,v.vertical))gap=Math.min(gap,Math.max(0,d))
   }
   for(const q of vehicles)if(q!==v&&v.lane===q.lane&&v.sign===q.sign){
    const ahead=(q.pos-v.pos+v.span)%v.span
    gap=Math.min(gap,Math.max(0,ahead-.69))
   }
   let limit=1.15
   if(v.pass&&v.pos*v.sign>passStart){
    const ahead=passAt(v.pos*v.sign-passStart+v.sign*.55)
    limit-=Math.min(.46,Math.abs(ahead.bend)*.91)
   }
   v.speed=Math.min(limit,v.speed+dt*1.52,Math.sqrt(2.9*gap))
   v.pos+=Math.min(v.speed*dt,gap)
   if(v.pos>v.lo+v.span)v.pos-=v.span
  }
 }
 return {vehicles,step}
}
export function traffic(scene,cars,roads,avenues){
 let sim=trafficState(roads,avenues,cars.length),last=0
 const posts=batch(),lamps=[]
 const lamp=(x,y,z)=>{
  const obj=new T.Mesh(new T.BoxGeometry(.054,.045,.047),new T.MeshBasicMaterial({toneMapped:false}))
  obj.position.set(x,y,z);scene.add(obj);return obj
 }
 for(const z of roads)for(const x of avenues){
  posts.b(x+.35,.24,z+.35,.035,.442,.035,'#32455a')
  posts.b(x+.35,.443,z+.35,.072,.188,.074,'#32455a')
  for(const d of [-1,1])lamps.push({x,z,vertical:d>0,obj:lamp(x+.35*d,.47,z+.398)})
 }
 scene.add(posts.done())
 return (time,camera)=>{
  if(time<last){sim=trafficState(roads,avenues,cars.length);last=0}
  while(last+1/30<=time){last+=1/30;sim.step(last,1/30)}
  const distant=camera.right/camera.zoom>34
  for(const {x,z,vertical,obj} of lamps){
   obj.visible=!distant
   if(distant)continue
   const go=green(time,x,z,vertical)
   obj.material.color.set(go?'#3bff86':'#ff341a')
   obj.position.y=go?.407:.479
  }
  cars.forEach((car,i)=>{
   for(let j=1;j<car.children.length;j++)car.children[j].visible=!distant
   const {vertical,pos,sign,a,pass}=sim.vehicles[i],along=pos*sign
   car.userData.speed=sim.vehicles[i].speed
   if(pass&&along>passStart){
    const p=passAt(along-passStart)
    car.position.set(p.x-p.dz*sign*.136,p.y,p.z+p.dx*sign*.136)
    car.rotation.set(0,Math.atan2(-p.dz*sign,p.dx*sign),p.pitch*sign,'YXZ')
    return
   }
   if(vertical){
    car.position.set(a-sign*.136,0,along)
    car.rotation.z=0
   }
   else if(a===bridgeZ){
    car.position.set(along,roadHeight(along),a+sign*.137)
    car.rotation.z=sign*Math.atan2(roadHeight(along+.12)-roadHeight(along-.12),.24)
   }else car.position.set(along,0,a+sign*.137)
   car.rotation.y=vertical?-sign*Math.PI/2:sign===1?0:Math.PI
  })
 }
}
