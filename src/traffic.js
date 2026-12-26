import * as T from 'three'
import {bridgeZ,roadHeight} from './river.js'
import {batch} from './models.js'
import {railZ,roadStart,roadEnd,avenueEnd,depotX,depotLength} from './land.js'

export const TRAIN_PERIOD=116
export const trainX=t=>(t%TRAIN_PERIOD)*2.1-58
export const crossing=(t,x)=>trainX(t)>x-7&&trainX(t)<x+5.65
export function green(t,x,z,vertical){
 const phase=(t+x*.77+(z+11)*.51+22)%22
 return vertical?phase>=11&&phase<19:phase<8
}
export function trafficState(roads,avenues,count){
 // The local streets end at the junction. Through traffic stays on the
 // roads crossing the valley or on the avenues south of the park.
 const through=roads.filter(z=>roadStart(z)<-10),lanes=through.concat(avenues)
 const vehicles=Array.from({length:count},(_,i)=>{
  const lane=Math.floor(i/2)%lanes.length,vertical=lane>=through.length
  const sign=i%2?1:-1
  const a=lanes[lane]
  // Each lane uses a signed coordinate that always increases in the direction of travel.
  const stops=(vertical?roads:avenues).map(b=>{
   const x=vertical?a:b,z=vertical?b:a
   const rail=vertical&&z===railZ-1
   return {x,z,rail,line:rail&&sign===-1?-railZ-.69:b*sign-.69}
  })
  const start=vertical?roads[0]:roadStart(a)
  const end=vertical?Math.min(avenueEnd(a),60):roadEnd(a)
  const lo=sign>0?start:-end,span=end-start
  let pos=lo+((i*13.81+6)%span)
  while(stops.some(stop=>Math.abs(pos-(vertical?stop.z:stop.x)*sign)<1.2||stop.rail&&Math.abs(pos-railZ*sign)<1))pos-=.5
  return {sign,vertical,lane,a,stops,pos,lo,span,speed:1.15}
 })
 const step=(t,dt)=>{
  for(const v of vehicles){
   let gap=Infinity
   for(const stop of v.stops){
    const d=stop.line-v.pos
    if(d<-.0001)continue
    const {x,z,rail}=stop
    if(!green(t,x,z,v.vertical)||rail&&crossing(t,x))gap=Math.min(gap,Math.max(0,d))
   }
   for(const q of vehicles)if(q!==v&&v.lane===q.lane&&v.sign===q.sign){
    const ahead=(q.pos-v.pos+v.span)%v.span
    gap=Math.min(gap,Math.max(0,ahead-.548))
   }
   v.speed=Math.min(1.15,v.speed+dt*1.52,Math.sqrt(2.9*gap))
   v.pos+=Math.min(v.speed*dt,gap)
   if(v.pos>v.lo+v.span)v.pos-=v.span
  }
 }
 return {vehicles,step}
}
// A short, quiet crossing bell, armed only by a player gesture.
let context,enabled=true
export const bellEnabled=()=>enabled
export function toggleBell(){enabled=!enabled;return enabled}
export function armBell(){
 if(enabled)audioOutput()
}
export function audioOutput(){
 if(!globalThis.AudioContext)return
 try{
  context??=new AudioContext()
  if(context.state==='suspended')context.resume().catch(()=>{})
  return context
 }catch{}
}
function bell(){
 if(!enabled||context?.state!=='running'||document.hidden)return
 const t=context.currentTime
 for(const [hz,volume] of [[817,.018],[1329,.007]]){
  const o=context.createOscillator(),g=context.createGain()
  o.frequency.value=hz;g.gain.setValueAtTime(.0001,t)
  g.gain.exponentialRampToValueAtTime(volume,t+.009)
  g.gain.exponentialRampToValueAtTime(.0001,t+.28)
  o.connect(g);g.connect(context.destination)
  o.start(t);o.stop(t+.3)
 }
}
export function traffic(scene,rail,cars,roads,avenues){
 let sim=trafficState(roads,avenues,cars.length),last=0,pulse=-1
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
 const gates=[]
 for(const x of avenues)for(const d of [-1,1]){
  const z=railZ+d*.434
  posts.round(x+.316*d,.17,z,.083,.318,.084,'#4a5960')
  posts.b(x+.316*d,.369,z,.124,.113,.082,'#253345')
  const p=batch()
  for(let j=0;j<6;j++)p.b(-d*(.05+j*.095),0,0,.096,.029,.036,j%2?'#fff6db':'#ee4828')
  const arm=p.done()
  arm.position.set(x+.316*d,.248,z);scene.add(arm)
  gates.push({x,d,arm,obj:lamp(x+.316*d,.372,z+.049)})
 }
 scene.add(posts.done())
 const spot=new T.Vector3()
 return (time,camera)=>{
  if(time<last){sim=trafficState(roads,avenues,cars.length);last=0;pulse=-1}
  while(last+1/30<=time){last+=1/30;sim.step(last,1/30)}
  const tx=trainX(time)
  const distant=camera.right/camera.zoom>34
  rail.visible=tx>=depotX+depotLength-.65&&tx<128;rail.position.x=tx
  for(const {x,z,vertical,obj} of lamps){
   obj.visible=!distant
   if(distant)continue
   const go=green(time,x,z,vertical)&&!(vertical&&z===railZ-1&&crossing(time,x))
   obj.material.color.set(go?'#3bff86':'#ff341a')
   obj.position.y=go?.407:.479
  }
  for(const {x,d,arm,obj} of gates){
   const stop=crossing(time,x)
   arm.rotation.z=-d*1.44*Math.min(1,Math.max(0,Math.abs(tx-x-.35)-5.62))
   obj.material.color.set(stop&&Math.floor(time*4)%2?'#ff3312':'#662b20')
   if(stop&&tx<x&&time-pulse>.73){
    spot.set(x,0,railZ).project(camera)
    if(Math.abs(spot.x)<1&&Math.abs(spot.y)<1){pulse=time;bell()}
   }
  }
  cars.forEach((car,i)=>{
   for(let j=1;j<car.children.length;j++)car.children[j].visible=!distant
   const {vertical,pos,sign,a}=sim.vehicles[i],along=pos*sign
   const y=vertical?.058*Math.max(0,1-Math.max(0,Math.abs(along-railZ)-.31)/.23):0
   if(vertical)car.position.set(a-sign*.136,y,along)
   else if(a===bridgeZ){
    car.position.set(along,roadHeight(along),a+sign*.137)
    car.rotation.z=sign*Math.atan2(roadHeight(along+.12)-roadHeight(along-.12),.24)
   }else car.position.set(along,0,a+sign*.137)
   car.rotation.y=vertical?-sign*Math.PI/2:sign===1?0:Math.PI
  })
 }
}
