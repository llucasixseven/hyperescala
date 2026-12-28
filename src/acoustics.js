import {stream,halfWidth,fishingX,fishingZ,quayX,quayZ} from './river.js'
import {sources,park} from './land.js'
import {mountainWater} from './uplands.js'
import {riverStatus,swimmingSpots,fishing,PROTEST_MIN} from './systems.js'

const unit=n=>Math.max(0,Math.min(1,n))
// Give moving emitters stable keys, so passing sources never share a pan or pitch.
export function landscapeMix(s,{x,z,zoom,angle,span},cars,people,crowd,local={}){

 const cos=Math.cos(angle),sin=Math.sin(angle)
 const close=unit((zoom-.12)/2.65)**.76
 const mix={}
 function add(bus,px,pz,strength,range,rate=1,id='',offset=0){
  const dx=px-x,dz=pz-z,d=Math.hypot(dx,dz)
  const gain=strength*unit(1-d/range)**1.6
  if(!gain)return
  const key=id===''?bus:bus+':'+id
  const layer=mix[key]??={bus,gain:0,pan:0,rate:0,offset}
  layer.gain+=gain
  layer.pan+=gain*Math.max(-.9,Math.min(.9,(dx*cos-dz*sin)*zoom*1.9/span))
  layer.rate+=gain*rate
 }
 const level=s.river*.01,cx=stream(z),width=halfWidth(z)*(.59+.41*level)
 add('river',Math.max(cx-width,Math.min(x,cx+width)),z,Math.sqrt(level),9,.92+.1*level)
 for(const [i,lake] of sources.entries()){
  const fullness=s.land.stock[i]/100
  const dx=x-lake.x,dz=z-lake.z
  const scale=Math.max(1,Math.hypot(dx/(lake.rx||1.6),dz/(lake.rz||1.6)))
  add('river',lake.x+dx/scale,lake.z+dz/scale,.46*fullness,5,.76)
  if(lake===park)add('river',lake.x-1.3,lake.z-5,1.25,8,1.34,'falls',3)
 }
 const upstream=mountainWater(x-park.x,z-park.z)
 if(upstream)add('river',park.x+upstream.x,park.z+upstream.z,.85,6,1.12,'stream',1)
 for(const [i,car] of cars.entries()){
  if(car.visible===false||car.userData.parked)continue
  const {x,z}=car.position,v=car.userData.speed/1.15
  const truck=car.userData.truck
  add('motor',x,z,(truck?1.08:.8)*(.46+.73*v),4.25,(.7+.39*v)*(truck?.79:.955+i%5*.024),i,i*1.7)
 }
 for(const [i,p] of people.entries()){
  if(Math.abs(p.x-x)>3.5||Math.abs(p.z-z)>3.5)continue
  const id=p.id??i
  const neighbor=!p.headphones&&people.some(other=>other!==p&&!other.headphones&&Math.hypot(p.x-other.x,p.z-other.z)<1.12)
  add('step',p.x,p.z,.82*(p.amount??1),2.15,(p.speed??.21)/.205,id,id*.713)
  if(neighbor)add('people',p.x,p.z,.39,3.15,.97+id%4*.018,id,id*.53)
  else if(p.headphones)add('headphones',p.x,p.z,.76,2.45,1,id,13.6+id*5.17)
  else if((s.time+id*1.93)%9<1.44)add('whistle',p.x,p.z,.39,3.1,.89+id%7*.032,id,id%3*1.61)
 }
 const {herd=[],farmer}=local.fields||{}
 for(const [i,a] of herd.entries()){
  if(a.rest<.1&&(s.time+i*4.6)%23<2.32)add('cow',a.x,a.z,1,4.65,.89+.062*i,i)
  if(a.walk>.1)add('step',a.x,a.z,.68*a.walk,2.6,.74+i*.048,'hoof'+i,i)
 }
 if(farmer?.call>.3&&s.time%5<1.55)add('whistle',farmer.x,farmer.z,.72,4.1,.88,'farmer',1.4)
 for(const a of local.machines||[]){
  const {x,z}=a.position
  add('diesel',x,z,.64+.28*a.speed,4.7,.76+.21*a.speed,a.id,Math.abs(x+z))
 }
 for(const [i,{position:p,passengers}] of (local.boats||[]).entries()){
  add('river',p.x,p.z,.37,1.74,1.28,'oar'+i,i*1.41)
  if(passengers){
   add('motor',p.x,p.z,.42,3.91,.81,'boat'+i,i*2.71)
   add('people',p.x,p.z,.31,2.94,1,'boat'+i,i*.641)
  }
 }
 const {open,count}=riverStatus(s)
 swimmingSpots.forEach(({z},i)=>{if(open[i])add('people',stream(z),z,.82,4.7,1.04,'swim'+i,i*3.1)})
 if(count>=2)add('people',quayX-1.7,quayZ,1.08,4.8,.98,'quay',4)
 const stage=fishing(s).stage
 if(stage<2)add('people',fishingX+1.2,fishingZ,stage?.2:.55,3.6,1.06,'pier',7)
 else if(s.anger>=PROTEST_MIN)add('march',fishingX,fishingZ,.48,4)
 for(const [p,group] of crowd){
  const {x,z}=group.position
  add('march',x,z,.58+.052*group.children.length,p.large?10:7,p.large?.93:1.08,p.seed??'crowd',4.67)
 }
 for(const a of Object.values(mix)){
  a.pan/=a.gain;a.rate/=a.gain
  a.gain=Math.min(1.18,a.gain)*(.045+.955*close)
  a.cutoff=a.bus==='headphones'?360+close*465:850+close*7900
  if(a.bus==='march')a.gain*=1.38
 }
 return mix
}
